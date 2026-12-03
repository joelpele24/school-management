import { Router } from 'express';
import { all, one, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

async function nextMatricule() {
  const row: any = await one('SELECT COUNT(*) AS c FROM Student');
  return `GSB${String(Number(row.c) + 1).padStart(5, '0')}`;
}

r.get('/', async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 100;
    const q = (req.query.q as string) || '';
    const offset = (page - 1) * limit;

    let sql = `SELECT s.*, c.name AS className FROM Student s LEFT JOIN Class c ON c.id = s.classId`;
    let countSql = `SELECT COUNT(*) AS total FROM Student s`;
    const params: any[] = [];

    if (q) {
      const like = `%${q}%`;
      const w = ` WHERE s.firstName LIKE ? OR s.lastName LIKE ? OR s.matricule LIKE ?`;
      sql += w; countSql += w;
      params.push(like, like, like);
    }

    sql += ` ORDER BY s.lastName ASC LIMIT ? OFFSET ?`;
    const items = await all(sql, [...params, limit, offset]);
    const totalRow: any = await one(countSql, params);
    const total = Number(totalRow.total);

    res.json({
      items: items.map((s: any) => ({ ...s, class: s.className ? { name: s.className } : null })),
      total, page, limit, pages: Math.ceil(total / limit)
    });
  } catch (error: any) { res.status(500).json({ error: error.message }); }
});

r.get('/:id', async (req, res) => {
  try {
    const s: any = await one(`
      SELECT s.*, c.name AS className FROM Student s
      LEFT JOIN Class c ON c.id = s.classId WHERE s.id = ?
    `, [req.params.id]);
    if (!s) return res.status(404).json({ error: 'Introuvable' });

    const payments = await all('SELECT * FROM Payment WHERE studentId = ? ORDER BY createdAt DESC', [s.id]);
    const paymentsWithDetails = await Promise.all(payments.map(async (p: any) => {
      const details = await all('SELECT * FROM PaymentDetail WHERE paymentId = ?', [p.id]);
      return { ...p, details };
    }));

    res.json({
      ...s,
      class: s.className ? { name: s.className } : null,
      payments: paymentsWithDetails
    });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { firstName, lastName, gender, birthDate, address, classId } = req.body;
    if (!firstName || !lastName) return res.status(400).json({ error: 'Nom et prénom obligatoires' });
    if (!req.auth!.schoolId) return res.status(400).json({ error: 'Aucune école' });

    const id = crypto.randomUUID();
    const matricule = await nextMatricule();

        // Récupérer le montant par défaut et calculer les tranches
    const totalDefault = 95000;
    const inscription = Math.round(totalDefault * 0.10);
    const t1 = Math.round(totalDefault * 0.55);
    const t2 = Math.round(totalDefault * 0.20);
    const t3 = Math.round(totalDefault * 0.15);

    await run(`INSERT INTO Student (id, matricule, firstName, lastName, gender, birthDate, address, schoolId, classId, 
               tuitionInscription, tuitionTranche1, tuitionTranche2, tuitionTranche3) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
      id, matricule, firstName, lastName, gender || 'M',
      birthDate || null, address || null, req.auth!.schoolId, classId || null,
      inscription, t1, t2, t3
    ]);

    res.status(201).json({ id, matricule, firstName, lastName });
  } catch (e: any) {
    console.error('ERREUR CREATE STUDENT:', e);
    res.status(400).json({ error: e.message });
  }
});

r.put('/:id/finance', async (req, res) => {
  try {
    const { totalTuition, discount } = req.body;
    
    // Si le montant change, on efface les tranches personnalisées 
    // pour qu'elles se recalculent sur le nouveau net.
    await run(`UPDATE Student SET 
      totalTuition = ?, 
      discount = ?,
      tuitionInscription = NULL,
      tuitionTranche1 = NULL,
      tuitionTranche2 = NULL,
      tuitionTranche3 = NULL
      WHERE id = ?`, [
      Number(totalTuition), 
      Number(discount), 
      req.params.id
    ]);
    
    res.json({ ok: true });
  } catch (e: any) {
    console.error('ERREUR UPDATE FINANCE:', e);
    res.status(400).json({ error: e.message });
  }
}); 

r.put('/:id/tranches', async (req, res) => {
  try {
    const { tuitionInscription, tuitionTranche1, tuitionTranche2, tuitionTranche3 } = req.body;
    await run(`UPDATE Student SET 
      tuitionInscription = ?, 
      tuitionTranche1 = ?, 
      tuitionTranche2 = ?, 
      tuitionTranche3 = ? 
      WHERE id = ?`, [
      tuitionInscription !== null && tuitionInscription !== undefined ? Number(tuitionInscription) : null,
      tuitionTranche1 !== null && tuitionTranche1 !== undefined ? Number(tuitionTranche1) : null,
      tuitionTranche2 !== null && tuitionTranche2 !== undefined ? Number(tuitionTranche2) : null,
      tuitionTranche3 !== null && tuitionTranche3 !== undefined ? Number(tuitionTranche3) : null,
      req.params.id
    ]);
    res.json({ ok: true });
  } catch (e: any) {
    console.error('ERREUR TRANCHES:', e);
    res.status(400).json({ error: e.message });
  }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Student WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;