import { Router } from 'express';
import { all, one } from '../db';
import { authenticate } from '../auth';

const r = Router();
r.use(authenticate);

r.get('/', async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 200;
    const action = (req.query.action as string) || '';
    const entity = (req.query.entity as string) || '';
    const search = (req.query.search as string) || '';

    let sql = `
      SELECT 
        l.id, l.action, l.entity, l.entityId, l.details, l.metadata, l.createdAt,
        u.firstName AS userFirstName, u.lastName AS userLastName, 
        u.email AS userEmail, u.role AS userRole
      FROM Log l
      LEFT JOIN User u ON u.id = l.userId
      WHERE (l.action LIKE 'DELETE%' OR l.action LIKE 'UPDATE%')
    `;
    const params: any[] = [];

    if (action) { sql += ' AND l.action = ?'; params.push(action); }
    if (entity) { sql += ' AND l.entity = ?'; params.push(entity); }
    if (search) {
      const like = `%${search}%`;
      sql += ' AND (u.firstName LIKE ? OR u.lastName LIKE ? OR u.email LIKE ? OR l.details LIKE ?)';
      params.push(like, like, like, like);
    }

    sql += ' ORDER BY l.createdAt DESC LIMIT ?';
    params.push(limit);

    const items = await all(sql, params);
    res.json(items.map((l: any) => ({
      id: l.id,
      action: l.action,
      entity: l.entity,
      entityId: l.entityId,
      details: l.details,
      metadata: l.metadata,
      createdAt: l.createdAt,
      user: l.userFirstName ? {
        firstName: l.userFirstName,
        lastName: l.userLastName,
        email: l.userEmail,
        role: l.userRole
      } : null
    })));
  } catch (e: any) {
    console.error('Erreur auditLogs:', e);
    res.status(500).json({ error: e.message });
  }
});

r.get('/stats', async (_req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const stats = await one(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN action LIKE 'DELETE%' THEN 1 ELSE 0 END) AS deletions,
        SUM(CASE WHEN action LIKE 'UPDATE%' THEN 1 ELSE 0 END) AS updates,
        SUM(CASE WHEN DATE(createdAt) = ? AND action LIKE 'DELETE%' THEN 1 ELSE 0 END) AS deletionsToday,
        SUM(CASE WHEN DATE(createdAt) = ? AND action LIKE 'UPDATE%' THEN 1 ELSE 0 END) AS updatesToday
      FROM Log
      WHERE action LIKE 'DELETE%' OR action LIKE 'UPDATE%'
    `, [today, today]);
    res.json(stats);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default r;