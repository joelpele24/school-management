import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Subjects() {
  const { t } = useLanguage();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', coefficient: 1 });

  const load = () => api.get('/subjects').then(r => setSubjects(r.data)).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/subjects', { name: form.name, coefficient: Number(form.coefficient) });
      setShowModal(false); setForm({ name: '', coefficient: 1 }); load();
    } catch (err: any) { alert(err.response?.data?.error || 'Error'); }
  };

  const remove = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    try { await api.delete(`/subjects/${id}`); load(); } catch { alert('Error'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('subjectsTitle')}</h1>
          <p className="text-sm text-slate-500">{subjects.length}</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">+ {t('add')}</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">{t('name')}</th>
              <th className="px-4 py-3 text-left">{t('coefficient')}</th>
              <th className="px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map(s => (
              <tr key={s.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 font-semibold text-teal-950">{s.name}</td>
                <td className="px-4 py-3 text-slate-600">{s.coefficient}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(s.id)} className="text-rose-600">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">{t('new')} {t('subjectsTitle')}</h2>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">{t('name')} *</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Mathématiques" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('coefficient')}</label>
                <input type="number" value={form.coefficient} onChange={e => setForm({ ...form, coefficient: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" />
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