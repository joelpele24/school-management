import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api';
import { Link } from 'react-router-dom';

export function Teachers() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const initialForm = { 
    firstName: '', lastName: '', gender: 'M', email: '', phone: '', cycle: 'PRIMAIRE', specialty: '', assignedClassId: '', status: 'ACTIVE',
    birthDate: '', address: '', idNumber: '', qualification: '', hireDate: '', maritalStatus: '', emergencyContact: ''
  };
  
  const [form, setForm] = useState(initialForm);

  const load = async () => {
    try {
      const [resT, resC] = await Promise.all([api.get('/teachers'), api.get('/classes')]);
      setTeachers(resT.data);
      setClasses(resC.data);
    } catch (err) { console.error(err); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditingId(null); setForm(initialForm); setShowModal(true); };
  const openEdit = (t: any) => {
    setEditingId(t.id);
    setForm({
      firstName: t.firstName, lastName: t.lastName, gender: t.gender || 'M',
      email: t.email || '', phone: t.phone || '', 
      cycle: t.cycle || 'PRIMAIRE', specialty: t.specialty || '', assignedClassId: t.assignedClassId || '', status: t.status || 'ACTIVE',
      birthDate: t.birthDate ? t.birthDate.substring(0, 10) : '', 
      address: t.address || '', idNumber: t.idNumber || '', qualification: t.qualification || '', 
      hireDate: t.hireDate ? t.hireDate.substring(0, 10) : '', maritalStatus: t.maritalStatus || '', emergencyContact: t.emergencyContact || ''
    });
    setShowModal(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/teachers/${editingId}`, form);
      else await api.post('/teachers', form);
      setShowModal(false);
      load();
    } catch (err: any) { alert(err.response?.data?.error || 'Erreur'); }
  };

  const remove = async (id: string) => {
    if (!confirm('Supprimer cet enseignant ?')) return;
    try { await api.delete(`/teachers/${id}`); load(); } catch (err) { alert('Erreur'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">Enseignants</h1>
          <p className="text-sm text-slate-500">{teachers.length} enseignant(s)</p>
        </div>
        <button onClick={openCreate} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg">+ Ajouter un enseignant</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Nom & Prénom</th>
              <th className="px-4 py-3 text-left">Cycle</th>
              <th className="px-4 py-3 text-left">Affectation</th>
              <th className="px-4 py-3 text-left">Contact</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map(t => (
              <tr key={t.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 font-semibold text-teal-950">{t.lastName} {t.firstName}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${t.cycle === 'PRIMAIRE' ? 'badge-teal' : 'badge-violet'}`}>{t.cycle}</span>
                </td>
                <td className="px-4 py-3 text-slate-600 text-xs">
                  {t.cycle === 'PRIMAIRE' ? `Titulaire: ${t.className || 'Non assigné'}` : `Matière: ${t.specialty || '—'}`}
                </td>
                <td className="px-4 py-3 text-slate-600 text-xs">{t.phone || '—'}</td>
                <td className="px-4 py-3 text-right space-x-2">
  <Link to={`/persons/enseignants/${t.id}`} className="text-teal-600 hover:text-teal-800 text-xs font-bold hover:underline">👁️ Voir</Link>
  <button onClick={() => openEdit(t)} className="text-amber-600 text-sm">✏️</button>
  <button onClick={() => remove(t.id)} className="text-rose-600 text-sm">🗑️</button>
</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b flex justify-between items-center">
              <h2 className="text-lg font-extrabold text-teal-950">{editingId ? 'Modifier' : 'Nouvel'} Enseignant</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 text-xl">✕</button>
            </div>
            
            <form onSubmit={submit} className="p-5 overflow-y-auto space-y-5">
              
              {/* SECTION 1 : TYPE D'ENSEIGNANT */}
              <div className="bg-teal-50 p-3 rounded-lg border border-teal-100">
                <h3 className="text-sm font-bold text-teal-800 uppercase mb-2">🎓 Type d'enseignement</h3>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="PRIMAIRE" checked={form.cycle === 'PRIMAIRE'} onChange={() => setForm({ ...form, cycle: 'PRIMAIRE' })} className="accent-teal-600" />
                    <span className="text-sm font-semibold">Primaire (Maître de classe)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="SECONDAIRE" checked={form.cycle === 'SECONDAIRE'} onChange={() => setForm({ ...form, cycle: 'SECONDAIRE' })} className="accent-teal-600" />
                    <span className="text-sm font-semibold">Secondaire (Professeur de matière)</span>
                  </label>
                </div>
              </div>

              {/* SECTION 2 : IDENTITÉ */}
              <div>
                <h3 className="text-sm font-bold text-teal-800 uppercase mb-2 border-b pb-1">👤 Identité</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div><label className="block text-xs font-bold mb-1">Nom *</label><input required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Prénom *</label><input required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Sexe</label><select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="M">Masculin</option><option value="F">Féminin</option></select></div>
                  <div><label className="block text-xs font-bold mb-1">Date naissance</label><input type="date" value={form.birthDate} onChange={e => setForm({ ...form, birthDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div className="col-span-2"><label className="block text-xs font-bold mb-1">Numéro CNI</label><input value={form.idNumber} onChange={e => setForm({ ...form, idNumber: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div className="col-span-2"><label className="block text-xs font-bold mb-1">Statut matrimonial</label><select value={form.maritalStatus} onChange={e => setForm({ ...form, maritalStatus: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="">-- Choisir --</option><option value="Célibataire">Célibataire</option><option value="Marié(e)">Marié(e)</option><option value="Divorcé(e)">Divorcé(e)</option><option value="Veuf(ve)">Veuf(ve)</option></select></div>
                  <div className="col-span-2 md:col-span-4"><label className="block text-xs font-bold mb-1">Lieu de résidence</label><input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Quartier, Ville" /></div>
                </div>
              </div>

              {/* SECTION 3 : AFFECTATION (Dynamique selon cycle) */}
              <div>
                <h3 className="text-sm font-bold text-teal-800 uppercase mb-2 border-b pb-1">🎯 Affectation</h3>
                {form.cycle === 'PRIMAIRE' ? (
                  <div>
                    <label className="block text-xs font-bold mb-1 text-teal-700">Classe dont il/elle est titulaire</label>
                    <select value={form.assignedClassId} onChange={e => setForm({ ...form, assignedClassId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                      <option value="">-- Aucune classe assignée --</option>
                      {classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.section?.name})</option>)}
                    </select>
                    <p className="text-xs text-slate-500 mt-1">Le maître suivra cette classe toute l'année.</p>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold mb-1 text-violet-700">Matière / Spécialité principale</label>
                    <input value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Ex: Mathématiques, Anglais, Physique..." />
                    <p className="text-xs text-slate-500 mt-1">Ce professeur interviendra dans plusieurs classes.</p>
                  </div>
                )}
              </div>

              {/* SECTION 4 : CONTACT & PROFIL PRO */}
              <div>
                <h3 className="text-sm font-bold text-teal-800 uppercase mb-2 border-b pb-1">📞 Contact & Profil</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><label className="block text-xs font-bold mb-1">Téléphone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div className="col-span-1 md:col-span-2"><label className="block text-xs font-bold mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Diplôme</label><select value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="">-- Choisir --</option><option value="Baccalauréat">Baccalauréat</option><option value="Licence">Licence</option><option value="Master">Master</option><option value="Doctorat">Doctorat</option><option value="CAP">CAP</option></select></div>
                  <div className="col-span-2"><label className="block text-xs font-bold mb-1">Date d'embauche</label><input type="date" value={form.hireDate} onChange={e => setForm({ ...form, hireDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div className="col-span-2 md:col-span-3"><label className="block text-xs font-bold mb-1 text-rose-600">Contact d'urgence (Nom + Téléphone)</label><input value={form.emergencyContact} onChange={e => setForm({ ...form, emergencyContact: e.target.value })} className="w-full border border-rose-200 bg-rose-50 rounded-lg px-3 py-2 text-sm" placeholder="Ex: Marie Dupont - 06 12 34 56 78" /></div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-bold">{editingId ? 'Enregistrer les modifications' : 'Enregistrer l\'enseignant'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}