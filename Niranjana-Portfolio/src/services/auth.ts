/**
 * Admin access gate — LOCAL CONVENIENCE ONLY, NOT SECURITY.
 *
 * The password hash lives in this browser's localStorage and the check runs in
 * JavaScript, so anyone with developer tools can bypass it. It simply keeps casual
 * visitors out of /admin. Real protection needs server-side authentication
 * (e.g. Supabase Auth, Azure AD B2C, Auth0) once a backend is connected — replace
 * this module's functions with calls to that provider.
 */
const KEY_CRED = 'nt-portfolio:admin-cred:v1';
const KEY_SESSION = 'nt-portfolio:admin-session';
const SESSION_HOURS = 8;

interface Cred {
  salt: string;
  hash: string;
}

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hashPassword(password: string, salt: string): Promise<string> {
  if (!crypto?.subtle) throw new Error('This browser context does not support secure hashing (use https or localhost).');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150_000 },
    key,
    256,
  );
  return hex(bits);
}

function readCred(): Cred | null {
  try {
    const raw = localStorage.getItem(KEY_CRED);
    return raw ? (JSON.parse(raw) as Cred) : null;
  } catch {
    return null;
  }
}

export const MIN_PASSWORD_LENGTH = 8;

export const auth = {
  isSetUp: () => readCred() !== null,

  async setPassword(password: string) {
    if (password.length < MIN_PASSWORD_LENGTH)
      throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
    const hash = await hashPassword(password, salt);
    localStorage.setItem(KEY_CRED, JSON.stringify({ salt, hash }));
    this.startSession();
  },

  async verify(password: string): Promise<boolean> {
    const cred = readCred();
    if (!cred) return false;
    return (await hashPassword(password, cred.salt)) === cred.hash;
  },

  async login(password: string): Promise<boolean> {
    const ok = await this.verify(password);
    if (ok) this.startSession();
    return ok;
  },

  async changePassword(current: string, next: string) {
    if (!(await this.verify(current))) throw new Error('Your current password is incorrect.');
    await this.setPassword(next);
  },

  startSession() {
    sessionStorage.setItem(KEY_SESSION, String(Date.now() + SESSION_HOURS * 3600_000));
  },

  isLoggedIn(): boolean {
    try {
      const exp = Number(sessionStorage.getItem(KEY_SESSION));
      return Number.isFinite(exp) && exp > Date.now();
    } catch {
      return false;
    }
  },

  logout() {
    sessionStorage.removeItem(KEY_SESSION);
  },

  /** Forgot password: clears the local credential so a new one can be set. Content is untouched. */
  resetCredential() {
    localStorage.removeItem(KEY_CRED);
    sessionStorage.removeItem(KEY_SESSION);
  },
};
