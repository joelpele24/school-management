import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { authenticate } from '../auth';
import { validate } from '../validate';

const r = Router();
r.use(authenticate);

const createSchema = z.object({ body: z.object({
  studentId: z.string(), subjectId: z.string(),
  score: z.number().min(0).max(20), maxScore: z.number().default(20),
  term: z.string().default('T1'), comment: z.string().optional()
})});

r.get('/', async (_req, res) => {
  try {
    const items = await prisma.grade.findMany({
      take: 200, orderBy: { createdAt: 'desc' },
      include: { student: true, subject: true }
    });
    res.json(items);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', validate(createSchema), async (req, res) => {
  try {
    const g = await prisma.grade.create({ data: (req as any).v.body });
    res.status(201).json(g);
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await prisma.grade.delete({ where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;