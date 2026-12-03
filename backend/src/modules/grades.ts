import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT g.*, s.firstName, s.lastName, sub.name AS subjectName, c.name AS className
      FROM Grade g
      JOIN Student s ON s.id = g.studentId
      JOIN Subject sub ON sub.id = g.subjectId
      LEFT JOIN Class c ON c.id = g.classId
      ORDER BY g.createdAt DESC LIMIT 200
    `);
    res.json(items.map((g: any) => ({
      ...g,
      student: { firstName: g.firstName, lastName: g.lastName },
      subject: { name: g.subjectName },
      class: g.className ? { name: g.className } : null
    })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { studentId, subjectId, classId, score, maxScore, term, comment } = req.body;
    const id = crypto.randomUUID();
    await run(`INSERT INTO Grade (id, studentId, subjectId, classId, score, maxScore, term, comment) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
      id, studentId, subjectId, classId || null,
      Number(score), Number(maxScore) || 20, term || 'T1', comment || null
    ]);
    res.status(201).json({ id, studentId, subjectId, score });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Grade WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;