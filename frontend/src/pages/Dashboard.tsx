import { useEffect, useState } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Dashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({ students: 0, classes: 0, payments: 0, grades: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/students?limit=1'),
      api.get('/classes'),
      api.get('/payments'),
      api.get('/grades')
    ]).then(([s, c, p, g]) => setStats({
      students: s.data.total || 0,
      classes: c.data.length || 0,
      payments: p.data.length || 0,
      grades: g.data.length || 0
    })).catch(() => {});
  }, []);

  const cards = [
    { label: t('totalStudents'), value: stats.students, color: 'text-teal-700' },
    { label: t('totalClasses'), value: stats.classes, color: 'text-violet-600' },
    { label: t('totalPayments'), value: stats.payments, color: 'text-amber-600' },
    { label: t('totalGrades'), value: stats.grades, color: 'text-emerald-600' }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-extrabold text-teal-950">{t('dashboardTitle')}</h1>
      <p className="text-sm text-slate-500 mb-6">{t('dashboardSubtitle')}</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">{c.label}</p>
            <p className={`text-3xl font-black mt-1.5 ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}