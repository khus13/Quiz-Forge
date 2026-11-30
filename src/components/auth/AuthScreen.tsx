import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { authErrorMessage } from '../../auth/errors';

type Mode = 'login' | 'signup' | 'reset';

interface AuthScreenProps {
  onDone: () => void;
}

const inputClassName =
  'mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400';

const secondaryButtonClassName =
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

export function AuthScreen({ onDone }: AuthScreenProps) {
  const { enabled, logIn, logInWithGoogle, signUp, resetPassword } = useAuth();

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [accountCreated, setAccountCreated] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setPassword('');
    setConfirm('');
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void run(async () => {
      if (mode === 'login') {
        await logIn(email, password);
        onDone();
        return;
      }

      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Please enter your name.');
        if (password !== confirm) throw new Error('Passwords do not match.');
        await signUp(name, email, password);
        setAccountCreated(true);
        return;
      }

      await resetPassword(email);
      setNotice(`If an account exists for ${email.trim()}, a password reset link has been sent.`);
    });
  };

  const handleGoogle = () =>
    void run(async () => {
      await logInWithGoogle();
      onDone();
    });

  const isLogin = mode === 'login';
  const isSignup = mode === 'signup';
  const title = isLogin ? 'Welcome back' : isSignup ? 'Create your account' : 'Reset your password';
  const description = isLogin
    ? 'Sign in to pick up where your learning left off.'
    : isSignup
      ? 'Save your quizzes and keep your study organized.'
      : 'We’ll email you a link to reset your password.';

  return (
    <section
      aria-label={isLogin ? 'Log in' : isSignup ? 'Sign up' : 'Reset password'}
      className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950 lg:min-h-[620px] lg:grid-cols-[0.95fr_1.05fr]"
    >
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex xl:p-12">
        <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative">
          <div className="mb-16 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300 ring-1 ring-sky-300/20">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight">QuizForge</span>
          </div>

          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
            Learn it. Practice it. Own it.
          </p>
          <h1 className="max-w-sm text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Make every study session count.
          </h1>
          <p className="mt-5 max-w-sm text-base leading-7 text-slate-300">
            Turn your lecture notes into focused practice and build confidence one question at a time.
          </p>
        </div>

        <div className="relative space-y-4">
          {[
            'Practice with quizzes grounded in your notes',
            'Review worked solutions at your own pace',
            'Keep your study materials organized',
          ].map((item) => (
            <div key={item} className="flex items-center gap-3 text-sm text-slate-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
          <div className="mt-8 flex items-center gap-2 border-t border-white/10 pt-6 text-xs text-slate-400">
            <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
            <span>Your AI-powered STEM study companion</span>
          </div>
        </div>
      </aside>

      <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-bold tracking-tight text-slate-900 dark:text-slate-100">QuizForge</span>
        </div>

        {!enabled ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <h2 className="font-semibold">Sign-in isn’t configured yet</h2>
            <p className="mt-2 leading-6">
              Add your Firebase web app settings to the .env file and restart the server to enable sign-in.
            </p>
          </div>
        ) : accountCreated ? (
          <div className="text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
              <Mail className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Check your inbox
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              We sent a verification link to <strong className="break-all font-semibold">{email.trim()}</strong>.
              Open it to verify your email and finish setting up your account.
            </p>
            <button
              type="button"
              onClick={onDone}
              className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              Continue to QuizForge
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <div className="mb-3 inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-400/10 dark:text-sky-300">
                {isLogin ? 'Welcome to your study space' : isSignup ? 'Start learning smarter' : 'Account recovery'}
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
            </div>

            {mode !== 'reset' && (
              <>
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={busy}
                  className={secondaryButtonClassName}
                >
                  <span className="text-base font-bold text-sky-600 dark:text-sky-400" aria-hidden="true">
                    G
                  </span>
                  Continue with Google
                </button>
                <div className="my-6 flex items-center gap-4 text-xs font-medium text-slate-400">
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  or continue with email
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>
              </>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {isSignup && (
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Name
                  <span className="relative block">
                    <UserRound
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      className={`${inputClassName} pl-11`}
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      required
                    />
                  </span>
                </label>
              )}

              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Email address
                <span className="relative block">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    className={`${inputClassName} pl-11`}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </span>
              </label>

              {mode !== 'reset' && (
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Password
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="float-right text-xs font-semibold text-sky-700 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:text-sky-300 dark:hover:text-sky-200"
                    >
                      Forgot password?
                    </button>
                  )}
                  <span className="relative block">
                    <LockKeyhole
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      className={`${inputClassName} pl-11`}
                      type="password"
                      autoComplete={isSignup ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={isSignup ? 'At least 6 characters' : 'Enter your password'}
                      required
                    />
                  </span>
                </label>
              )}

              {isSignup && (
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Confirm password
                  <span className="relative block">
                    <LockKeyhole
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      className={`${inputClassName} pl-11`}
                      type="password"
                      autoComplete="new-password"
                      value={confirm}
                      onChange={(event) => setConfirm(event.target.value)}
                      placeholder="Enter your password again"
                      required
                    />
                  </span>
                </label>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
                >
                  {error}
                </p>
              )}
              {notice && (
                <p
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
                >
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {busy
                  ? 'Please wait…'
                  : isLogin
                    ? 'Log in'
                    : isSignup
                      ? 'Create account'
                      : 'Send reset link'}
                {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </form>

            <div className="mt-7 border-t border-slate-100 pt-6 text-center text-sm dark:border-slate-800">
              {isLogin ? (
                <p className="text-slate-600 dark:text-slate-400">
                  New to QuizForge?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-sky-700 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:text-sky-300 dark:hover:text-sky-200"
                  >
                    Create an account
                  </button>
                </p>
              ) : (
                <p className="text-slate-600 dark:text-slate-400">
                  Remembered your password?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-sky-700 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:text-sky-300 dark:hover:text-sky-200"
                  >
                    Back to log in
                  </button>
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
