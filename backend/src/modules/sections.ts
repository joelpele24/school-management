import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try { res.json(await all('SELECT * FROM Section ORDER BY name ASC')); }
  catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { name, language } = req.body;
    if (!name) return res.status(400).json({ error: 'Nom obligatoire' });
    const id = crypto.randomUUID();
    await run('INSERT INTO Section (id, name, language) VALUES (?, ?, ?)', [id, name, language]);
    res.status(201).json({ id, name, language });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/:id', async (req, res) => {
  try {
    const { name, language } = req.body;
    await run('UPDATE Section SET name = ?, language = ? WHERE id = ?', [name, language, req.params.id]);
    res.json({ id: req.params.id, name, language });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Section WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;