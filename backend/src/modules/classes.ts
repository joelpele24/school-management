import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT c.*, s.name AS sectionName,
        (SELECT COUNT(*) FROM Student st WHERE st.classId = c.id) AS studentCount
      FROM Class c LEFT JOIN Section s ON s.id = c.sectionId
      ORDER BY c.name ASC
    `);
    res.json(items.map((c: any) => ({
      ...c,
      section: c.sectionName ? { name: c.sectionName } : null,
      students: Array(Number(c.studentCount)).fill({})
    })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { name, level, capacity, sectionId } = req.body;
    if (!req.auth!.schoolId) return res.status(400).json({ error: 'Aucune école' });
    const id = crypto.randomUUID();
    await run('INSERT INTO Class (id, name, level, capacity, schoolId, sectionId) VALUES (?, ?, ?, ?, ?, ?)', [
      id, name, level || null, Number(capacity) || 30, req.auth!.schoolId, sectionId || null
    ]);
    res.status(201).json({ id, name, level, capacity, sectionId });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Class WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch { res.status(400).json({ error: 'Impossible de supprimer, des élèves y sont peut-être inscrits.' }); }
});

export default r;