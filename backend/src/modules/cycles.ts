import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT c.*, s.name AS sectionName
      FROM Cycle c LEFT JOIN Section s ON s.id = c.sectionId
      ORDER BY c.name ASC
    `);
    res.json(items.map((c: any) => ({ ...c, section: c.sectionName ? { name: c.sectionName } : null })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { name, sectionId } = req.body;
    const id = crypto.randomUUID();
    await run('INSERT INTO Cycle (id, name, sectionId) VALUES (?, ?, ?)', [id, name, sectionId || null]);
    res.status(201).json({ id, name, sectionId });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/:id', async (req, res) => {
  try {
    const { name, sectionId } = req.body;
    await run('UPDATE Cycle SET name = ?, sectionId = ? WHERE id = ?', [name, sectionId || null, req.params.id]);
    res.json({ id: req.params.id, name, sectionId });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Cycle WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;