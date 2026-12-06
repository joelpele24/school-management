import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';

export function Transports() {
  const [transports, setTransports] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showRenewModal, setShowRenewModal] = useState<any>(null);
  
  const initialForm = { studentId: '', driverId: '', monthlyFee: 10000, startDate: new Date().toISOString().split('T')[0], endDate: '', notes: '' };
  const [form, setForm] = useState(initialForm);
  const [renewForm, setRenewForm] = useState({ endDate: '', monthlyFee: 0 });

  const load = async () => {
    try {
      const [resT, resS, resD] = await Promise.all([
        api.get('/transports'), api.get('/students?limit=500'), api.get('/drivers')
      ]);
      setTransports(resT.data);
      setStudents(resS.data.items);
      setDrivers(resD.data);
    } catch (err) { console.error(err); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/transports', form);
      setShowModal(false); setForm(initialForm); load();
    } catch (err: any) { alert(err.response?.data?.error || 'Erreur'); }
  };

  const renew = async () => {
    try {
      await api.put(`/transports/${showRenewModal.id}/renew`, renewForm);
      setShowRenewModal(null); load();
    } catch (err: any) { alert('Erreur'); }
  };

  const remove = async (id: string) => {
    if (!confirm('Supprimer cet abonnement transport ?')) return;
    try { await api.delete(`/transports/${id}`); load(); } catch { alert('Erreur'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
  <div>
    <h1 className="text-2xl font-extrabold text-teal-950">🚌 Abonnements Transport</h1>
    <p className="text-sm text-slate-500">{transports.length} abonnement(s)</p>
  </div>
  <div className="flex gap-2">
    <button onClick={async () => {
      if (!confirm('Synchroniser tous les élèves qui ont payé le transport mais sans abonnement ?')) return;
      try {
        const r = await api.post('/transports/sync');
        alert(`✅ ${r.data.message}`);
        load();
      } catch (err: any) {
        alert(err.response?.data?.error || 'Erreur');
      }
    }} className="bg-white border border-slate-300 text-slate-700 font-bold px-4 py-2 rounded-lg text-sm hover:bg-slate-50">
      🔄 Synchroniser
    </button>
    <button onClick={() => { setForm(initialForm); setShowModal(true); }} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">
      + Nouvel abonnement
    </button>
  </div>
</div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Élève</th>
              <th className="px-4 py-3 text-left">Chauffeur</th>
              <th className="px-4 py-3 text-left">Tarif mensuel</th>
              <th className="px-4 py-3 text-left">Période</th>
              <th className="px-4 py-3 text-left">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transports.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">Aucun abonnement.</td></tr>
            ) : transports.map(t => {
              const daysLeft = Math.ceil((new Date(t.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              const isExpired = daysLeft < 0;
              const isExpiringSoon = daysLeft >= 0 && daysLeft <= 7;
              
              return (
                <tr key={t.id} className={`border-t border-slate-100 ${isExpired ? 'bg-rose-50/40' : isExpiringSoon ? 'bg-amber-50/40' : 'hover:bg-teal-50/40'}`}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-teal-950">{t.student.lastName} {t.student.firstName}</p>
                    <p className="text-xs text-slate-500 font-mono">{t.student.matricule} · {t.student.className}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">
                    {t.driver ? `${t.driver.lastName} ${t.driver.firstName}` : <span className="text-slate-400 italic">École</span>}
                  </td>
                  <td className="px-4 py-3 font-bold text-teal-950">{Number(t.monthlyFee).toLocaleString()} FCFA</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">
                    {new Date(t.startDate).toLocaleDateString()} → {new Date(t.endDate).toLocaleDateString()}
                    <div className={`text-xs font-bold mt-1 ${isExpired ? 'text-rose-600' : isExpiringSoon ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {isExpired ? `⚠️ Expiré depuis ${Math.abs(daysLeft)}j` : isExpiringSoon ? `⏰ Expire dans ${daysLeft}j` : `✓ ${daysLeft}j restants`}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${isExpired ? 'badge-red' : t.status === 'ACTIVE' ? 'badge-green' : 'badge-slate'}`}>
                      {isExpired ? 'EXPIRÉ' : t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => { setShowRenewModal(t); setRenewForm({ endDate: '', monthlyFee: t.monthlyFee }); }} className="text-teal-600 text-xs font-bold hover:underline">Renouveler</button>
                    <button onClick={() => remove(t.id)} className="text-rose-600 text-sm">🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL NOUVEL ABONNEMENT */}
      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">Nouvel abonnement transport</h2>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Élève *</label>
                <select required value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Choisir --</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.lastName} {s.firstName} ({s.matricule})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Chauffeur (optionnel — laisser vide si transport payé à l'école)</label>
                <select value={form.driverId} onChange={e => setForm({ ...form, driverId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="">-- École directement --</option>
                  {drivers.map(d => <option key={d.id} value={d.id}>{d.lastName} {d.firstName} ({d.vehiclePlate})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold mb-1">Tarif mensuel (FCFA)</label><input type="number" value={form.monthlyFee} onChange={e => setForm({ ...form, monthlyFee: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div><label className="block text-xs font-bold mb-1">Date de début</label><input type="date" required value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div className="col-span-2"><label className="block text-xs font-bold mb-1">Date de fin</label><input type="date" required value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              </div>
              <div><label className="block text-xs font-bold mb-1">Notes</label><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-bold">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RENOUVELLEMENT */}
      {showRenewModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-1">Renouveler le transport</h2>
            <p className="text-sm text-slate-500 mb-4">{showRenewModal.student.lastName} {showRenewModal.student.firstName}</p>
            <div className="space-y-3">
              <div><label className="block text-xs font-bold mb-1">Nouvelle date de fin</label><input type="date" value={renewForm.endDate} onChange={e => setRenewForm({ ...renewForm, endDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-bold mb-1">Tarif mensuel</label><input type="number" value={renewForm.monthlyFee} onChange={e => setRenewForm({ ...renewForm, monthlyFee: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div className="flex justify-end gap-2 pt-3">
                <button onClick={() => setShowRenewModal(null)} className="px-4 py-2 border rounded-lg text-sm">Annuler</button>
                <button onClick={renew} className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-bold">Renouveler</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}