import { Router } from 'express';
import { all, one, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';
import { logAction } from '../utils/audit';

const r = Router();
r.use(authenticate);

const TRANCHES = ['INSCRIPTION', 'PREMIERE TRANCHE', 'DEUXIEME TRANCHE', 'TROISIEME TRANCHE'];
const OPTIONAL_FEES = ['TENUE DE SPORT', 'ACTIVITES', 'CANTINE', 'FOURNITURES', 'TRANSPORT'];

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
    const { studentId, amount, method, notes, type, productLabel, priorityFees, promiseId } = req.body;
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
      const netTotal = Number(student.totalTuition) - Number(student.discount);
      
      const existing = await all(`
        SELECT pd.label, SUM(pd.amount) AS paid 
        FROM PaymentDetail pd
        JOIN Payment p ON p.id = pd.paymentId 
        WHERE p.studentId = ? AND p.status = 'PAID'
        GROUP BY pd.label
      `, [studentId]);
      const paidMap: Record<string, number> = {};
      existing.forEach((e: any) => { paidMap[e.label] = Number(e.paid); });

      let remaining = amt;

      if (priorityFees && Array.isArray(priorityFees) && priorityFees.length > 0) {
        for (const fee of priorityFees) {
          if (remaining <= 0) break;
          const alreadyPaid = paidMap[fee.label] || 0;
          const stillDue = Number(fee.amount) - alreadyPaid;
          if (stillDue <= 0) continue;
          const pay = Math.min(stillDue, remaining);
          details.push({ label: fee.label, amount: pay });
          remaining -= pay;
        }
      }

      if (remaining > 0) {
        const tranches = [
          { label: 'INSCRIPTION', amount: Math.round(netTotal * 0.10) },
          { label: 'PREMIERE TRANCHE', amount: Math.round(netTotal * 0.55) },
          { label: 'DEUXIEME TRANCHE', amount: Math.round(netTotal * 0.20) },
          { label: 'TROISIEME TRANCHE', amount: Math.round(netTotal * 0.15) }
        ];
        for (const tr of tranches) {
          if (remaining <= 0) break;
          const alreadyPaid = paidMap[tr.label] || 0;
          const stillDue = tr.amount - alreadyPaid;
          if (stillDue <= 0) continue;
          const pay = Math.min(stillDue, remaining);
          details.push({ label: tr.label, amount: pay });
          remaining -= pay;
        }
      }

      if (remaining > 0) {
        details.push({ label: 'CREDIT (Trop-perçu)', amount: remaining });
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

    // ✅ Si la promesse est liée, la marquer comme respectée
    if (promiseId) {
      await run(`UPDATE PaymentPromise SET status = 'RESPECTED' WHERE id = ?`, [promiseId]);
    }
    // 🔄 AUTO-CRÉATION ABONNEMENT TRANSPORT
const transportPaid = details.find(d => d.label === 'TRANSPORT');
if (transportPaid) {
  const activeTransport: any = await one(
    `SELECT id FROM Transport WHERE studentId = ? AND status = 'ACTIVE' AND endDate >= CURDATE()`,
    [studentId]
  );
  if (!activeTransport) {
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);
    await run(
      `INSERT INTO Transport (id, studentId, driverId, monthlyFee, startDate, endDate, notes, status)
       VALUES (?, ?, NULL, ?, ?, ?, 'Créé automatiquement via paiement du frais transport', 'ACTIVE')`,
      [crypto.randomUUID(), studentId, Number(transportPaid.amount), startDate, endDate.toISOString().split('T')[0]]
    );
  }
}

    res.status(201).json({ id, reference, amount: amt, details, promiseResolved: !!promiseId });
  } catch (e: any) {
    console.error('ERREUR PAIEMENT:', e);
    res.status(400).json({ error: e.message });
  }
});

