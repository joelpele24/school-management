import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try { res.json(await all('SELECT * FROM Subject ORDER BY name ASC')); }
  catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { name, code, coefficient } = req.body;
    const id = crypto.randomUUID();
    await run('INSERT INTO Subject (id, name, code, coefficient) VALUES (?, ?, ?, ?)', [
      id, name, code || null, Number(coefficient) || 1
    ]);
    res.status(201).json({ id, name, code, coefficient });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Subject WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;