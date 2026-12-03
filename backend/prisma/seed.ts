import { PrismaClient, UserRole, StudentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
const PWD = bcrypt.hashSync('password123', 10);

async function main() {
  console.log('🌱 Nettoyage complet…');
  await prisma.grade.deleteMany();
  await prisma.paymentDetail.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.classSubject.deleteMany();
  await prisma.student.deleteMany();
  await prisma.class.deleteMany();
  await prisma.level.deleteMany();
  await prisma.cycle.deleteMany();
  await prisma.section.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.school.deleteMany();

  console.log('🏫 Création de TON école unique…');
  const school = await prisma.school.create({ 
    data: { name: 'Mon École Primaire et Maternelle', address: 'Cameroun' } 
  });

  console.log('👤 Création de l\'admin…');
  await prisma.user.create({
    data: { email: 'admin@school.com', passwordHash: PWD, firstName: 'Admin', lastName: 'Principal', role: UserRole.SUPER_ADMIN, schoolId: school.id }
  });

  console.log('📚 Création des sections…');
  const secFr = await prisma.section.create({ data: { name: 'FRANCOPHONE', language: 'FRANÇAIS' } });
  const secEn = await prisma.section.create({ data: { name: 'ANGLOPHONE', language: 'ENGLISH' } });

  console.log('🔄 Création des cycles…');
  const cycMatFr = await prisma.cycle.create({ data: { name: 'MATERNELLE FR', sectionId: secFr.id } });
  const cycPrimFr = await prisma.cycle.create({ data: { name: 'PRIMAIRE FR', sectionId: secFr.id } });
  const cycMatEn = await prisma.cycle.create({ data: { name: 'NURSERY EN', sectionId: secEn.id } });
  const cycPrimEn = await prisma.cycle.create({ data: { name: 'PRIMARY EN', sectionId: secEn.id } });

  console.log('📏 Création des niveaux…');
  const levels = [
    // Maternelle Francophone
    { name: 'Petite Section', priority: 0, cycleId: cycMatFr.id },
    { name: 'Moyenne Section', priority: 1, cycleId: cycMatFr.id },
    { name: 'Grande Section', priority: 2, cycleId: cycMatFr.id },
    
    // Maternelle Anglophone
    { name: 'Pre-Nursery', priority: 3, cycleId: cycMatEn.id },
    { name: 'Nursery 1', priority: 4, cycleId: cycMatEn.id },
    { name: 'Nursery 2', priority: 5, cycleId: cycMatEn.id },
    
    // Primaire Francophone
    { name: 'SIL', priority: 6, cycleId: cycPrimFr.id },
    { name: 'CP', priority: 7, cycleId: cycPrimFr.id },
    { name: 'CE1', priority: 8, cycleId: cycPrimFr.id },
    { name: 'CE2', priority: 9, cycleId: cycPrimFr.id },
    { name: 'CM1', priority: 10, cycleId: cycPrimFr.id },
    { name: 'CM2', priority: 11, cycleId: cycPrimFr.id },
    
    // Primaire Anglophone
    { name: 'Class 1', priority: 12, cycleId: cycPrimEn.id },
    { name: 'Class 2', priority: 13, cycleId: cycPrimEn.id },
    { name: 'Class 3', priority: 14, cycleId: cycPrimEn.id },
    { name: 'Class 4', priority: 15, cycleId: cycPrimEn.id },
    { name: 'Class 5', priority: 16, cycleId: cycPrimEn.id },
    { name: 'Class 6', priority: 17, cycleId: cycPrimEn.id }
  ];

  const createdLevels = [];
  for (const lvl of levels) {
    const created = await prisma.level.create({ data: lvl });
    createdLevels.push(created);
  }

  console.log('🏫 Création des classes…');
  for (const lvl of createdLevels) {
    const cycle = await prisma.cycle.findUnique({ where: { id: lvl.cycleId } });
    await prisma.class.create({ 
      data: { 
        name: `${lvl.name} A`, 
        level: lvl.name, 
        capacity: 40,
        schoolId: school.id,
        sectionId: cycle?.sectionId
      } 
    });
  }

  console.log('📚 Création des matières…');
  const subjects = ['Mathématiques', 'Français', 'Anglais', 'Sciences', 'Histoire-Géo', 'EPS'];
  for (const subj of subjects) {
    await prisma.subject.create({ data: { name: subj } });
  }

  console.log('✅ Seed terminé avec succès !');
  console.log('🔑 admin@school.com / password123');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());