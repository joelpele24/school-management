import { Router } from 'express';
import { authenticate } from '../auth';
import crypto from 'crypto';
import { db, all, one, run } from '../db';
import { logAction } from '../utils/audit';
import { db, all, one, run } from '../db';

const r = Router();
r.use(authenticate);

async function nextMatricule() {
  const row: any = await one('SELECT COUNT(*) AS c FROM Student');
  return `GSB${String(Number(row.c) + 1).padStart(5, '0')}`;
}

r.get('/', async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const q = (req.query.q as string) || '';
    const classId = (req.query.classId as string) || '';
    const offset = (page - 1) * limit;

    let sql = `SELECT s.*, c.name AS className FROM Student s LEFT JOIN Class c ON c.id = s.classId`;
    let countSql = `SELECT COUNT(*) AS total FROM Student s`;
    const conditions: string[] = [];
    const params: any[] = [];

    // Recherche par nom, prénom, matricule ou tuteur
    if (q) {
      conditions.push(`(s.firstName LIKE ? OR s.lastName LIKE ? OR s.matricule LIKE ? OR s.tutorName LIKE ?)`);
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }

    // Filtre par classe
    if (classId) {
      conditions.push(`s.classId = ?`);
      params.push(classId);
    }

    if (conditions.length > 0) {
      const whereClause = ` WHERE ` + conditions.join(' AND ');
      sql += whereClause;
      countSql += whereClause;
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

    const transports = await all(`
      SELECT t.*, d.firstName AS driverFirstName, d.lastName AS driverLastName
      FROM Transport t LEFT JOIN Driver d ON d.id = t.driverId
      WHERE t.studentId = ?
    `, [s.id]);

    const promises = await all(
      'SELECT * FROM PaymentPromise WHERE studentId = ? ORDER BY dueDate ASC',
      [s.id]
    );

    res.json({
      ...s,
      class: s.className ? { name: s.className } : null,
      payments: paymentsWithDetails,
      transports: transports.map((tr: any) => ({
        ...tr,
        driver: tr.driverFirstName ? { firstName: tr.driverFirstName, lastName: tr.driverLastName } : null
      })),
      promises
    });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { 
      firstName, lastName, gender, birthDate, address, classId,
      tutorName, tutorPhone, tutorEmail, previousSchool, medicalInfo,
      birthPlace, nationality, religion, bloodType, emergencyContact, enrollmentType
    } = req.body;
    
    if (!firstName || !lastName) return res.status(400).json({ error: 'Nom et prénom obligatoires' });
    if (!req.auth!.schoolId) return res.status(400).json({ error: 'Aucune école' });

    const id = crypto.randomUUID();
    const matricule = await nextMatricule();

    await run(`INSERT INTO Student (
      id, matricule, firstName, lastName, gender, birthDate, address, schoolId, classId,
      tutorName, tutorPhone, tutorEmail, previousSchool, medicalInfo,
      birthPlace, nationality, religion, bloodType, emergencyContact, enrollmentType
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
      id, matricule, firstName, lastName, gender || 'M',
      birthDate || null, address || null, req.auth!.schoolId, classId || null,
      tutorName || null, tutorPhone || null, tutorEmail || null, previousSchool || null, medicalInfo || null,
      birthPlace || null, nationality || 'Camerounaise', religion || null, bloodType || null, emergencyContact || null, enrollmentType || 'Nouveau'
    ]);

    res.status(201).json({ id, matricule, firstName, lastName });
  } catch (e: any) {
    console.error('ERREUR CREATE STUDENT:', e);
    res.status(400).json({ error: e.message });
  }
});

r.put('/:id', async (req, res) => {
  try {
    const { firstName, lastName, gender, birthDate, address, classId,
      tutorName, tutorPhone, tutorEmail, previousSchool, medicalInfo,
      birthPlace, nationality, religion, bloodType, emergencyContact, enrollmentType } = req.body;

    await run(`UPDATE Student SET 
      firstName = ?, lastName = ?, gender = ?, birthDate = ?, address = ?, classId = ?,
      tutorName = ?, tutorPhone = ?, tutorEmail = ?, previousSchool = ?, medicalInfo = ?,
      birthPlace = ?, nationality = ?, religion = ?, bloodType = ?, emergencyContact = ?, enrollmentType = ?
      WHERE id = ?`, [
      firstName, lastName, gender, birthDate || null, address || null, classId || null,
      tutorName || null, tutorPhone || null, tutorEmail || null, previousSchool || null, medicalInfo || null,
      birthPlace || null, nationality || 'Camerounaise', religion || null, bloodType || null, emergencyContact || null, enrollmentType || 'Nouveau',
      req.params.id
    ]);
    
    await logAction({
      userId: req.auth!.userId,
      action: 'UPDATE_STUDENT',
      entity: 'Student',
      entityId: req.params.id,
      details: `Modification du dossier de ${firstName} ${lastName}`
    });
    
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.patch('/:id/archive', async (req, res) => {
  try {
    await run('UPDATE Student SET status = ?, archivedAt = NOW() WHERE id = ?', ['ARCHIVED', req.params.id]);
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.patch('/:id/restore', async (req, res) => {
  try {
    await run('UPDATE Student SET status = ?, archivedAt = NULL WHERE id = ?', ['ACTIVE', req.params.id]);
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.post('/register-complete', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const {
      // Identité
      firstName, lastName, gender, birthDate, birthPlace, nationality, religion, bloodType, address,
      // Scolarité
      classId, enrollmentType, previousSchool, totalTuition, discount,
      // Tuteur
      tutorName, tutorPhone, tutorEmail, emergencyContact,
      // Médical
      medicalInfo,
      // Transport
      withTransport, transportDriverId, transportMonthlyFee, transportStartDate, transportEndDate, transportNotes,
      // Frais annexes (array de { label, amount })
      optionalFees,
      // Paiement initial
      initialPayment,
      // Promesse
      paymentPromise
    } = req.body;

    if (!firstName || !lastName) throw new Error('Nom et prénom obligatoires');
    if (!req.auth!.schoolId) throw new Error('Aucune école associée');

    const studentId = crypto.randomUUID();

    // Matricule calculé dans la transaction
    const countRes: any = await conn.query('SELECT COUNT(*) AS c FROM Student');
    const count = Number(countRes[0][0].c);
    const matricule = `GSB${String(count + 1).padStart(5, '0')}`;

    // 1. Créer l'élève
    await conn.query(
      `INSERT INTO Student (id, matricule, firstName, lastName, gender, birthDate, birthPlace,
        nationality, religion, bloodType, address, schoolId, classId, enrollmentType,
        previousSchool, tutorName, tutorPhone, tutorEmail, emergencyContact, medicalInfo,
        totalTuition, discount, status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'ACTIVE')`,
      [studentId, matricule, firstName, lastName, gender || 'M', birthDate || null,
       birthPlace || null, nationality || 'Camerounaise', religion || null,
       bloodType || null, address || null, req.auth!.schoolId, classId || null,
       enrollmentType || 'Nouveau', previousSchool || null, tutorName || null,
       tutorPhone || null, tutorEmail || null, emergencyContact || null,
       medicalInfo || null, Number(totalTuition) || 95000, Number(discount) || 0]
    );

    // 2. Transport (créé si "withTransport" OU si le frais TRANSPORT est dans optionalFees)
const hasTransportFee = Array.isArray(optionalFees) && optionalFees.some((f: any) => f.label === 'TRANSPORT');
const shouldCreateTransport = withTransport || hasTransportFee;

if (shouldCreateTransport) {
  const today = new Date();
  const startDate = transportStartDate || today.toISOString().split('T')[0];
  // Si pas de date de fin, on met +1 mois automatiquement
  const defaultEnd = new Date(startDate);
  defaultEnd.setMonth(defaultEnd.getMonth() + 1);
  const endDate = transportEndDate || defaultEnd.toISOString().split('T')[0];
  
  // Tarif : si "withTransport" et un montant est fourni, on l'utilise
  // Sinon, on prend le montant du frais TRANSPORT dans optionalFees
  let fee = Number(transportMonthlyFee) || 0;
  if (!withTransport && hasTransportFee) {
    const transportFee = optionalFees.find((f: any) => f.label === 'TRANSPORT');
    fee = Number(transportFee?.amount) || 15000;
  }
  if (fee === 0) fee = 15000;
  
  await conn.query(
    `INSERT INTO Transport (id, studentId, driverId, monthlyFee, startDate, endDate, notes, status)
     VALUES (?,?,?,?,?,?,?, 'ACTIVE')`,
    [crypto.randomUUID(), studentId, transportDriverId || null,
     fee, startDate, endDate, transportNotes || 'Créé depuis inscription']
  );
}

    // 3. Paiement initial
    if (initialPayment && Number(initialPayment.amount) > 0) {
      const amount = Number(initialPayment.amount);
      const paymentId = crypto.randomUUID();
      const reference = `REC-${Date.now()}`;

      await conn.query(
        `INSERT INTO Payment (id, reference, studentId, amount, method, status, notes)
         VALUES (?,?,?,?,?,?,?)`,
        [paymentId, reference, studentId, amount,
         initialPayment.method || 'CASH', 'PAID', initialPayment.notes || null]
      );

      // Distribution : d'abord frais annexes, puis scolarité
      let remaining = amount;
      const details: { label: string; amount: number }[] = [];

      if (optionalFees && Array.isArray(optionalFees)) {
        for (const fee of optionalFees) {
          if (remaining <= 0) break;
          const fa = Number(fee.amount);
          if (fa > 0 && fa <= remaining) {
            details.push({ label: fee.label, amount: fa });
            remaining -= fa;
          }
        }
      }

      if (remaining > 0) {
        const netTotal = (Number(totalTuition) || 95000) - (Number(discount) || 0);
        const tranches = [
          { label: 'INSCRIPTION', amount: Math.round(netTotal * 0.10) },
          { label: 'PREMIERE TRANCHE', amount: Math.round(netTotal * 0.55) },
          { label: 'DEUXIEME TRANCHE', amount: Math.round(netTotal * 0.20) },
          { label: 'TROISIEME TRANCHE', amount: Math.round(netTotal * 0.15) }
        ];
        for (const tr of tranches) {
          if (remaining <= 0) break;
          const pay = Math.min(tr.amount, remaining);
          details.push({ label: tr.label, amount: pay });
          remaining -= pay;
        }
      }

      for (const d of details) {
        await conn.query(
          'INSERT INTO PaymentDetail (id, paymentId, label, amount) VALUES (?,?,?,?)',
          [crypto.randomUUID(), paymentId, d.label, d.amount]
        );
      }
    }

    // 4. Promesse de paiement (optionnel)
    if (paymentPromise && paymentPromise.dueDate && Number(paymentPromise.amount) > 0) {
      await conn.query(
        `INSERT INTO PaymentPromise (id, studentId, amount, dueDate, reason, status)
         VALUES (?,?,?,?,?, 'PENDING')`,
        [crypto.randomUUID(), studentId, Number(paymentPromise.amount),
         paymentPromise.dueDate, paymentPromise.reason || null]
      );
    }

    await conn.commit();
    res.status(201).json({ id: studentId, matricule, message: 'Élève inscrit avec succès' });
  } catch (e: any) {
    await conn.rollback();
    console.error('ERREUR REGISTER COMPLETE:', e);
    res.status(400).json({ error: e.message });
  } finally {
    conn.release();
  }
});

r.delete('/:id', async (req, res) => {
  try {
    const reason = req.body?.reason || req.query?.reason || 'Non spécifié';

    // Récupérer TOUTES les infos de l'élève avant suppression
    const student: any = await one(`
      SELECT s.*, c.name AS className, c.level AS classLevel,
        sec.name AS sectionName
      FROM Student s
      LEFT JOIN Class c ON c.id = s.classId
      LEFT JOIN Section sec ON sec.id = c.sectionId
      WHERE s.id = ?
    `, [req.params.id]);

    if (!student) return res.status(404).json({ error: 'Élève introuvable' });

    // Récupérer aussi les paiements pour le dossier
    const payments = await all(
      'SELECT reference, amount, method, createdAt FROM Payment WHERE studentId = ? ORDER BY createdAt DESC',
      [req.params.id]
    );
    const totalPaid = payments.reduce((s: number, p: any) => s + Number(p.amount), 0);

    // Récupérer le transport actif
    const transport: any = await one(
      'SELECT * FROM Transport WHERE studentId = ? ORDER BY createdAt DESC LIMIT 1',
      [req.params.id]
    );

    // Construire le dossier complet
    const snapshot = {
      student: {
        matricule: student.matricule,
        firstName: student.firstName,
        lastName: student.lastName,
        gender: student.gender,
        birthDate: student.birthDate,
        birthPlace: student.birthPlace,
        nationality: student.nationality,
        religion: student.religion,
        bloodType: student.bloodType,
        address: student.address,
        className: student.className,
        classLevel: student.classLevel,
        sectionName: student.sectionName,
        enrollmentType: student.enrollmentType,
        previousSchool: student.previousSchool,
        tutorName: student.tutorName,
        tutorPhone: student.tutorPhone,
        tutorEmail: student.tutorEmail,
        emergencyContact: student.emergencyContact,
        medicalInfo: student.medicalInfo,
        totalTuition: student.totalTuition,
        discount: student.discount,
        status: student.status,
        createdAt: student.createdAt
      },
      financial: {
        totalPaid,
        paymentCount: payments.length,
        payments: payments.slice(0, 5) // garder les 5 derniers
      },
      transport: transport ? {
        monthlyFee: transport.monthlyFee,
        startDate: transport.startDate,
        endDate: transport.endDate,
        status: transport.status
      } : null,
      deletionReason: reason,
      deletedAt: new Date().toISOString()
    };

    // Supprimer
    await run('DELETE FROM Student WHERE id = ?', [req.params.id]);

    // Logger
    await logAction({
      userId: req.auth!.userId,
      action: 'DELETE_STUDENT',
      entity: 'Student',
      entityId: req.params.id,
      details: `Suppression de ${student.firstName} ${student.lastName} (${student.matricule}) — Motif : ${reason}`,
      metadata: snapshot
    });

    res.json({ ok: true });
  } catch (e: any) {
    console.error('ERREUR DELETE STUDENT:', e);
    res.status(400).json({ error: e.message });
  }
});

export default r;