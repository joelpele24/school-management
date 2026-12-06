import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';

export function Drivers() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const initialForm = { firstName: '', lastName: '', phone: '', email: '', licenseNumber: '', vehiclePlate: '', vehicleType: 'BUS', route: '', status: 'ACTIVE' };
  const [form, setForm] = useState(initialForm);

  const load = () => api.get('/drivers').then(r => setDrivers(r.data)).catch(console.error);
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditingId(null); setForm(initialForm); setShowModal(true); };
  const openEdit = (d: any) => {
    setEditingId(d.id);
    setForm({
      firstName: d.firstName, lastName: d.lastName, phone: d.phone || '', email: d.email || '',
      licenseNumber: d.licenseNumber || '', vehiclePlate: d.vehiclePlate || '', 
      vehicleType: d.vehicleType || 'BUS', route: d.route || '', status: d.status || 'ACTIVE'
    });
    setShowModal(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/drivers/${editingId}`, form);
      else await api.post('/drivers', form);
      setShowModal(false); load();
    } catch (err: any) { alert(err.response?.data?.error || 'Erreur'); }
  };

  const remove = async (id: string) => {
    if (!confirm('Supprimer ce chauffeur ?')) return;
    try { await api.delete(`/drivers/${id}`); load(); } catch { alert('Erreur'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">🚌 Chauffeurs</h1>
          <p className="text-sm text-slate-500">{drivers.length} chauffeur(s)</p>
        </div>
        <button onClick={openCreate} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">+ Ajouter un chauffeur</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Chauffeur</th>
              <th className="px-4 py-3 text-left">Téléphone</th>
              <th className="px-4 py-3 text-left">Véhicule</th>
              <th className="px-4 py-3 text-left">Itinéraire</th>
              <th className="px-4 py-3 text-left">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {drivers.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">Aucun chauffeur enregistré.</td></tr>
            ) : drivers.map(d => (
              <tr key={d.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 font-semibold text-teal-950">{d.lastName} {d.firstName}</td>
                <td className="px-4 py-3 text-slate-600 text-xs">{d.phone || '—'}</td>
                <td className="px-4 py-3 text-slate-600 text-xs">{d.vehicleType || '—'} · <span className="font-mono">{d.vehiclePlate || '—'}</span></td>
                <td className="px-4 py-3 text-slate-600 text-xs">{d.route || '—'}</td>
                <td className="px-4 py-3"><span className={`badge ${d.status === 'ACTIVE' ? 'badge-green' : 'badge-slate'}`}>{d.status}</span></td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(d)} className="text-amber-600 text-sm">✏️</button>
                  <button onClick={() => remove(d.id)} className="text-rose-600 text-sm">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">{editingId ? 'Modifier' : 'Nouveau'} chauffeur</h2>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold mb-1">Nom *</label><input required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div><label className="block text-xs font-bold mb-1">Prénom *</label><input required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div><label className="block text-xs font-bold mb-1">Téléphone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div><label className="block text-xs font-bold mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div><label className="block text-xs font-bold mb-1">Numéro de permis</label><input value={form.licenseNumber} onChange={e => setForm({ ...form, licenseNumber: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div><label className="block text-xs font-bold mb-1">Type de véhicule</label><select value={form.vehicleType} onChange={e => setForm({ ...form, vehicleType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option>BUS</option><option>MINIBUS</option><option>CAR</option><option>MOTO</option></select></div>
                <div><label className="block text-xs font-bold mb-1">Immatriculation</label><input value={form.vehiclePlate} onChange={e => setForm({ ...form, vehiclePlate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Ex: LT-123-AB" /></div>
                <div><label className="block text-xs font-bold mb-1">Statut</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="ACTIVE">Actif</option><option value="INACTIVE">Inactif</option></select></div>
                <div className="col-span-2"><label className="block text-xs font-bold mb-1">Itinéraire / Zone desservie</label><input value={form.route} onChange={e => setForm({ ...form, route: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Ex: Bastos → École" /></div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-bold">{editingId ? 'Enregistrer' : 'Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}