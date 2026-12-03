import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { LanguageProvider } from './LanguageContext';
import { ProtectedRoute } from './ProtectedRoute';
import { Layout } from './Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Students } from './pages/Students';
import { Classes } from './pages/Classes';
import { Subjects } from './pages/Subjects';
import { Payments } from './pages/Payments';
import { Grades } from './pages/Grades';
import { Sections } from './pages/Sections';
import { Cycles } from './pages/cycles';
import { Levels } from './pages/Levels';
import { Placeholder } from './pages/Placeholder';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="students" element={<Students />} />
              <Route path="classes" element={<Classes />} />
              <Route path="subjects" element={<Subjects />} />
              <Route path="payments" element={<Payments />} />
              <Route path="grades" element={<Grades />} />
              
              <Route path="admin/sections" element={<Sections />} />
              <Route path="admin/cycles" element={<Cycles />} />
              <Route path="admin/niveaux" element={<Levels />} />
              
              <Route path=":section/:page" element={<Placeholder />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}