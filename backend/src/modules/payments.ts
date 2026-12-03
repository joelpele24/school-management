import { Router } from 'express';
import { all, one, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT p.*, s.firstName, s.lastName
      FROM Payment p JOIN Student s ON s.id = p.studentId
      ORDER BY p.createdAt DESC LIMIT 200
    `);
    const withDetails = await Promise.all(items.map(async (p: any) => {
      const details = await all('SELECT * FROM PaymentDetail WHERE paymentId = ?', [p.id]);
      return { ...p, student: { firstName: p.firstName, lastName: p.lastName }, details };
    }));
    res.json(withDetails);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { studentId, amount, method, notes, type, productLabel } = req.body;
    const amt = Number(amount);
    if (!studentId || !amt || amt <= 0) return res.status(400).json({ error: 'Élève et montant obligatoires' });

    const student: any = await one('SELECT * FROM Student WHERE id = ?', [studentId]);
    if (!student) return res.status(404).json({ error: 'Élève introuvable' });

    const id = crypto.randomUUID();
    const reference = `REC-${Date.now()}`;
    let details: { label: string; amount: number }[] = [];

    if (type === 'optional') {
      details = [{ label: productLabel || 'DIVERS', amount: amt }];
    } else {
      // Calculer le total net (avec réduction)
      const netTotal = Number(student.totalTuition) - Number(student.discount);
      
      // Récupérer les montants de tranches (stockés ou calculés par défaut)
      const inscription = student.tuitionInscription !== null && student.tuitionInscription !== undefined
        ? Number(student.tuitionInscription) : Math.round(netTotal * 0.10);
      const t1 = student.tuitionTranche1 !== null && student.tuitionTranche1 !== undefined
        ? Number(student.tuitionTranche1) : Math.round(netTotal * 0.55);
      const t2 = student.tuitionTranche2 !== null && student.tuitionTranche2 !== undefined
        ? Number(student.tuitionTranche2) : Math.round(netTotal * 0.20);
      const t3 = student.tuitionTranche3 !== null && student.tuitionTranche3 !== undefined
        ? Number(student.tuitionTranche3) : Math.round(netTotal * 0.15);

      const tranches = [
        { label: 'INSCRIPTION', amount: inscription },
        { label: 'PREMIERE TRANCHE', amount: t1 },
        { label: 'DEUXIEME TRANCHE', amount: t2 },
        { label: 'TROISIEME TRANCHE', amount: t3 }
      ];

      // Récupérer ce qui a déjà été payé par tranche
      const existing = await all(`
        SELECT pd.label, SUM(pd.amount) AS paid FROM PaymentDetail pd
        JOIN Payment p ON p.id = pd.paymentId WHERE p.studentId = ?
        GROUP BY pd.label
      `, [studentId]);
      const paidMap: Record<string, number> = {};
      existing.forEach((e: any) => { paidMap[e.label] = Number(e.paid); });

      // Distribuer le montant payé sur les tranches non soldées
      let remaining = amt;
      for (const tr of tranches) {
        if (remaining <= 0) break;
        const stillDue = tr.amount - (paidMap[tr.label] || 0);
        if (stillDue <= 0) continue;
        const pay = Math.min(stillDue, remaining);
        details.push({ label: tr.label, amount: pay });
        remaining -= pay;
      }
    }

    await run(`INSERT INTO Payment (id, reference, studentId, amount, method, status, notes) 
               VALUES (?, ?, ?, ?, ?, 'PAID', ?)`, [
      id, reference, studentId, amt, method || 'CASH', notes || null
    ]);

    for (const d of details) {
      await run('INSERT INTO PaymentDetail (id, paymentId, label, amount) VALUES (?, ?, ?, ?)', [
        crypto.randomUUID(), id, d.label, d.amount
      ]);
    }

    res.status(201).json({ id, reference, amount: amt, details });
  } catch (e: any) {
    console.error('ERREUR PAIEMENT:', e);
    res.status(400).json({ error: e.message });
  }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Payment WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;