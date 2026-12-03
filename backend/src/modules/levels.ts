import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT l.*, c.name AS cycleName
      FROM Level l LEFT JOIN Cycle c ON c.id = l.cycleId
      ORDER BY l.priority ASC, l.name ASC
    `);
    res.json(items.map((l: any) => ({ ...l, cycle: l.cycleName ? { name: l.cycleName } : null })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { name, priority, cycleId } = req.body;
    const id = crypto.randomUUID();
    await run('INSERT INTO Level (id, name, priority, cycleId) VALUES (?, ?, ?, ?)', [
      id, name, Number(priority) || 0, cycleId || null
    ]);
    res.status(201).json({ id, name, priority, cycleId });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/:id', async (req, res) => {
  try {
    const { name, priority, cycleId } = req.body;
    await run('UPDATE Level SET name = ?, priority = ?, cycleId = ? WHERE id = ?', [
      name, Number(priority) || 0, cycleId || null, req.params.id
    ]);
    res.json({ id: req.params.id, name, priority, cycleId });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Level WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;