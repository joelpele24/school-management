import { useEffect, useState } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Grades() {
  const { t } = useLanguage();
  const [grades, setGrades] = useState<any[]>([]);

  useEffect(() => {
    api.get('/grades').then(res => setGrades(res.data)).catch(console.error);
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-extrabold text-teal-950 mb-6">{t('gradesTitle')}</h1>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">{t('students')}</th>
              <th className="px-4 py-3 text-left">{t('subjects')}</th>
              <th className="px-4 py-3 text-left">{t('class')}</th>
              <th className="px-4 py-3 text-right">{t('gradesTitle')}</th>
            </tr>
          </thead>
          <tbody>
            {grades.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-slate-400">{t('noData')}</td></tr>
            ) : grades.map(g => (
              <tr key={g.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 font-semibold text-teal-950">{g.student?.lastName} {g.student?.firstName}</td>
                <td className="px-4 py-3 text-slate-600">{g.subject?.name}</td>
                <td className="px-4 py-3 text-slate-600">{g.class?.name || '—'}</td>
                <td className="px-4 py-3 text-right font-bold text-teal-800">{g.score}/{g.maxScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}