import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

type Section = { id: string; name: string; language?: string };

export function Sections() {
  const { t } = useLanguage();
  const [sections, setSections] = useState<Section[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Section | null>(null);
  const [form, setForm] = useState({ name: '', language: 'FRANÇAIS' });

  const load = () => api.get('/sections').then(r => setSections(r.data)).catch(console.error);
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', language: 'FRANÇAIS' }); setShowModal(true); };
  const openEdit = (s: Section) => { setEditing(s); setForm({ name: s.name, language: s.language || 'FRANÇAIS' }); setShowModal(true); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/sections/${editing.id}`, form);
      else await api.post('/sections', form);
      setShowModal(false); load();
    } catch (err: any) { alert(err.response?.data?.error || 'Error'); }
  };

  const remove = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    try { await api.delete(`/sections/${id}`); load(); }
    catch (err: any) { alert('Error'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('sectionsTitle')}</h1>
          <p className="text-sm text-slate-500">{sections.length} {t('sectionsCount')}</p>
        </div>
        <button onClick={openCreate} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">+ {t('newSection')}</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">{t('name')}</th>
              <th className="px-4 py-3 text-left">{t('language')}</th>
              <th className="px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {sections.map((s, i) => (
              <tr key={s.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 text-slate-500 text-xs">{i + 1}</td>
                <td className="px-4 py-3 font-semibold text-teal-950">{s.name}</td>
                <td className="px-4 py-3 text-slate-600">{s.language || '—'}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(s)} className="text-teal-600">✏️</button>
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
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">{editing ? t('editSection') : t('newSection')}</h2>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">{t('sectionName')} *</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="FRANCOPHONE" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('language')}</label>
                <select value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="FRANÇAIS">FRANÇAIS</option>
                  <option value="ENGLISH">ENGLISH</option>
                  <option value="BILINGUE">BILINGUE</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">{t('cancel')}</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm">{editing ? t('save') : t('createSection')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}