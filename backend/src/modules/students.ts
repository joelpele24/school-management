import { Router } from 'express';
import { prisma } from '../prisma';
import { authenticate } from '../auth';

const r = Router();
r.use(authenticate);

async function nextMatricule() {
  const count = await prisma.student.count();
  return `GSB${String(count + 1).padStart(5, '0')}`;
}

// 1. Lister les élèves
r.get('/', async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 100;
    const q = req.query.q as string || '';
    
    const where: any = {};
    if (q) where.OR = [{ firstName: { contains: q } }, { lastName: { contains: q } }, { matricule: { contains: q } }];
    
    const [items, total] = await Promise.all([
      prisma.student.findMany({ 
        where, 
        skip: (page - 1) * limit, 
        take: limit, 
        orderBy: { lastName: 'asc' }, 
        include: { class: true } 
      }),
      prisma.student.count({ where })
    ]);
    res.json({ items, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Créer un élève
r.post('/', async (req, res) => {
  try {
    const { firstName, lastName, gender, birthDate, address, classId } = req.body;
    
    if (!firstName || !lastName) {
      return res.status(400).json({ error: "Le nom et le prénom sont obligatoires." });
    }

    const schoolId = req.auth!.schoolId;
    if (!schoolId) return res.status(400).json({ error: 'Aucune école associée' });
    
    const s = await prisma.student.create({ data: {
      matricule: await nextMatricule(),
      firstName, lastName,
      gender: gender || 'M', 
      birthDate: birthDate ? new Date(birthDate) : null,
      address: address || null, 
      classId: classId || null, 
      schoolId
    }});
    res.status(201).json(s);
  } catch (e: any) { 
    console.error("ERREUR CREATION ELEVE:", e);
    res.status(400).json({ error: e.message }); 
  }
});

// 3. Supprimer
r.delete('/:id', async (req, res) => {
  try {
    await prisma.student.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch { 
    res.status(404).json({ error: 'Introuvable' }); 
  }
});

export default r;