import { Router } from 'express';
import { all, one, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const items = await all(`
      SELECT t.*, c.name AS className 
      FROM Teacher t 
      LEFT JOIN Class c ON c.id = t.assignedClassId 
      ORDER BY t.lastName ASC
    `);
    res.json(items);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// GET un enseignant
r.get('/:id', async (req, res) => {
  try {
    const t = await one(`
      SELECT t.*, c.name AS className 
      FROM Teacher t LEFT JOIN Class c ON c.id = t.assignedClassId 
      WHERE t.id = ?
    `, [req.params.id]);
    if (!t) return res.status(404).json({ error: 'Enseignant introuvable' });
    res.json(t);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// GET la classe de l'enseignant avec élèves + moyennes + rang
r.get('/:id/class', async (req, res) => {
  try {
    const teacher: any = await one('SELECT * FROM Teacher WHERE id = ?', [req.params.id]);
    if (!teacher) return res.status(404).json({ error: 'Enseignant introuvable' });

    if (teacher.cycle !== 'PRIMAIRE' || !teacher.assignedClassId) {
      return res.json({ classInfo: null, students: [], message: 'Cet enseignant n\'a pas de classe titulaire (cycle secondaire)' });
    }

    const classInfo = await one(`
      SELECT c.*, s.name AS sectionName
      FROM Class c LEFT JOIN Section s ON s.id = c.sectionId
      WHERE c.id = ?
    `, [teacher.assignedClassId]);

    const students = await all(`
      SELECT id, firstName, lastName, matricule, gender, bloodType
      FROM Student WHERE classId = ? AND status = 'ACTIVE'
      ORDER BY lastName ASC
    `, [teacher.assignedClassId]);

    const subjects = await all('SELECT id, coefficient FROM Subject');
    const subjectCoef: Record<string, number> = {};
    subjects.forEach((s: any) => { subjectCoef[s.id] = Number(s.coefficient || 1); });

    const withAverages: any[] = [];
    for (const st of students) {
      const grades = await all('SELECT subjectId, score FROM Grade WHERE studentId = ?', [st.id]);
      if (grades.length === 0) {
        withAverages.push({ ...st, average: null, rank: null, appreciation: null });
        continue;
      }
      let coefSum = 0, weightedSum = 0;
      grades.forEach((g: any) => {
        const c = subjectCoef[g.subjectId] || 1;
        coefSum += c;
        weightedSum += Number(g.score) * c;
      });
      const avg = coefSum > 0 ? weightedSum / coefSum : null;
      withAverages.push({ ...st, average: avg, appreciation: null, rank: null });
    }

    // Trier pour calculer le rang
    const ranked = [...withAverages].filter(s => s.average !== null).sort((a, b) => b.average - a.average);
    withAverages.forEach(s => {
      if (s.average !== null) {
        const idx = ranked.findIndex(r => r.id === s.id);
        s.rank = idx + 1;
        if (s.average >= 16) s.appreciation = 'Excellent';
        else if (s.average >= 14) s.appreciation = 'Très bien';
        else if (s.average >= 12) s.appreciation = 'Bien';
        else if (s.average >= 10) s.appreciation = 'Passable';
        else s.appreciation = 'Insuffisant';
      }
    });

    res.json({ classInfo, students: withAverages });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// GET les notes publiées par l'enseignant
r.get('/:id/grades', async (req, res) => {
  try {
    const teacher: any = await one('SELECT * FROM Teacher WHERE id = ?', [req.params.id]);
    if (!teacher) return res.status(404).json({ error: 'Enseignant introuvable' });

    const term = (req.query.term as string) || '';

    let sql = '';
    const params: any[] = [];

    if (teacher.cycle === 'PRIMAIRE' && teacher.assignedClassId) {
      sql = `
        SELECT g.*, s.firstName, s.lastName, s.matricule, 
          sub.name AS subjectName, c.name AS className
        FROM Grade g
        JOIN Student s ON s.id = g.studentId
        JOIN Subject sub ON sub.id = g.subjectId
        LEFT JOIN Class c ON c.id = g.classId
        WHERE g.classId = ?
      `;
      params.push(teacher.assignedClassId);
    } else if (teacher.specialty) {
      sql = `
        SELECT g.*, s.firstName, s.lastName, s.matricule, 
          sub.name AS subjectName, c.name AS className
        FROM Grade g
        JOIN Student s ON s.id = g.studentId
        JOIN Subject sub ON sub.id = g.subjectId
        LEFT JOIN Class c ON c.id = g.classId
        WHERE sub.name = ?
      `;
      params.push(teacher.specialty);
    } else {
      return res.json([]);
    }

    if (term) {
      sql += ' AND g.term = ?';
      params.push(term);
    }

    sql += ' ORDER BY g.createdAt DESC LIMIT 300';

    const items = await all(sql, params);
    res.json(items);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { firstName, lastName, gender, email, phone, cycle, specialty, assignedClassId, status,
      birthDate, address, idNumber, qualification, hireDate, maritalStatus, emergencyContact } = req.body;
    if (!firstName || !lastName) return res.status(400).json({ error: 'Nom et prénom obligatoires' });
    const id = crypto.randomUUID();
    await run(`INSERT INTO Teacher (
      id, firstName, lastName, gender, email, phone, cycle, specialty, assignedClassId, status, schoolId,
      birthDate, address, idNumber, qualification, hireDate, maritalStatus, emergencyContact
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
      id, firstName, lastName, gender || null, email || null, phone || null,
      cycle || 'PRIMAIRE', cycle === 'SECONDAIRE' ? specialty : null,
      cycle === 'PRIMAIRE' ? assignedClassId : null, status || 'ACTIVE', req.auth!.schoolId,
      birthDate || null, address || null, idNumber || null, qualification || null, hireDate || null, maritalStatus || null, emergencyContact || null
    ]);
    res.status(201).json({ id });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/:id', async (req, res) => {
  try {
    const { firstName, lastName, gender, email, phone, cycle, specialty, assignedClassId, status,
      birthDate, address, idNumber, qualification, hireDate, maritalStatus, emergencyContact } = req.body;
    await run(`UPDATE Teacher SET 
      firstName = ?, lastName = ?, gender = ?, email = ?, phone = ?, 
      cycle = ?, specialty = ?, assignedClassId = ?, status = ?,
      birthDate = ?, address = ?, idNumber = ?, qualification = ?, hireDate = ?, maritalStatus = ?, emergencyContact = ?
      WHERE id = ?`, [
      firstName, lastName, gender || null, email || null, phone || null,
      cycle || 'PRIMAIRE', cycle === 'SECONDAIRE' ? specialty : null,
      cycle === 'PRIMAIRE' ? assignedClassId : null, status || 'ACTIVE',
      birthDate || null, address || null, idNumber || null, qualification || null, hireDate || null, maritalStatus || null, emergencyContact || null,
      req.params.id
    ]);
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Teacher WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;