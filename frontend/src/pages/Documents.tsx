import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Documents() {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedType, setSelectedType] = useState('certificat');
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
    api.get('/students?limit=200')
      .then(res => setStudents(res.data.items.filter((s: any) => s.classId === selectedClass)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedClass]);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-teal-950">{t('documentsTitle')}</h1>
        <p className="text-sm text-slate-500">{t('documentsSubtitle')}</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-600">{t('selectClass')}</label>
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-600">{t('certificateType')}</label>
          <select value={selectedType} onChange={e => setSelectedType(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
            <option value="certificat">📜 {t('schoolCertificate')}</option>
            <option value="honneur">🏆 {t('honorRoll')}</option>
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
                    to={`/documents/print/${s.id}?type=${selectedType}`}
                    className="text-teal-600 hover:text-teal-800 font-semibold text-xs hover:underline"
                  >
                    📄 {t('viewDocument')}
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