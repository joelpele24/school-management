import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Students() {
  const { t } = useLanguage();
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  
  const [form, setForm] = useState({ 
    firstName: '', lastName: '', gender: 'M', birthDate: '', classId: '' 
  });

  const load = async () => {
    try {
      const [resStudents, resClasses] = await Promise.all([
        api.get('/students'),
        api.get('/classes')
      ]);
      setStudents(resStudents.data.items);
      setClasses(resClasses.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/students', form);
      setShowModal(false);
      setForm({ firstName: '', lastName: '', gender: 'M', birthDate: '', classId: '' });
      load();
    } catch (err: any) { alert(err.response?.data?.error || 'Erreur'); }
  };

  const remove = async (id: string) => {
    if (!confirm('Confirmer la suppression ?')) return;
    try { await api.delete(`/students/${id}`); load(); } 
    catch (err: any) { alert('Erreur'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('students_title')}</h1>
          <p className="text-sm text-slate-500">{students.length} {t('students_title').toLowerCase()}</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg flex items-center gap-2">
          <span>+</span> {t('register_student')}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">{t('last_name')} & {t('first_name')}</th>
              <th className="px-4 py-3 text-left">{t('matricule')}</th>
              <th className="px-4 py-3 text-left">{t('class')}</th>
              <th className="px-4 py-3 text-left">{t('gender')}</th>
              <th className="px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-400">{t('no_students')}</td></tr>
            ) : (
              students.map((s: any) => (
                <tr key={s.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                  <td className="px-4 py-3 font-semibold text-teal-950">{s.lastName} {s.firstName}</td>
                  <td className="px-4 py-3 font-mono text-slate-500 text-xs">{s.matricule}</td>
                  <td className="px-4 py-3 text-slate-600">{s.class?.name || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{s.gender === 'F' ? t('female') : t('male')}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => remove(s.id)} className="text-rose-600">🗑️</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">{t('register_student')}</h2>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">{t('last_name')} *</label>
                  <input required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('first_name')} *</label>
                  <input required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">{t('gender')}</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                    <option value="M">{t('male')}</option>
                    <option value="F">{t('female')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('birth_date')}</label>
                  <input type="date" value={form.birthDate} onChange={e => setForm({ ...form, birthDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">{t('class')} *</label>
                <select required value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Choisir --</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.section?.name})</option>)}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">{t('cancel')}</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}