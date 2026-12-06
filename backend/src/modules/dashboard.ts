import { Router } from 'express';
import { all } from '../db';
import { authenticate } from '../auth';

const r = Router();
r.use(authenticate);

r.get('/evolution', async (_req, res) => {
  try {
    // On génère les 14 derniers jours (aujourd'hui inclus)
    const days: { date: string; label: string; short: string }[] = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().split('T')[0]; // YYYY-MM-DD
      days.push({
        date: iso,
        label: d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
        short: d.toLocaleDateString('fr-FR', { day: '2-digit' })
      });
    }

    const startDate = days[0].date;

    // 1) Inscriptions par jour : on compte les Student créés chaque jour
    const inscriptionsRaw: any[] = await all(`
      SELECT DATE(createdAt) AS day, COUNT(*) AS count
      FROM Student
      WHERE DATE(createdAt) >= ?
      GROUP BY DATE(createdAt)
    `, [startDate]);

    const inscriptionsMap: Record<string, number> = {};
    inscriptionsRaw.forEach((r: any) => {
      const key = r.day instanceof Date ? r.day.toISOString().split('T')[0] : String(r.day).split('T')[0];
      inscriptionsMap[key] = Number(r.count);
    });

    // 2) Appréciations par jour : on compte les Grade (notes) saisies chaque jour
    const appreciationsRaw: any[] = await all(`
      SELECT DATE(createdAt) AS day, COUNT(*) AS count
      FROM Grade
      WHERE DATE(createdAt) >= ?
      GROUP BY DATE(createdAt)
    `, [startDate]);

    const appreciationsMap: Record<string, number> = {};
    appreciationsRaw.forEach((r: any) => {
      const key = r.day instanceof Date ? r.day.toISOString().split('T')[0] : String(r.day).split('T')[0];
      appreciationsMap[key] = Number(r.count);
    });

    // 3) Démissions par jour : on compte les Student archivés chaque jour
    const demissionsRaw: any[] = await all(`
      SELECT DATE(archivedAt) AS day, COUNT(*) AS count
      FROM Student
      WHERE archivedAt IS NOT NULL AND DATE(archivedAt) >= ?
      GROUP BY DATE(archivedAt)
    `, [startDate]);

    const demissionsMap: Record<string, number> = {};
    demissionsRaw.forEach((r: any) => {
      const key = r.day instanceof Date ? r.day.toISOString().split('T')[0] : String(r.day).split('T')[0];
      demissionsMap[key] = Number(r.count);
    });

    // Fusion
    const evolution = days.map(d => ({
      date: d.date,
      label: d.label,
      short: d.short,
      inscriptions: inscriptionsMap[d.date] || 0,
      appreciations: appreciationsMap[d.date] || 0,
      demissions: demissionsMap[d.date] || 0,
    }));

    res.json(evolution);
  } catch (e: any) {
    console.error('ERREUR EVOLUTION:', e);
    res.status(500).json({ error: e.message });
  }
});

export default r;