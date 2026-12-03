import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Cycles() {
  const { t } = useLanguage();
  const [cycles, setCycles] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', sectionId: '' });

  const load = async () => {
    try {
      const [r1, r2] = await Promise.all([api.get('/cycles'), api.get('/sections')]);
      setCycles(r1.data); setSections(r2.data);
    } catch (err) { console.error(err); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', sectionId: sections[0]?.id || '' }); setShowModal(true); };
  const openEdit = (c: any) => { setEditing(c); setForm({ name: c.name, sectionId: c.sectionId || '' }); setShowModal(true); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/cycles/${editing.id}`, form);
      else await api.post('/cycles', form);
      setShowModal(false); load();
    } catch (err: any) { alert(err.response?.data?.error || 'Error'); }
  };

  const remove = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    try { await api.delete(`/cycles/${id}`); load(); }
    catch { alert('Cannot delete'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('cyclesTitle')}</h1>
          <p className="text-sm text-slate-500">{cycles.length} {t('cyclesCount')}</p>
        </div>
        <button onClick={openCreate} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">+ {t('newCycle')}</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">{t('name')}</th>
              <th className="px-4 py-3 text-left">{t('section')}</th>
              <th className="px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {cycles.map((c, i) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 text-slate-500 text-xs">{i + 1}</td>
                <td className="px-4 py-3 font-semibold text-teal-950">{c.name}</td>
                <td className="px-4 py-3 text-slate-600">{c.section?.name || '—'}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(c)} className="text-teal-600">✏️</button>
                  <button onClick={() => remove(c.id)} className="text-rose-600">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">{editing ? t('editCycle') : t('newCycle')}</h2>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">{t('cycleName')} *</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="PRIMAIRE" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('section')}</label>
                <select value={form.sectionId} onChange={e => setForm({ ...form, sectionId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="">-- {t('section')} --</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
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