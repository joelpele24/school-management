import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT pp.*, 
        s.firstName, s.lastName, s.matricule, c.name AS className
      FROM PaymentPromise pp
      JOIN Student s ON s.id = pp.studentId
      LEFT JOIN Class c ON c.id = s.classId
      ORDER BY pp.dueDate ASC
    `);
    res.json(items.map((p: any) => {
      const isPast = new Date(p.dueDate) < new Date();
      const computedStatus = p.status === 'PENDING' && isPast ? 'BROKEN' : p.status;
      return {
        ...p,
        status: computedStatus,
        student: { firstName: p.firstName, lastName: p.lastName, matricule: p.matricule, className: p.className }
      };
    }));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { studentId, amount, dueDate, reason } = req.body;
    if (!studentId || !amount || !dueDate) return res.status(400).json({ error: 'Champs obligatoires manquants' });
    const id = crypto.randomUUID();
    await run(`INSERT INTO PaymentPromise (id, studentId, amount, dueDate, reason) VALUES (?, ?, ?, ?, ?)`, [
      id, studentId, Number(amount), dueDate, reason || null
    ]);
    res.status(201).json({ id });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/:id/respect', async (req, res) => {
  try { await run('UPDATE PaymentPromise SET status = ? WHERE id = ?', ['RESPECTED', req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try {
    const p: any = await one(`
      SELECT pp.amount, pp.dueDate, s.firstName, s.lastName
      FROM PaymentPromise pp JOIN Student s ON s.id = pp.studentId WHERE pp.id = ?
    `, [req.params.id]);
    await run('DELETE FROM PaymentPromise WHERE id = ?', [req.params.id]);
    await logAction({
      userId: req.auth!.userId,
      action: 'DELETE_PROMISE',
      entity: 'PaymentPromise',
      entityId: req.params.id,
      details: p ? `Suppression de la promesse de ${Number(p.amount).toLocaleString()} FCFA (échéance ${new Date(p.dueDate).toLocaleDateString()}) de ${p.firstName} ${p.lastName}` : 'Promesse supprimée'
    });
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

// Route d'alertes globales
r.get('/alerts/all', async (_req, res) => {
  try {
    const expiredTransports = await all(`
      SELECT t.id, t.endDate, s.firstName, s.lastName, s.matricule
      FROM Transport t JOIN Student s ON s.id = t.studentId
      WHERE t.endDate <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) AND t.status = 'ACTIVE'
      ORDER BY t.endDate ASC
    `);
    
    const brokenPromises = await all(`
      SELECT pp.id, pp.amount, pp.dueDate, s.firstName, s.lastName, s.matricule
      FROM PaymentPromise pp JOIN Student s ON s.id = pp.studentId
      WHERE pp.status = 'PENDING' AND pp.dueDate < CURDATE()
      ORDER BY pp.dueDate ASC
    `);
    
    const upcomingPromises = await all(`
      SELECT pp.id, pp.amount, pp.dueDate, s.firstName, s.lastName, s.matricule
      FROM PaymentPromise pp JOIN Student s ON s.id = pp.studentId
      WHERE pp.status = 'PENDING' AND pp.dueDate >= CURDATE() AND pp.dueDate <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)
      ORDER BY pp.dueDate ASC
    `);

    res.json({
      expiredTransports,
      brokenPromises,
      upcomingPromises,
      total: expiredTransports.length + brokenPromises.length + upcomingPromises.length
    });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default r;