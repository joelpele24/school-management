import express from 'express';
import cors from 'cors';
import { env } from './env';
import authRoutes from './modules/auth';
import studentRoutes from './modules/students';
import classRoutes from './modules/classes';
import subjectRoutes from './modules/subjects';
import paymentRoutes from './modules/payments';
import gradeRoutes from './modules/grades';
import sectionRoutes from './modules/sections';
import cycleRoutes from './modules/cycles';
import levelRoutes from './modules/levels';
import reportRoutes from './modules/reports';
import schoolRoutes from './modules/school';
import documentRoutes from './modules/documents';
import teacherRoutes from './modules/teachers';
import driverRoutes from './modules/drivers';
import transportRoutes from './modules/transports';
import promiseRoutes from './modules/promises';
import dashboardRoutes from './modules/dashboard';
import auditLogRoutes from './modules/auditLogs';

const app = express();
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/cycles', cycleRoutes);
app.use('/api/levels', levelRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/school', schoolRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/transports', transportRoutes);
app.use('/api/promises', promiseRoutes);
app.use('/api/audit-logs', auditLogRoutes);

app.listen(env.port, () => {
  console.log(`🚀 Server running on http://localhost:${env.port}`);
  console.log(`🗄️  MySQL: ${env.dbName} sur ${env.dbHost}`);
});