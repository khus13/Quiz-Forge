import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';

// Types
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  enabled: boolean;
  logIn: (email: string, password: string) => Promise<void>;
  logInWithGoogle: () => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  reloadUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function requireClient(): Auth {
  if (!auth) throw new Error('Login is not set up yet. Add the Firebase settings to the .env file.');
  return auth;
}

// Provider
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setLoading(false);
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      enabled: isFirebaseConfigured,

      async logIn(email, password) {
        await signInWithEmailAndPassword(requireClient(), email.trim(), password);
      },

      async logInWithGoogle() {
        await signInWithPopup(requireClient(), new GoogleAuthProvider());
      },

      async signUp(name, email, password) {
        const { user: created } = await createUserWithEmailAndPassword(requireClient(), email.trim(), password);
        await updateProfile(created, { displayName: name.trim() });
        await sendEmailVerification(created);
        setVersion((v) => v + 1);
      },

      async logOut() {
        await signOut(requireClient());
      },

      async resetPassword(email) {
        await sendPasswordResetEmail(requireClient(), email.trim());
      },

      async resendVerification() {
        const current = requireClient().currentUser;
        if (current) await sendEmailVerification(current);
      },

      async reloadUser() {
        const current = requireClient().currentUser;
        if (!current) return;
        await current.reload();
        setVersion((v) => v + 1);
      },

      async getIdToken() {
        return auth?.currentUser ? auth.currentUser.getIdToken() : null;
      },
    }),
    [user, loading, version]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>.');
  return ctx;
}
