import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { auth, MIN_PASSWORD_LENGTH } from '@/services/auth';
import { Button } from '@/components/ui/Button';
import { Blob, Sparkle } from '@/components/decor/Decor';
import { easeLux } from '@/theme/motion';

export default function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const setup = !auth.isSetUp();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (setup) {
        if (pw.length < MIN_PASSWORD_LENGTH) throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
        if (pw !== pw2) throw new Error('The two passwords don’t match.');
        await auth.setPassword(pw);
        onSuccess();
      } else if (await auth.login(pw)) onSuccess();
      else throw new Error('That password isn’t right. Please try again.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-ivory px-4 py-12">
      <Blob className="-left-20 top-10 size-96 bg-lavender" />
      <Blob className="-right-20 bottom-0 size-96 bg-pink" duration={26} />
      <Blob className="left-1/3 top-2/3 size-72 bg-butter" duration={30} />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: easeLux }}
        className="relative w-full max-w-md"
      >
        <Sparkle className="-right-2 -top-3 size-6 text-accent" />
        <div className="rounded-[2rem] border border-white bg-white/90 p-7 shadow-[var(--shadow-lift)] backdrop-blur sm:p-10">
          <span className="grid size-12 place-items-center rounded-full bg-lavender">
            <KeyRound className="size-5 text-accent-ink" />
          </span>
          <p className="eyebrow mt-6">Portfolio admin</p>
          <h1 className="mt-2 font-display text-4xl leading-tight">
            {setup ? (
              <>
                Create your <em className="italic-accent">password</em>
              </>
            ) : (
              <>
                Welcome <em className="italic-accent">back</em>
              </>
            )}
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            {setup ? 'This is your first visit. Choose a password to protect the admin on this browser.' : 'Sign in to manage your portfolio.'}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
            <div>
              <label htmlFor="pw" className="mb-1.5 block text-[0.8rem] font-medium">
                {setup ? 'New password' : 'Password'}
              </label>
              <div className="relative">
                <input
                  id="pw"
                  type={show ? 'text' : 'password'}
                  className="field h-12 pr-12"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  autoComplete={setup ? 'new-password' : 'current-password'}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-lavender"
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            {setup && (
              <div>
                <label htmlFor="pw2" className="mb-1.5 block text-[0.8rem] font-medium">
                  Confirm password
                </label>
                <input
                  id="pw2"
                  type={show ? 'text' : 'password'}
                  className="field h-12"
                  value={pw2}
                  onChange={(e) => setPw2(e.target.value)}
                  autoComplete="new-password"
                />
                <p className="mt-1.5 text-xs text-ink-soft">At least {MIN_PASSWORD_LENGTH} characters.</p>
              </div>
            )}
            {error && (
              <p className="rounded-xl bg-pink px-3.5 py-2.5 text-sm text-[#8a2f3c]" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" loading={busy}>
              {setup ? 'Create password & continue' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-6 flex gap-3 rounded-2xl bg-butter/70 p-4 text-xs leading-relaxed text-ink-soft">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-brown" />
            <p>
              This password only keeps casual visitors out of the admin on this browser. It is <strong className="font-medium text-ink">not secure authentication</strong> — the check runs in the browser. Connect a backend with real sign-in before relying on it.
            </p>
          </div>
        </div>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4" /> Back to the portfolio
        </Link>
      </motion.div>
    </main>
  );
}
