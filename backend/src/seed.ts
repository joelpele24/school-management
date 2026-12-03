import { db, run } from './db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const PWD = bcrypt.hashSync('password123', 10);
const uid = () => crypto.randomUUID();

async function main() {
  console.log('🌱 Nettoyage…');
  await run('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of ['Log','Grade','PaymentDetail','Payment','ClassSubject','Student','Class','Level','Cycle','Section','Subject','RefreshToken','User','School']) {
    await run(`DELETE FROM ${t}`);
  }
  await run('SET FOREIGN_KEY_CHECKS = 1');

  console.log('🏫 École…');
  const schoolId = uid();
  await run('INSERT INTO School (id, name, address) VALUES (?, ?, ?)', [schoolId, 'Mon École Primaire', 'Cameroun']);

  console.log('👤 Admin…');
  await run(`INSERT INTO User (id, email, passwordHash, firstName, lastName, role, schoolId) 
             VALUES (?, ?, ?, ?, ?, 'SUPER_ADMIN', ?)`, 
    [uid(), 'admin@school.com', PWD, 'Admin', 'Principal', schoolId]);

  console.log('📚 Sections…');
  const secFr = uid(), secEn = uid();
  await run('INSERT INTO Section (id, name, language) VALUES (?, ?, ?)', [secFr, 'FRANCOPHONE', 'FRANÇAIS']);
  await run('INSERT INTO Section (id, name, language) VALUES (?, ?, ?)', [secEn, 'ANGLOPHONE', 'ENGLISH']);

  console.log('🔄 Cycles…');
  const cycMatFr = uid(), cycPrimFr = uid(), cycMatEn = uid(), cycPrimEn = uid();
  await run('INSERT INTO Cycle (id, name, sectionId) VALUES (?, ?, ?)', [cycMatFr, 'MATERNELLE FR', secFr]);
  await run('INSERT INTO Cycle (id, name, sectionId) VALUES (?, ?, ?)', [cycPrimFr, 'PRIMAIRE FR', secFr]);
  await run('INSERT INTO Cycle (id, name, sectionId) VALUES (?, ?, ?)', [cycMatEn, 'NURSERY EN', secEn]);
  await run('INSERT INTO Cycle (id, name, sectionId) VALUES (?, ?, ?)', [cycPrimEn, 'PRIMARY EN', secEn]);

  console.log('📏 Niveaux + Classes…');
  const levels = [
    { name: 'Petite Section', cycleId: cycMatFr, priority: 0, sec: secFr },
    { name: 'Moyenne Section', cycleId: cycMatFr, priority: 1, sec: secFr },
    { name: 'Grande Section', cycleId: cycMatFr, priority: 2, sec: secFr },
    { name: 'Pre-Nursery', cycleId: cycMatEn, priority: 3, sec: secEn },
    { name: 'Nursery 1', cycleId: cycMatEn, priority: 4, sec: secEn },
    { name: 'Nursery 2', cycleId: cycMatEn, priority: 5, sec: secEn },
    { name: 'SIL', cycleId: cycPrimFr, priority: 6, sec: secFr },
    { name: 'CP', cycleId: cycPrimFr, priority: 7, sec: secFr },
    { name: 'CE1', cycleId: cycPrimFr, priority: 8, sec: secFr },
    { name: 'CE2', cycleId: cycPrimFr, priority: 9, sec: secFr },
    { name: 'CM1', cycleId: cycPrimFr, priority: 10, sec: secFr },
    { name: 'CM2', cycleId: cycPrimFr, priority: 11, sec: secFr },
    { name: 'Class 1', cycleId: cycPrimEn, priority: 12, sec: secEn },
    { name: 'Class 2', cycleId: cycPrimEn, priority: 13, sec: secEn },
    { name: 'Class 3', cycleId: cycPrimEn, priority: 14, sec: secEn },
    { name: 'Class 4', cycleId: cycPrimEn, priority: 15, sec: secEn },
    { name: 'Class 5', cycleId: cycPrimEn, priority: 16, sec: secEn },
    { name: 'Class 6', cycleId: cycPrimEn, priority: 17, sec: secEn }
  ];
  for (const lvl of levels) {
    const lvlId = uid();
    await run('INSERT INTO Level (id, name, priority, cycleId) VALUES (?, ?, ?, ?)', [lvlId, lvl.name, lvl.priority, lvl.cycleId]);
    await run('INSERT INTO Class (id, name, level, capacity, schoolId, sectionId) VALUES (?, ?, ?, ?, ?, ?)', [
      uid(), `${lvl.name} A`, lvl.name, 40, schoolId, lvl.sec
    ]);
  }

  console.log('📚 Matières…');
  for (const name of ['Mathématiques', 'Français', 'Anglais', 'Sciences', 'Histoire-Géo', 'EPS']) {
    await run('INSERT INTO Subject (id, name) VALUES (?, ?)', [uid(), name]);
  }

  console.log('\n✅ Seed terminé !');
  console.log('🔑 admin@school.com / password123');
  await db.end();
}

main().catch(e => { console.error(e); process.exit(1); });