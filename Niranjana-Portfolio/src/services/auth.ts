
import { supabase } from '@/lib/supabase';

export const MIN_PASSWORD_LENGTH = 8;

const ADMIN_UID = import.meta.env.VITE_SUPABASE_ADMIN_UID as string;

export const auth = {
  async getSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    const user = data.session?.user ?? null;

    return user?.id === ADMIN_UID ? user : null;
  },

  onAuthStateChange(callback: (isAdmin: boolean) => void) {
    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        callback(session?.user?.id === ADMIN_UID);
      }
    );

    return () => data.subscription.unsubscribe();
  },

  async login(email: string, password: string): Promise<boolean> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
  console.error('Supabase login error:', error);
  throw new Error(error.message);
}

    if (data.user?.id !== ADMIN_UID) {
      await supabase.auth.signOut();
      throw new Error('This account is not authorized to access the admin portal.');
    }

    return true;
  },

  async logout() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
  },

  async changePassword(current: string, next: string) {
    if (next.length < MIN_PASSWORD_LENGTH) {
      throw new Error(
        `Use at least ${MIN_PASSWORD_LENGTH} characters.`
      );
    }

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user?.email) {
      throw new Error('Your session has expired. Please sign in again.');
    }

    // Re-authenticate before changing the password.
    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: userData.user.email,
        password: current,
      });

    if (loginError) {
      throw new Error('Your current password is incorrect.');
    }

    const { error: updateError } =
      await supabase.auth.updateUser({
        password: next,
      });

    if (updateError) throw updateError;
  },
};
