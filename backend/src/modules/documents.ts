import { Router } from 'express';
import { all, one } from '../db';
import { authenticate } from '../auth';

const r = Router();
r.use(authenticate);

r.get('/certificate/:studentId', async (req, res) => {
  try {
    const { type } = req.query; // 'certificat' ou 'honneur'
    const student: any = await one(`
      SELECT s.*, c.name AS className FROM Student s
      LEFT JOIN Class c ON c.id = s.classId WHERE s.id = ?
    `, [req.params.studentId]);
    if (!student) return res.status(404).json({ error: 'Élève introuvable' });

    const school: any = await one('SELECT * FROM School LIMIT 1');

    // Pour le tableau d'honneur, on calcule la moyenne générale
    let average = null;
    let rank = null;
    let totalStudents = 0;

    if (type === 'honneur') {
      const subjects = await all('SELECT * FROM Subject');
      const subjectsMap: Record<string, number> = {};
      subjects.forEach((s: any) => { subjectsMap[s.id] = Number(s.coefficient || 1); });

      // Récupérer toutes les moyennes de la classe (toutes séquences confondues)
      const classmates = await all('SELECT id FROM Student WHERE classId = ?', [student.classId]);
      const classAverages: { id: string; avg: number }[] = [];

      for (const cm of classmates) {
        const cmGrades = await all('SELECT subjectId, score FROM Grade WHERE studentId = ?', [cm.id]);
        if (cmGrades.length === 0) continue;
        let cTotal = 0, cSum = 0;
        cmGrades.forEach((g: any) => {
          const coef = subjectsMap[g.subjectId] || 1;
          cTotal += coef;
          cSum += Number(g.score) * coef;
        });
        if (cTotal > 0) classAverages.push({ id: cm.id, avg: cSum / cTotal });
      }
      classAverages.sort((a, b) => b.avg - a.avg);
      const entry = classAverages.find(a => a.id === student.id);
      if (entry) {
        average = entry.avg;
        rank = classAverages.indexOf(entry) + 1;
      }
      totalStudents = classAverages.length;
    }

    res.json({
      school, student, type,
      average, rank, totalStudents,
      date: new Date().toISOString()
    });
  } catch (e: any) {
    console.error('ERREUR CERTIFICATE:', e);
    res.status(500).json({ error: e.message });
  }
});

export default r;