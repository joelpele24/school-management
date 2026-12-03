import { Router } from 'express';
import { one, run } from '../db';
import { signAccess, signRefresh, verifyPwd, authenticate } from '../auth';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../env';

const r = Router();

r.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user: any = await one('SELECT * FROM User WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Identifiants invalides' });
    
    const isValid = await verifyPwd(password, user.passwordHash);
    if (!isValid) return res.status(401).json({ error: 'Identifiants invalides' });

    const accessToken = signAccess({ userId: user.id, role: user.role, schoolId: user.schoolId });
    const refreshToken = signRefresh({ userId: user.id });

    const decoded: any = jwt.verify(refreshToken, env.jwtRefreshSecret);
    await run('INSERT INTO RefreshToken (id, token, userId, expiresAt) VALUES (?, ?, ?, ?)', [
      crypto.randomUUID(), refreshToken, user.id, new Date(decoded.exp * 1000)
    ]);

    res.json({
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role, schoolId: user.schoolId }
    });
  } catch (error: any) {
    console.error('ERREUR LOGIN:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

r.get('/me', authenticate, async (req, res) => {
  try {
    const u = await one(
      'SELECT id, email, firstName, lastName, role, schoolId FROM User WHERE id = ?',
      [req.auth!.userId]
    );
    if (!u) return res.status(404).json({ error: 'Introuvable' });
    res.json(u);
  } catch (e) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

r.post('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await run('UPDATE RefreshToken SET revokedAt = NOW() WHERE token = ?', [refreshToken]);
    }
    res.json({ ok: true });
  } catch { res.status(500).json({ error: 'Erreur' }); }
});

export default r;