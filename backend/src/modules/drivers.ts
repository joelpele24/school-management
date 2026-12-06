import { Router } from 'express';
import { all, run } from '../db';
import { authenticate } from '../auth';
import crypto from 'crypto';

const r = Router();
r.use(authenticate);

r.get('/', async (_req, res) => {
  try { res.json(await all('SELECT * FROM Driver ORDER BY lastName ASC')); }
  catch (e: any) { res.status(500).json({ error: e.message }); }
});

r.post('/', async (req, res) => {
  try {
    const { firstName, lastName, phone, email, licenseNumber, vehiclePlate, vehicleType, route, status } = req.body;
    if (!firstName || !lastName) return res.status(400).json({ error: 'Nom et prénom obligatoires' });
    const id = crypto.randomUUID();
    await run(`INSERT INTO Driver (id, firstName, lastName, phone, email, licenseNumber, vehiclePlate, vehicleType, route, status, schoolId) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
      id, firstName, lastName, phone || null, email || null, licenseNumber || null, vehiclePlate || null, vehicleType || null, route || null, status || 'ACTIVE', req.auth!.schoolId
    ]);
    res.status(201).json({ id });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.put('/:id', async (req, res) => {
  try {
    const { firstName, lastName, phone, email, licenseNumber, vehiclePlate, vehicleType, route, status } = req.body;
    await run(`UPDATE Driver SET firstName = ?, lastName = ?, phone = ?, email = ?, licenseNumber = ?, 
               vehiclePlate = ?, vehicleType = ?, route = ?, status = ? WHERE id = ?`, [
      firstName, lastName, phone || null, email || null, licenseNumber || null, vehiclePlate || null, vehicleType || null, route || null, status || 'ACTIVE', req.params.id
    ]);
    res.json({ ok: true });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

r.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM Driver WHERE id = ?', [req.params.id]); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default r;