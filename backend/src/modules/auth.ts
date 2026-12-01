import { Router } from 'express';
import { prisma } from '../prisma';
import { signAccess, signRefresh, verifyPwd, authenticate } from '../auth';

const r = Router();

r.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) return res.status(401).json({ error: 'Identifiants invalides' });
    
    const isValid = await verifyPwd(password, user.passwordHash);
    if (!isValid) return res.status(401).json({ error: 'Identifiants invalides' });

    const accessToken = signAccess({ userId: user.id, role: user.role, schoolId: user.schoolId });
    const refreshToken = signRefresh({ userId: user.id });

    res.json({
      accessToken,
      refreshToken,
      user: { 
        id: user.id, 
        email: user.email, 
        firstName: user.firstName, 
        lastName: user.lastName, 
        role: user.role, 
        schoolId: user.schoolId 
      }
    });
  } catch (error: any) {
    console.error("ERREUR LOGIN:", error);
    res.status(500).json({ error: "Erreur serveur." });
  }
});

r.get('/me', authenticate, async (req, res) => {
  try {
    const u = await prisma.user.findUnique({
      where: { id: req.auth!.userId },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, schoolId: true }
    });
    if (!u) return res.status(404).json({ error: 'Introuvable' });
    res.json(u);
  } catch (e) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default r;