import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  // 1. Si on est en train de vérifier le token, on affiche un écran d'attente
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 text-teal-700 font-bold">
        Chargement de votre session...
      </div>
    );
  }

  // 2. Si on n'a pas d'utilisateur, on redirige vers le login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Si tout est bon, on affiche la page
  return <>{children}</>;
}