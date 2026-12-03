import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { authenticate } from '../auth';
import { validate } from '../validate';

const r = Router();
r.use(authenticate);

const createSchema = z.object({ body: z.object({
  studentId: z.string(), amount: z.number().positive(),
  method: z.enum(['CASH','MOBILE_MONEY','BANK_TRANSFER','CHECK']).default('CASH'),
  notes: z.string().optional(),
  details: z.array(z.object({ label: z.string(), amount: z.number().positive() })).optional()
})});

r.get('/', async (_req, res) => {
  try {
    const items = await prisma.payment.findMany({
      take: 100, orderBy: { createdAt: 'desc' },
      include: { student: true, details: true }
    });
    res.json(items);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', validate(createSchema), async (req, res) => {
  try {
    const { studentId, amount, method, notes, details } = (req as any).v.body;
    const reference = `REC-${Date.now()}`;
    const finalDetails = details && details.length > 0 ? details : [
      { label: 'Inscription', amount: Math.round(amount * 0.25) },
      { label: '1ère tranche', amount: Math.round(amount * 0.50) },
      { label: 'Transport', amount: Math.round(amount * 0.25) }
    ];
    const p = await prisma.payment.create({
      data: { reference, studentId, amount, method, status: 'PAID', notes,
        details: { create: finalDetails } },
      include: { details: true, student: true }
    });
    res.status(201).json(p);
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await prisma.payment.delete({ where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;