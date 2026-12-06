import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';
import { useState, useEffect } from 'react';
import { Language } from './i18n';
import { api } from './api';

export function Layout() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const nav = useNavigate();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [alertCount, setAlertCount] = useState(0);

  // Charger le nombre d'alertes toutes les 60 secondes
  useEffect(() => {
    const loadAlerts = () => {
      api.get('/promises/alerts/all')
        .then(r => setAlertCount(r.data.total))
        .catch(() => {});
    };
    loadAlerts();
    const interval = setInterval(loadAlerts, 60000);
    return () => clearInterval(interval);
  }, []);

  const translateRole = (role: string) => {
    const map: Record<string, any> = {
      SUPER_ADMIN: 'roleSuperAdmin', DIRECTOR: 'roleDirector',
      ECONOMIST: 'roleEconomist', TEACHER: 'roleTeacher',
      PARENT: 'roleParent', SECRETARY: 'roleSecretary'
    };
    return t((map[role] || role) as any);
  };

  const MENU = [
    { titleKey: 'economy', icon: '👥', sub: [
      { nameKey: 'registration', path: '/economie/inscription' },
      { nameKey: 'school_fee', path: '/payments' },
      { nameKey: 'view_payments', path: '/economie/consulter' },
      { nameKey: 'reductions', path: '/economie/reductions' },
      { nameKey: 'banks', path: '/economie/banques' }
    ]},
    { titleKey: 'notes', icon: 'A+', sub: [
      { nameKey: 'grades_entry', path: '/grades' },
      { nameKey: 'subjects', path: '/subjects' },
      { nameKey: 'sequences', path: '/notes/sequences' },
      { nameKey: 'evaluations', path: '/notes/evaluations' },
      { nameKey: 'report_cards', path: '/notes/bulletins' },
      { nameKey: 'best_students', path: '/notes/meilleurs' }
    ]},
    { titleKey: 'persons', icon: '👨‍👩‍👧', sub: [
      { nameKey: 'students', path: '/students' },
      { nameKey: 'tutors', path: '/persons/tuteurs' },
      { nameKey: 'teachers', path: '/persons/enseignants' },
      { nameKey: 'supervisors', path: '/persons/surveillants' },
      { nameKey: 'drivers', path: '/persons/chauffeurs' }
    ]},
    { titleKey: 'documents', icon: '📁', sub: [
      { nameKey: 'badges', path: '/documents/badges' },
      { nameKey: 'school_cert', path: '/documents/certificat' },
      { nameKey: 'honor_roll', path: '/documents/tableau-honneur' },
      { nameKey: 'work_cert', path: '/documents/certificat-travail' }
    ]},
    { titleKey: 'states', icon: '📊', sub: [
      { nameKey: 'student_list', path: '/etats/liste-eleves' },
      { nameKey: 'dropouts', path: '/etats/demissionnaires' },
      { nameKey: 'solvent', path: '/etats/solvables' },
      { nameKey: 'quitus', path: '/etats/quitus' }
    ]},
    { titleKey: 'discipline', icon: '📅', sub: [
      { nameKey: 'absences', path: '/discipline/absences' },
      { nameKey: 'sanctions', path: '/discipline/sanctions' },
      { nameKey: 'timetable', path: '/discipline/emploi-temps' }
    ]},
    { titleKey: 'accounting', icon: '💵', sub: [
      { nameKey: 'expenses', path: '/comptabilite/depenses' },
      { nameKey: 'employees', path: '/comptabilite/employes' },
      { nameKey: 'payslips', path: '/comptabilite/bulletins-paie' },
      { nameKey: 'balance', path: '/comptabilite/bilan' }
    ]},
    { titleKey: 'stocks', icon: '📦', sub: [
      { nameKey: 'products', path: '/stocks/produits' },
      { nameKey: 'movements', path: '/stocks/mouvements' }
    ]},
    { titleKey: 'administration', icon: '⚙️', sub: [
      { nameKey: 'school', path: '/admin/ecole' },
      { nameKey: 'school_year', path: '/admin/annee-scolaire' },
      { nameKey: 'sections', path: '/admin/sections' },
      { nameKey: 'cycles', path: '/admin/cycles' },
      { nameKey: 'levels', path: '/admin/niveaux' },
      { nameKey: 'classes', path: '/classes' },
      { nameKey: 'classrooms', path: '/admin/salles' }
    ]},
    { titleKey: 'security', icon: '🛡️', sub: [
      { nameKey: 'roles', path: '/securite/roles' },
      { nameKey: 'users', path: '/securite/utilisateurs' },
      { nameKey: 'deletion_log', path: '/securite/journal' }
    ]}
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* SIDEBAR */}
      <aside className="w-64 bg-teal-800 text-white flex flex-col h-screen overflow-y-auto">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-teal-700 sticky top-0 bg-teal-800 z-10">
          <div className="w-8 h-8 rounded bg-teal-500 grid place-items-center font-black text-white">S</div>
          <div>
            <p className="font-extrabold text-[15px] tracking-wide">{t('appName')}</p>
            <p className="text-[10px] text-teal-200 tracking-wider">{t('appSubtitle')}</p>
          </div>
        </div>

        <nav className="flex-1 py-2">
          <NavLink to="/dashboard" className={({ isActive }) => `flex items-center gap-3 px-5 py-3 text-sm transition ${isActive ? 'bg-teal-900 border-l-4 border-teal-400 font-bold' : 'hover:bg-teal-700 border-l-4 border-transparent'}`}>
            <span>🏠</span> {t('dashboard')}
          </NavLink>

          {MENU.map((menu) => (
            <div key={menu.titleKey}>
              <button onClick={() => setOpenMenu(openMenu === menu.titleKey ? null : menu.titleKey)}
                className="w-full flex items-center justify-between px-5 py-3 text-sm hover:bg-teal-700 transition">
                <div className="flex items-center gap-3">
                  <span className="w-5 text-center">{menu.icon}</span> {t(menu.titleKey as any)}
                </div>
                <span className="text-[10px]">{openMenu === menu.titleKey ? '▲' : '▼'}</span>
              </button>
              {openMenu === menu.titleKey && (
                <div className="bg-teal-900/50 py-1">
                  {menu.sub.map((sub) => (
                    <NavLink key={sub.path} to={sub.path}
                      className={({ isActive }) => `block px-12 py-2 text-[13px] transition ${isActive ? 'bg-teal-600 text-white font-semibold' : 'text-teal-100 hover:text-white hover:bg-teal-700'}`}>
                      {t(sub.nameKey as any)}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* LIEN TRANSPORT ET PROMESSES */}
          <div className="border-t border-teal-700 mt-2 pt-2">
            <NavLink to="/transport" className={({ isActive }) => `flex items-center gap-3 px-5 py-3 text-sm transition ${isActive ? 'bg-teal-900 border-l-4 border-teal-400 font-bold' : 'hover:bg-teal-700 border-l-4 border-transparent'}`}>
              <span>🚌</span> Transport
            </NavLink>
            <NavLink to="/promesses" className={({ isActive }) => `flex items-center gap-3 px-5 py-3 text-sm transition ${isActive ? 'bg-teal-900 border-l-4 border-teal-400 font-bold' : 'hover:bg-teal-700 border-l-4 border-transparent'}`}>
              <span>📝</span> Promesses
            </NavLink>
          </div>
        </nav>

        <div className="p-4 border-t border-teal-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-teal-600 grid place-items-center text-xs font-bold">
              {user?.firstName?.[0] || 'U'}{user?.lastName?.[0] || ''}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold truncate">{user?.firstName || t('welcomeUser')} {user?.lastName || ''}</p>
              <p className="text-[10px] text-teal-300 truncate">{translateRole(user?.role || '')}</p>
            </div>
            <button onClick={async () => { await logout(); nav('/login'); }} className="text-teal-300 hover:text-white" title={t('logout')}>
              🚪
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen">
        {/* HEADER AVEC CLOCHE ET LANGUE */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-6 gap-3 flex-none">
          
          {/* CLOCHE D'ALERTES */}
          <button 
            onClick={() => nav('/alerts')}
            className={`relative p-2.5 rounded-xl transition ${alertCount > 0 ? 'text-amber-600 bg-amber-50 animate-pulse' : 'text-slate-600 hover:bg-slate-100'}`}
            title="Centre d'alertes"
          >
            <span className={`text-xl inline-block ${alertCount > 0 ? 'animate-bounce' : ''}`}>🔔</span>
            {alertCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold min-w-[20px] h-5 rounded-full grid place-items-center px-1 ring-2 ring-white animate-pulse">
                {alertCount}
              </span>
            )}
          </button>

          {/* LANGUE */}
          <span className="text-sm font-semibold text-slate-500">{t('language')} :</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Language)}
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-semibold text-teal-950 outline-none focus:border-teal-500 cursor-pointer">
            <option value="fr">🇫🇷 {t('french')}</option>
            <option value="en">🇬🇧 {t('english')}</option>
          </select>
        </header>

        <main className="flex-1 overflow-auto bg-gray-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;