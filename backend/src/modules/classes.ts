import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { authenticate } from '../auth';
import { validate } from '../validate';

const r = Router();
r.use(authenticate);

const createSchema = z.object({ body: z.object({
  name: z.string().min(1), level: z.string().optional(), capacity: z.number().default(30)
})});

r.get('/', async (_req, res) => {
  try {
    const items = await prisma.class.findMany({
      include: { students: true, subjects: { include: { subject: true } }, section: true }
    });
    res.json(items);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', validate(createSchema), async (req, res) => {
  try {
    const data = (req as any).v.body;
    if (!req.auth!.schoolId) return res.status(400).json({ error: 'Aucune école' });
    const c = await prisma.class.create({ data: { ...data, schoolId: req.auth!.schoolId } });
    res.status(201).json(c);
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { 
    await prisma.class.delete({ where: { id: req.params.id } }); 
    res.json({ ok: true }); 
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;