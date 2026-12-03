import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from './env';

// Fonctions pour les mots de passe
export const hashPwd = (p: string) => bcrypt.hash(p, 10);
export const verifyPwd = (p: string, h: string) => bcrypt.compare(p, h);

// Fonctions pour les Tokens JWT
export const signAccess = (payload: any) =>
  jwt.sign(payload, env.jwtSecret, { expiresIn: '15m' } as SignOptions);
export const signRefresh = (payload: any) =>
  jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: '7d' } as SignOptions);
export const verifyAccess = (t: string) => jwt.verify(t, env.jwtSecret);
export const verifyRefresh = (t: string) => jwt.verify(t, env.jwtRefreshSecret);

// Types et Middleware d'authentification
export type AuthPayload = { userId: string; role: string; schoolId?: string | null };

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Token manquant' });
  try {
    req.auth = verifyAccess(h.slice(7)) as AuthPayload;
    next();
  } catch {
    res.status(401).json({ error: 'Token invalide' });
  }
}