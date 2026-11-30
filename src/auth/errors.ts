// Firebase error codes
const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/missing-password': 'Please enter your password.',
  'auth/email-already-in-use': 'An account with this email already exists. Try logging in instead.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the Google sign-in popup. Allow popups and try again.',
  'auth/operation-not-allowed':
    'This sign-in method is disabled in Firebase. Enable Google or Email/Password under Authentication > Sign-in method.',
  'auth/unauthorized-domain':
    'This website is not authorized in Firebase. Add localhost under Authentication > Settings > Authorized domains.',
  'auth/invalid-api-key': 'The Firebase API key is invalid. Check the web app settings in .env.',
  'auth/user-disabled': 'This account has been disabled.',
};

export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: unknown })?.code;
  if (typeof code === 'string') return MESSAGES[code] ?? 'Something went wrong. Please try again.';
  if (err instanceof Error && err.message) return err.message;
  return 'Something went wrong. Please try again.';
}
