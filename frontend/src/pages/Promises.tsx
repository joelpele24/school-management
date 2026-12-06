import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';

export function Promises() {
  const [promises, setPromises] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ studentId: '', amount: 0, dueDate: '', reason: '' });

  const load = async () => {
    try {
      const [resP, resS] = await Promise.all([api.get('/promises'), api.get('/students?limit=500')]);
      setPromises(resP.data);
      setStudents(resS.data.items);
    } catch (err) { console.error(err); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/promises', form);
      setShowModal(false); setForm({ studentId: '', amount: 0, dueDate: '', reason: '' }); load();
    } catch (err: any) { alert(err.response?.data?.error || 'Erreur'); }
  };

  const markRespected = async (id: string) => {
    try { await api.put(`/promises/${id}/respect`); load(); } catch { alert('Erreur'); }
  };

  const remove = async (id: string) => {
    if (!confirm('Supprimer cette promesse ?')) return;
    try { await api.delete(`/promises/${id}`); load(); } catch { alert('Erreur'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">📝 Promesses de paiement</h1>
          <p className="text-sm text-slate-500">{promises.length} promesse(s) suivie(s)</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">+ Nouvelle promesse</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Élève</th>
              <th className="px-4 py-3 text-left">Montant promis</th>
              <th className="px-4 py-3 text-left">Date limite</th>
              <th className="px-4 py-3 text-left">Motif</th>
              <th className="px-4 py-3 text-left">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {promises.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">Aucune promesse enregistrée.</td></tr>
            ) : promises.map(p => {
              const statusColors: any = {
                'PENDING': 'badge-amber',
                'RESPECTED': 'badge-green',
                'BROKEN': 'badge-red'
              };
              const statusLabels: any = {
                'PENDING': '⏳ En attente',
                'RESPECTED': '✅ Respectée',
                'BROKEN': '❌ Non tenue'
              };
              return (
                <tr key={p.id} className={`border-t border-slate-100 ${p.status === 'BROKEN' ? 'bg-rose-50/40' : 'hover:bg-teal-50/40'}`}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-teal-950">{p.student.lastName} {p.student.firstName}</p>
                    <p className="text-xs text-slate-500 font-mono">{p.student.matricule}</p>
                  </td>
                  <td className="px-4 py-3 font-bold text-teal-950">{Number(p.amount).toLocaleString()} FCFA</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{new Date(p.dueDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{p.reason || '—'}</td>
                  <td className="px-4 py-3"><span className={`badge ${statusColors[p.status]}`}>{statusLabels[p.status]}</span></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {p.status === 'PENDING' && (
                      <button onClick={() => markRespected(p.id)} className="text-emerald-600 text-xs font-bold hover:underline">✓ Marquer payée</button>
                    )}
                    <button onClick={() => remove(p.id)} className="text-rose-600 text-sm">🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">Nouvelle promesse de paiement</h2>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Élève *</label>
                <select required value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Choisir --</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.lastName} {s.firstName} ({s.matricule})</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-bold mb-1">Montant promis (FCFA) *</label><input type="number" required value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-bold mb-1">Date limite de paiement *</label><input type="date" required value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-bold mb-1">Motif / Raison</label><input value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Ex: Salaire fin du mois" /></div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-bold">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}