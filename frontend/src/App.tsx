import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { LanguageProvider } from './LanguageContext';
import { ProtectedRoute } from './ProtectedRoute';
import { Layout } from './Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Students } from './pages/Students';
import { StudentProfile } from './pages/StudentProfile';
import { Classes } from './pages/Classes';
import { Subjects } from './pages/Subjects';
import { Payments } from './pages/Payments';
import { Grades } from './pages/Grades';
import { Sections } from './pages/Sections';
import { Cycles } from './pages/Cycles';
import { Levels } from './pages/Levels';
import { FinancialReports } from './pages/FinancialReports';
import { BulletinsList } from './pages/BulletinsList';
import { BulletinPrint } from './pages/BulletinPrint';
import { SchoolSettings } from './pages/SchoolSettings';
import { Documents } from './pages/Documents';
import { CertificatePrint } from './pages/CertificatePrint';
import { Teachers } from './pages/Teachers';
import { Drivers } from './pages/Drivers';
import { Transports } from './pages/Transports';
import { Promises } from './pages/Promises';
import { Alerts } from './pages/Alerts';
import { Placeholder } from './pages/Placeholder';
import { AuditLogs } from './pages/AuditLogs';
import { TeacherDetail } from './pages/TeacherDetail';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* ÉLÈVES — accessible depuis Personnes > Élèves ET Économie > Inscription */}
              <Route path="students" element={<Students />} />
              <Route path="students/:id" element={<StudentProfile />} />
              <Route path="economie/inscription" element={<Students />} />
              
              {/* STRUCTURE PÉDAGOGIQUE */}
              <Route path="classes" element={<Classes />} />
              <Route path="subjects" element={<Subjects />} />
              <Route path="admin/sections" element={<Sections />} />
              <Route path="admin/cycles" element={<Cycles />} />
              <Route path="admin/niveaux" element={<Levels />} />
              <Route path="admin/ecole" element={<SchoolSettings />} />
              
              {/* FINANCES */}
              <Route path="payments" element={<Payments />} />
              <Route path="etats/solvables" element={<FinancialReports />} />
              <Route path="etats/insolvables" element={<FinancialReports />} />
              
              {/* NOTES ET BULLETINS */}
              <Route path="grades" element={<Grades />} />
              <Route path="notes/bulletins" element={<BulletinsList />} />
              <Route path="notes/bulletins/:studentId" element={<BulletinPrint />} />
              
              {/* DOCUMENTS OFFICIELS */}
              <Route path="documents/certificat" element={<Documents />} />
              <Route path="documents/tableau-honneur" element={<Documents />} />
              <Route path="documents/print/:studentId" element={<CertificatePrint />} />
              
              {/* PERSONNEL */}
              <Route path="persons/enseignants" element={<Teachers />} />
              <Route path="persons/chauffeurs" element={<Drivers />} />
              
              {/* TRANSPORT & PROMESSES & ALERTES */}
              <Route path="transport" element={<Transports />} />
              <Route path="promesses" element={<Promises />} />
              <Route path="alerts" element={<Alerts />} />

              <Route path="persons/enseignants" element={<Teachers />} />
<Route path="persons/enseignants/:id" element={<TeacherDetail />} />
              
              {/* PLACEHOLDER POUR LE RESTE */}
              <Route path=":section/:page" element={<Placeholder />} />

              <Route path="securite/journal" element={<AuditLogs />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;