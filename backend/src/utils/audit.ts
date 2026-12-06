import { run } from '../db';
import crypto from 'crypto';

export async function logAction(opts: {
  userId: string | undefined;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  metadata?: any;
}) {
  try {
    await run(
      `INSERT INTO Log (id, userId, action, entity, entityId, details, metadata) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        opts.userId || null,
        opts.action,
        opts.entity,
        opts.entityId,
        opts.details,
        opts.metadata ? JSON.stringify(opts.metadata) : null
      ]
    );
  } catch (e) {
    console.error('Erreur log audit:', e);
  }
}