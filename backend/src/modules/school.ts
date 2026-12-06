import { Router } from 'express';
import { one, run } from '../db';
import { authenticate } from '../auth';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try {
    const school = await one('SELECT * FROM School LIMIT 1');
    res.json(school);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.put('/logo', async (req, res) => {
  try {
    const { logo } = req.body;
    const school: any = await one('SELECT id FROM School LIMIT 1');
    await run('UPDATE School SET logo = ? WHERE id = ?', [logo, school.id]);
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/certificate/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { image } = req.body;
    const school: any = await one('SELECT id FROM School LIMIT 1');
    const column = type === 'floral' ? 'certFloral' : type === 'classic' ? 'certClassic' : 'certFestive';
    await run(`UPDATE School SET ${column} = ? WHERE id = ?`, [image, school.id]);
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/certificate-layout', async (req, res) => {
  try {
    const { certTextTop, certTextLeft, certTextWidth, certTextSize, certTextColor, certAccentColor, certTitleSize } = req.body;
    const school: any = await one('SELECT id FROM School LIMIT 1');
    await run(
      `UPDATE School SET certTextTop = ?, certTextLeft = ?, certTextWidth = ?, 
       certTextSize = ?, certTextColor = ?, certAccentColor = ?, certTitleSize = ? WHERE id = ?`, 
      [certTextTop, certTextLeft, certTextWidth, certTextSize, certTextColor, certAccentColor, certTitleSize, school.id]
    );
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;