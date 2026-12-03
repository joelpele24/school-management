# School Management — Gestion Scolaire

Application de gestion d'école bilingue (FR/EN) — Cameroun.

## Stack technique
- **Frontend** : React + Vite + TypeScript + Tailwind
- **Backend** : Node.js + Express + TypeScript
- **Base de données** : MySQL (via XAMPP)

## Installation

### 1. Base de données (XAMPP)
1. Ouvrir XAMPP et démarrer **Apache** et **MySQL**.
2. Ouvrir `http://localhost/phpmyadmin`.
3. Créer une base de données `school_management` (utf8mb4_unicode_ci).
4. Cliquer sur la base → onglet **Importer** → sélectionner `backend/database/schema.sql` → Exécuter.

### 2. Backend
\`\`\`bash
cd backend
cp .env.example .env   # Configurer DB_USER=root, DB_PASSWORD= (vide pour XAMPP)
npm install
npm run seed           # Crée l'école + admin + 18 classes
npm run dev            # → http://localhost:4000
\`\`\`

### 3. Frontend
\`\`\`bash
cd frontend
npm install
npm run dev            # → http://localhost:5173
\`\`\`

## Connexion
- **Email** : `admin@school.com`
- **Mot de passe** : `password123`