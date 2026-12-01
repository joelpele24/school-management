# School Management System

Full-stack school management application for managing students, classes, subjects, payments, and grades.

## Tech Stack

### Backend
- Node.js + Express + TypeScript
- Prisma ORM (PostgreSQL)
- JWT Authentication
- Zod validation

### Frontend
- React 18 + TypeScript + Vite
- Tailwind CSS
- React Router
- Axios

## Features

- Authentication (Admin / Teacher roles)
- Students CRUD
- Classes management
- Subjects management
- Payments tracking
- Grades management
- Dashboard with statistics

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Backend runs on http://localhost:4000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173

## Default Credentials

After seeding:

- **Admin**: admin@school.com / password123
- **Teacher**: teacher@school.com / password123

## Project Structure

```
school-management/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── server.ts
│       ├── env.ts
│       ├── prisma.ts
│       ├── auth.ts
│       ├── validate.ts
│       └── modules/
│           ├── auth.ts
│           ├── students.ts
│           ├── classes.ts
│           ├── subjects.ts
│           ├── payments.ts
│           └── grades.ts
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.tsx
        │   ├── Dashboard.tsx
        │   ├── Students.tsx
        │   ├── Classes.tsx
        │   ├── Subjects.tsx
        │   ├── Payments.tsx
        │   └── Grades.tsx
        ├── App.tsx
        ├── AuthContext.tsx
        └── ...
```
