import type { NextFunction, Request, Response } from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';

declare global {
  namespace Express {
    interface Request {
      uid?: string;
    }
  }
}

// Settings
const USER_DAILY_LIMIT = Number(process.env.USER_DAILY_LIMIT) || 30;
const GUEST_DAILY_LIMIT = Number(process.env.GUEST_DAILY_LIMIT) || 10;

// Firebase Admin
let adminAuth: Auth | null = null;

function getAdminAuth(): Auth | null {
  if (adminAuth) return adminAuth;
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  if (!projectId) return null;
  const app = getApps()[0] ?? initializeApp({ projectId });
  adminAuth = getAuth(app);
  return adminAuth;
}

// Auth middleware
export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) return next();

  const auth = getAdminAuth();
  if (!auth) {
    return res.status(500).json({
      error: 'FIREBASE_PROJECT_ID is not configured on the server. Add it to the .env file and restart the server.',
    });
  }

  try {
    const decoded = await auth.verifyIdToken(header.slice('Bearer '.length));
    req.uid = decoded.uid;
    return next();
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Please log in again.' });
  }
}

export const requireAuth = [
  optionalAuth,
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.uid) return res.status(401).json({ error: 'Please log in to continue.' });
    return next();
  },
];

// Daily rate limit
const usage = new Map<string, number>();
let usageDay = '';

export function dailyLimit(req: Request, res: Response, next: NextFunction) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== usageDay) {
    usage.clear();
    usageDay = today;
  }

  const key = req.uid ? `user:${req.uid}` : `ip:${req.ip}`;
  const limit = req.uid ? USER_DAILY_LIMIT : GUEST_DAILY_LIMIT;

  if ((usage.get(key) ?? 0) >= limit) {
    return res.status(429).json({
      error: req.uid
        ? `You've reached today's limit of ${limit} quizzes. Please try again tomorrow.`
        : `Guests can generate ${limit} quizzes per day. Log in to generate more.`,
    });
  }

  res.on('finish', () => {
    if (res.statusCode < 400) usage.set(key, (usage.get(key) ?? 0) + 1);
  });
  return next();
}
