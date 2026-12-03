import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Levels() {
  const { t } = useLanguage();
  const [levels, setLevels] = useState<any[]>([]);
  const [cycles, setCycles] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', priority: 0, cycleId: '' });

  const load = async () => {
    try {
      const [r1, r2] = await Promise.all([api.get('/levels'), api.get('/cycles')]);
      setLevels(r1.data); setCycles(r2.data);
    } catch (err) { console.error(err); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', priority: levels.length, cycleId: cycles[0]?.id || '' }); setShowModal(true); };
  const openEdit = (l: any) => { setEditing(l); setForm({ name: l.name, priority: l.priority, cycleId: l.cycleId || '' }); setShowModal(true); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/levels/${editing.id}`, form);
      else await api.post('/levels', form);
      setShowModal(false); load();
    } catch (err: any) { alert(err.response?.data?.error || 'Error'); }
  };

  const remove = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    try { await api.delete(`/levels/${id}`); load(); }
    catch { alert('Cannot delete'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('levelsTitle')}</h1>
          <p className="text-sm text-slate-500">{levels.length} {t('levelsCount')}</p>
        </div>
        <button onClick={openCreate} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">+ {t('newLevel')}</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">{t('name')}</th>
              <th className="px-4 py-3 text-left">{t('cycle')}</th>
              <th className="px-4 py-3 text-left">{t('priority')}</th>
              <th className="px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {levels.map((l, i) => (
              <tr key={l.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 text-slate-500 text-xs">{i + 1}</td>
                <td className="px-4 py-3 font-semibold text-teal-950">{l.name}</td>
                <td className="px-4 py-3 text-slate-600">{l.cycle?.name || '—'}</td>
                <td className="px-4 py-3 text-slate-600 font-mono">{l.priority}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(l)} className="text-teal-600">✏️</button>
                  <button onClick={() => remove(l.id)} className="text-rose-600">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">{editing ? t('editLevel') : t('newLevel')}</h2>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">{t('levelName')} *</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="CP" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('cycle')}</label>
                <select value={form.cycleId} onChange={e => setForm({ ...form, cycleId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="">-- {t('cycle')} --</option>
                  {cycles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('priorityHint')}</label>
                <input type="number" value={form.priority} onChange={e => setForm({ ...form, priority: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" />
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