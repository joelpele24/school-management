import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function BulletinsList() {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('SEQUENCE 1');
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/classes').then(res => {
      setClasses(res.data);
      if (res.data.length > 0) setSelectedClass(res.data[0].id);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    setLoading(true);
    api.get(`/students?limit=200`)
      .then(res => {
        const filtered = res.data.items.filter((s: any) => s.classId === selectedClass);
        setStudents(filtered);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedClass, selectedTerm]);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-teal-950">{t('bulletinsTitle')}</h1>
        <p className="text-sm text-slate-500">{t('bulletinsSubtitle')}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-600">{t('selectClass')}</label>
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-600">{t('selectTerm')}</label>
          <select value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
            <option value="SEQUENCE 1">Séquence 1</option>
            <option value="SEQUENCE 2">Séquence 2</option>
            <option value="SEQUENCE 3">Séquence 3</option>
            <option value="SEQUENCE 4">Séquence 4</option>
            <option value="SEQUENCE 5">Séquence 5</option>
            <option value="SEQUENCE 6">Séquence 6</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">{t('studentName')}</th>
              <th className="px-4 py-3 text-left">{t('matricule')}</th>
              <th className="px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={3} className="p-8 text-center text-slate-400">{t('loading')}</td></tr>}
            {!loading && students.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-slate-400">{t('noStudents')}</td></tr>}
            {!loading && students.map(s => (
              <tr key={s.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 font-semibold text-teal-950">{s.lastName} {s.firstName}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{s.matricule}</td>
                <td className="px-4 py-3 text-right">
                  <Link 
                    to={`/notes/bulletins/${s.id}?term=${selectedTerm}`}
                    className="text-teal-600 hover:text-teal-800 font-semibold text-xs hover:underline"
                  >
                    📄 {t('viewBulletin')}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}