r.delete('/:id', async (req, res) => {
  try {
    const p: any = await one(`
      SELECT p.reference, p.amount, s.firstName, s.lastName, s.matricule
      FROM Payment p JOIN Student s ON s.id = p.studentId
      WHERE p.id = ?
    `, [req.params.id]);
    
    await run('DELETE FROM Payment WHERE id = ?', [req.params.id]);
    
    await logAction({
      userId: req.auth!.userId,
      action: 'DELETE_PAYMENT',
      entity: 'Payment',
      entityId: req.params.id,
      details: p ? `⚠️ Suppression du reçu ${p.reference} (${Number(p.amount).toLocaleString()} FCFA) de ${p.firstName} ${p.lastName} (${p.matricule})` : 'Paiement supprimé'
    });
    
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

// Récupérer le détail complet d'un paiement pour le reçu
r.get('/:id/receipt', async (req, res) => {
  try {
    const payment: any = await one(`
      SELECT p.*,
        s.id AS studentId, s.firstName, s.lastName, s.matricule, s.gender, s.birthDate, 
        s.totalTuition, s.discount, s.tutorName,
        c.name AS className,
        sch.name AS schoolName, sch.address AS schoolAddress, 
        sch.phone AS schoolPhone, sch.email AS schoolEmail, sch.logo AS schoolLogo
      FROM Payment p
      JOIN Student s ON s.id = p.studentId
      LEFT JOIN Class c ON c.id = s.classId
      LEFT JOIN School sch ON sch.id = s.schoolId
      WHERE p.id = ?
    `, [req.params.id]);

    if (!payment) return res.status(404).json({ error: 'Paiement introuvable' });

    // 🔍 LOG pour déboguer
    console.log('[RECEIPT] totalTuition =', payment.totalTuition, '| discount =', payment.discount);

    const details = await all(
      'SELECT label, amount FROM PaymentDetail WHERE paymentId = ? ORDER BY amount DESC',
      [req.params.id]
    );

    // Calcul du total payé pour la scolarité (toutes tranches confondues)
    const tuitionDetails = await all(`
      SELECT pd.label, SUM(pd.amount) as total
      FROM PaymentDetail pd
      JOIN Payment p ON p.id = pd.paymentId
      WHERE p.studentId = ? AND p.status = 'PAID'
      AND pd.label IN ('INSCRIPTION', 'PREMIERE TRANCHE', 'DEUXIEME TRANCHE', 'TROISIEME TRANCHE')
      GROUP BY pd.label
    `, [payment.studentId]);

    let totalPaidTuition = 0;
    tuitionDetails.forEach((d: any) => {
      totalPaidTuition += Number(d.total || 0);
    });

    // 🔒 Calculs robustes avec fallback sur 0
    const totalTuition = Number(payment.totalTuition) || 0;
    const discount = Number(payment.discount) || 0;
    const netTuition = Math.max(0, totalTuition - discount);
    const remainingTuition = Math.max(0, netTuition - totalPaidTuition);

    console.log('[RECEIPT] netTuition =', netTuition, '| totalPaidTuition =', totalPaidTuition, '| remaining =', remainingTuition);

    const activePromise: any = await one(`
      SELECT amount, dueDate, reason FROM PaymentPromise
      WHERE studentId = ? AND status = 'PENDING'
      ORDER BY dueDate ASC LIMIT 1
    `, [payment.studentId]);

    res.json({
      ...payment,
      details,
      financials: {
        totalTuition,
        discount,
        netTuition,
        totalPaidTuition,
        remainingTuition
      },
      activePromise: activePromise || null
    });
  } catch (e: any) {
    console.error('ERREUR RECEIPT:', e);
    res.status(500).json({ error: e.message });
  }
});

r.get('/:id/receipt', async (req, res) => {
  try {
    // 1. Récupérer le paiement + infos élève + école
    const payment: any = await one(`
      SELECT p.*,
        s.id AS studentId, s.firstName, s.lastName, s.matricule, s.gender, s.birthDate, 
        s.totalTuition, s.discount, s.tutorName,
        c.name AS className,
        sch.name AS schoolName, sch.address AS schoolAddress, 
        sch.phone AS schoolPhone, sch.email AS schoolEmail, sch.logo AS schoolLogo
      FROM Payment p
      JOIN Student s ON s.id = p.studentId
      LEFT JOIN Class c ON c.id = s.classId
      LEFT JOIN School sch ON sch.id = s.schoolId
      WHERE p.id = ?
    `, [req.params.id]);

    if (!payment) return res.status(404).json({ error: 'Paiement introuvable' });

    // 2. Détails de ce paiement
    const details = await all(
      'SELECT label, amount FROM PaymentDetail WHERE paymentId = ? ORDER BY amount DESC',
      [req.params.id]
    );

    // 3. Calcul du reste à payer (scolarité)
    const tuitionDetails = await all(`
      SELECT pd.label, SUM(pd.amount) as total
      FROM PaymentDetail pd
      JOIN Payment p ON p.id = pd.paymentId
      WHERE p.studentId = ? AND p.status = 'PAID'
      AND pd.label IN ('INSCRIPTION', 'PREMIERE TRANCHE', 'DEUXIEME TRANCHE', 'TROISIEME TRANCHE')
      GROUP BY pd.label
    `, [payment.studentId]);

    let totalPaidTuition = 0;
    tuitionDetails.forEach((d: any) => totalPaidTuition += Number(d.total));

    const netTuition = Number(payment.totalTuition) - Number(payment.discount);
    const remainingTuition = Math.max(0, netTuition - totalPaidTuition);

    // 4. Promesse en cours
    const activePromise: any = await one(`
      SELECT amount, dueDate, reason FROM PaymentPromise
      WHERE studentId = ? AND status = 'PENDING'
      ORDER BY dueDate ASC LIMIT 1
    `, [payment.studentId]);

    res.json({
      ...payment,
      details,
      financials: {
        netTuition,
        totalPaidTuition,
        remainingTuition
      },
      activePromise: activePromise || null
    });
  } catch (e: any) {
    console.error('ERREUR RECEIPT:', e);
    res.status(500).json({ error: e.message });
  }
});
export default r;