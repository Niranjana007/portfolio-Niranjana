
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';
import { auth } from '@/services/auth';
import { Button } from '@/components/ui/Button';
import { Blob, Sparkle } from '@/components/decor/Decor';
import { easeLux } from '@/theme/motion';

export default function AdminLogin({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await auth.login(email, pw);
      onSuccess();
    } catch (err) {
      setError(
        (err as Error).message || 'Unable to sign in. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-ivory px-4 py-12">
      <Blob className="-left-20 top-10 size-96 bg-lavender" />
      <Blob className="-right-20 bottom-0 size-96 bg-pink" />
      <Blob className="left-1/3 top-2/3 size-72 bg-butter" />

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
            Welcome <em className="italic-accent">back</em>
          </h1>

          <p className="mt-2 text-sm text-ink-soft">
            Sign in securely to manage your portfolio.
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[0.8rem] font-medium"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                className="field h-12"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
                autoFocus
              />
            </div>

            <div>
              <label
                htmlFor="pw"
                className="mb-1.5 block text-[0.8rem] font-medium"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="pw"
                  type={show ? 'text' : 'password'}
                  className="field h-12 pr-12"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-lavender"
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                className="rounded-xl bg-pink px-3.5 py-2.5 text-sm text-[#8a2f3c]"
                role="alert"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              loading={busy}
              disabled={!email.trim() || !pw}
            >
              Sign in securely
            </Button>
          </form>

          <div className="mt-6 flex gap-3 rounded-2xl bg-butter/70 p-4 text-xs leading-relaxed text-ink-soft">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-brown" />
            <p>
              This portal is restricted to the authorized administrator
              account. Authentication is verified by Supabase.
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink"
        >
          <ArrowLeft className="size-4" />
          Back to the portfolio
        </Link>
      </motion.div>
    </main>
  );
}
