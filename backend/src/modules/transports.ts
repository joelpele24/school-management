import { Router } from 'express';
import { all, one, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';
import { logAction } from '../utils/audit';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT t.*, 
        s.firstName AS studentFirstName, s.lastName AS studentLastName, s.matricule,
        c.name AS className,
        d.firstName AS driverFirstName, d.lastName AS driverLastName
      FROM Transport t
      JOIN Student s ON s.id = t.studentId
      LEFT JOIN Class c ON c.id = s.classId
      LEFT JOIN Driver d ON d.id = t.driverId
      ORDER BY t.endDate ASC
    `);
    res.json(items.map((t: any) => ({
      ...t,
      student: { firstName: t.studentFirstName, lastName: t.studentLastName, matricule: t.matricule, className: t.className },
      driver: t.driverFirstName ? { firstName: t.driverFirstName, lastName: t.driverLastName } : null,
      isExpired: new Date(t.endDate) < new Date()
    })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { studentId, driverId, monthlyFee, startDate, endDate, notes } = req.body;
    if (!studentId || !startDate || !endDate) return res.status(400).json({ error: 'Élève et dates obligatoires' });
    const id = crypto.randomUUID();
    await run(`INSERT INTO Transport (id, studentId, driverId, monthlyFee, startDate, endDate, notes) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`, [
      id, studentId, driverId || null, Number(monthlyFee) || 0, startDate, endDate, notes || null
    ]);
    res.status(201).json({ id });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/:id/renew', async (req, res) => {
  try {
    const { endDate, monthlyFee } = req.body;
    await run('UPDATE Transport SET endDate = ?, monthlyFee = ?, status = ? WHERE id = ?', [
      endDate, Number(monthlyFee), 'ACTIVE', req.params.id
    ]);
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try {
    const tr: any = await one(`
      SELECT t.monthlyFee, s.firstName, s.lastName, s.matricule
      FROM Transport t JOIN Student s ON s.id = t.studentId WHERE t.id = ?
    `, [req.params.id]);
    await run('DELETE FROM Transport WHERE id = ?', [req.params.id]);
    await logAction({
      userId: req.auth!.userId,
      action: 'DELETE_TRANSPORT',
      entity: 'Transport',
      entityId: req.params.id,
      details: tr ? `Suppression de l'abonnement transport (${Number(tr.monthlyFee).toLocaleString()} FCFA/mois) de ${tr.firstName} ${tr.lastName} (${tr.matricule})` : 'Transport supprimé'
    });
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});
// Synchroniser les transports payés sans abonnement
r.post('/sync', async (_req, res) => {
  try {
    // Trouver tous les élèves qui ont payé TRANSPORT mais sans abonnement actif
    const missing: any[] = await all(`
      SELECT DISTINCT s.id, s.firstName, s.lastName,
        (SELECT SUM(pd.amount) FROM PaymentDetail pd 
         JOIN Payment p ON p.id = pd.paymentId 
         WHERE p.studentId = s.id AND pd.label = 'TRANSPORT' AND p.status = 'PAID') AS total_transport
      FROM Student s
      JOIN Payment p ON p.studentId = s.id
      JOIN PaymentDetail pd ON pd.paymentId = p.id
      WHERE pd.label = 'TRANSPORT' AND p.status = 'PAID'
      AND s.id NOT IN (
        SELECT studentId FROM Transport WHERE status = 'ACTIVE' AND endDate >= CURDATE()
      )
    `);

    let created = 0;
    const details: string[] = [];
    for (const m of missing) {
      const startDate = new Date().toISOString().split('T')[0];
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);
      await run(
        `INSERT INTO Transport (id, studentId, driverId, monthlyFee, startDate, endDate, notes, status)
         VALUES (?, ?, NULL, ?, ?, ?, 'Synchronisé depuis paiements', 'ACTIVE')`,
        [crypto.randomUUID(), m.id, Number(m.total_transport) || 15000, startDate, endDate.toISOString().split('T')[0]]
      );
      created++;
      details.push(`${m.firstName} ${m.lastName}`);
    }

    res.json({ created, details, message: `${created} abonnement(s) transport créé(s)` });
  } catch (e: any) {
    console.error('ERREUR SYNC TRANSPORT:', e);
    res.status(500).json({ error: e.message });
  }
});

export default r;