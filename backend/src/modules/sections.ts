import { Router } from 'express';
import { prisma } from '../prisma';
import { authenticate } from '../auth';

const r = Router();
r.use(authenticate);

// 1. Lire toutes les sections
r.get('/', async (_req, res) => {
  try {
    const items = await prisma.section.findMany({
      include: { classes: true },
      orderBy: { name: 'asc' }
    });
    res.json(items);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 2. Créer une section
r.post('/', async (req, res) => {
  try {
    const { name, language } = req.body;
    
    // Vérification manuelle simple
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: "Le nom est obligatoire." });
    }

    const s = await prisma.section.create({ 
      data: { 
        name: name.trim(), 
        language: language 
      } 
    });
    res.status(201).json(s);
  } catch (e: any) { 
    res.status(400).json({ error: e.message }); 
  }
});

// 3. Modifier une section
r.put('/:id', async (req, res) => {
  try {
    const { name, language } = req.body;
    const s = await prisma.section.update({
      where: { id: req.params.id },
      data: { name, language }
    });
    res.json(s);
  } catch (e: any) { 
    res.status(400).json({ error: e.message }); 
  }
});

// 4. Supprimer une section
r.delete('/:id', async (req, res) => {
  try {
    await prisma.section.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (e: any) { 
    res.status(400).json({ error: e.message }); 
  }
});

export default r;