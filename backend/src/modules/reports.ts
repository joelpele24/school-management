import { Router } from 'express';
import { all, one, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

// --- RAPPORT FINANCIER (Solvables / Insolvables) ---
r.get('/financial', async (_req, res) => {
  try {
    const items = await all(`
      SELECT 
        s.id, s.matricule, s.firstName, s.lastName, c.name AS className,
        s.totalTuition, s.discount,
        COALESCE(SUM(p.amount), 0) AS totalPaid
      FROM Student s
      LEFT JOIN Class c ON c.id = s.classId
      LEFT JOIN Payment p ON p.studentId = s.id AND p.status = 'PAID'
      GROUP BY s.id
      ORDER BY s.lastName ASC
    `);

    const result = items.map((s: any) => {
      const net = Number(s.totalTuition) - Number(s.discount);
      const paid = Number(s.totalPaid);
      const remaining = Math.max(0, net - paid);
      return { ...s, net, totalPaid: paid, remaining, isSolvent: remaining === 0 };
    });

    res.json(result);
  } catch (e: any) {
    console.error('ERREUR REPORT FINANCIAL:', e);
    res.status(500).json({ error: e.message });
  }
});

// --- BULLETIN SCOLAIRE ---
r.get('/bulletin/:studentId', async (req, res) => {
  try {
    const { term } = req.query;
    if (!term) return res.status(400).json({ error: 'Séquence requise' });

    const student: any = await one(`
      SELECT s.*, c.name AS className FROM Student s
      LEFT JOIN Class c ON c.id = s.classId WHERE s.id = ?
    `, [req.params.studentId]);
    if (!student) return res.status(404).json({ error: 'Élève introuvable' });

    const school: any = await one('SELECT * FROM School LIMIT 1');
    const subjects = await all('SELECT * FROM Subject ORDER BY name ASC');
    const grades = await all('SELECT subjectId, score FROM Grade WHERE studentId = ? AND term = ?', [req.params.studentId, term]);

    const gradeMap: Record<string, number> = {};
    grades.forEach((g: any) => { gradeMap[g.subjectId] = Number(g.score); });

    let totalCoef = 0, weightedSum = 0;
    subjects.forEach(sub => {
      const sc = gradeMap[sub.id];
      if (sc !== undefined && sc !== null) {
        totalCoef += Number(sub.coefficient || 1);
        weightedSum += sc * Number(sub.coefficient || 1);
      }
    });
    const studentAvg = totalCoef > 0 ? weightedSum / totalCoef : null;

    // Calcul du rang
    const classmates = await all('SELECT id FROM Student WHERE classId = ?', [student.classId]);
    const classAverages: { id: string; avg: number }[] = [];
    for (const cm of classmates) {
      const cmGrades = await all('SELECT subjectId, score FROM Grade WHERE studentId = ? AND term = ?', [cm.id, term]);
      if (cmGrades.length === 0) continue;
      let cTotal = 0, cSum = 0;
      cmGrades.forEach((g: any) => {
        const sub = subjects.find((s: any) => s.id === g.subjectId);
        const coef = Number(sub?.coefficient || 1);
        cTotal += coef;
        cSum += Number(g.score) * coef;
      });
      if (cTotal > 0) classAverages.push({ id: cm.id, avg: cSum / cTotal });
    }
    classAverages.sort((a, b) => b.avg - a.avg);

    const entry = classAverages.find(a => a.id === student.id);
    const rank = entry ? classAverages.indexOf(entry) + 1 : null;
    const classAvg = classAverages.length > 0 ? classAverages.reduce((s, c) => s + c.avg, 0) / classAverages.length : null;

    res.json({
      school, student, term,
      subjects: subjects.map((s: any) => ({
        id: s.id, name: s.name, coefficient: Number(s.coefficient || 1),
        score: gradeMap[s.id] ?? null
      })).filter((s: any) => s.score !== null),
      average: studentAvg,
      rank,
      totalStudents: classAverages.length,
      classAverage: classAvg
    });
  } catch (e: any) {
    console.error('ERREUR BULLETIN:', e);
    res.status(500).json({ error: e.message });
  }
});

export default r;