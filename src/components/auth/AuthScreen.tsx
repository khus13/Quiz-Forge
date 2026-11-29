import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthProvider';
import { authErrorMessage } from '../../auth/errors';

type Mode = 'login' | 'signup' | 'reset';

interface AuthScreenProps {
  onDone: () => void;
  onCancel: () => void;
}

export function AuthScreen({ onDone, onCancel }: AuthScreenProps) {
  const { enabled, logIn, logInWithGoogle, signUp, resetPassword } = useAuth();

  // State
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [accountCreated, setAccountCreated] = useState(false);

  // Actions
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

  // Render
  if (!enabled) {
    return (
      <section aria-label="Login">
        <p>Login is not set up yet. Add the Firebase settings to the .env file and restart the server.</p>
        <button type="button" onClick={onCancel}>Back</button>
      </section>
    );
  }

  if (accountCreated) {
    return (
      <section aria-label="Account created">
        <h2>Account created</h2>
        <p>We sent a verification link to {email.trim()}. Open it to verify your email.</p>
        <button type="button" onClick={onDone}>Continue</button>
      </section>
    );
  }

  return (
    <section aria-label={mode === 'login' ? 'Log in' : mode === 'signup' ? 'Sign up' : 'Reset password'}>
      <h2>{mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : 'Reset password'}</h2>

      <form onSubmit={handleSubmit} noValidate>
        {mode === 'signup' && (
          <label>
            Name
            <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}

        <label>
          Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>

        {mode !== 'reset' && (
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
        )}

        {mode === 'signup' && (
          <label>
            Confirm password
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
        )}

        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}

        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
        </button>
      </form>

      {mode !== 'reset' && (
        <button type="button" onClick={handleGoogle} disabled={busy}>
          Continue with Google
        </button>
      )}

      <nav aria-label="Other options">
        {mode !== 'login' && <button type="button" onClick={() => switchMode('login')}>Back to log in</button>}
        {mode === 'login' && <button type="button" onClick={() => switchMode('signup')}>Create an account</button>}
        {mode === 'login' && <button type="button" onClick={() => switchMode('reset')}>Forgot password?</button>}
        <button type="button" onClick={onCancel}>Continue as guest</button>
      </nav>
    </section>
  );
}
