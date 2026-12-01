import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { authenticate } from '../auth';
import { validate } from '../validate';

const r = Router();
r.use(authenticate);

const createSchema = z.object({ body: z.object({
  name: z.string().min(1), code: z.string().optional(), coefficient: z.number().default(1)
})});

r.get('/', async (_req, res) => {
  try { res.json(await prisma.subject.findMany()); } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', validate(createSchema), async (req, res) => {
  try {
    const s = await prisma.subject.create({ data: (req as any).v.body });
    res.status(201).json(s);
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await prisma.subject.delete({ where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;