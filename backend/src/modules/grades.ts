import { Router } from 'express';
import { all, one, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

// 1. Récupérer la grille complète d'une classe (toutes les matières)
r.get('/class-grid', async (req, res) => {
  try {
    const { classId, term } = req.query;
    if (!classId || !term) return res.status(400).json({ error: 'Classe et séquence requises.' });

    // Élèves
    const students = await all(
      'SELECT id, firstName, lastName, matricule FROM Student WHERE classId = ? ORDER BY lastName ASC', 
      [classId]
    );

    // Toutes les matières
    const subjects = await all('SELECT id, name, coefficient FROM Subject ORDER BY name ASC');

    // Toutes les notes existantes pour cette classe et cette séquence
    const grades = await all(
      'SELECT id, studentId, subjectId, score FROM Grade WHERE classId = ? AND term = ?', 
      [classId, term]
    );

    // Organiser les notes par élève
    const gradeMap: Record<string, Record<string, number>> = {};
    grades.forEach((g: any) => {
      if (!gradeMap[g.studentId]) gradeMap[g.studentId] = {};
      gradeMap[g.studentId][g.subjectId] = g.score;
    });

    // Construire la grille
    const grid = students.map((s: any) => ({
      ...s,
      grades: gradeMap[s.id] || {}
    }));

    res.json({ students: grid, subjects });
  } catch (e: any) {
    console.error('ERREUR CLASS-GRID:', e);
    res.status(500).json({ error: e.message });
  }
});

// 2. Sauvegarder UNE SEULE note (appelé à chaque frappe)
r.post('/single', async (req, res) => {
  try {
    const { studentId, subjectId, classId, term, score } = req.body;

    // Si la note est vide, on supprime
    if (score === '' || score === null || score === undefined) {
      await run('DELETE FROM Grade WHERE studentId = ? AND subjectId = ? AND classId = ? AND term = ?', [
        studentId, subjectId, classId, term
      ]);
      return res.json({ ok: true, deleted: true });
    }

    // Vérifier si la note existe déjà
    const existing: any = await one(
      'SELECT id FROM Grade WHERE studentId = ? AND subjectId = ? AND classId = ? AND term = ?', 
      [studentId, subjectId, classId, term]
    );
    
    if (existing) {
      await run('UPDATE Grade SET score = ? WHERE id = ?', [Number(score), existing.id]);
    } else {
      await run(
        'INSERT INTO Grade (id, studentId, subjectId, classId, score, maxScore, term) VALUES (?, ?, ?, ?, ?, 20, ?)', 
        [crypto.randomUUID(), studentId, subjectId, classId, Number(score), term]
      );
    }
    res.json({ ok: true });
  } catch (e: any) {
    console.error('ERREUR SINGLE GRADE:', e);
    res.status(400).json({ error: e.message });
  }
});

export default r;