import { useEffect, useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';
import * as XLSX from 'xlsx';
import { Receipt } from '../components/Receipt';

const CITIES = ['Yaoundé', 'Douala', 'Bafoussam', 'Garoua', 'Maroua', 'Bamenda', 'Buea', 'Limbe', 'Kribi', 'Ebolowa', 'Bertoua', 'Ngaoundéré', 'Dschang', 'Foumban', 'Kumba'];
const RELIGIONS = ['Catholique', 'Protestant', 'Évangélique', 'Musulman', 'Témoin de Jéhovah', 'Animiste', 'Autre'];
const NATIONALITIES = ['Camerounaise', 'Tchadienne', 'Centrafricaine', 'Nigériane', 'Gabonaise', 'Équato-guinéenne', 'Autre'];

const DEFAULT_OPTIONAL_FEES = [
  { label: 'TENUE DE SPORT', amount: 5000, checked: false, payApart: false },
  { label: 'ACTIVITES', amount: 10000, checked: false, payApart: false },
  { label: 'CANTINE', amount: 25000, checked: false, payApart: false },
  { label: 'FOURNITURES', amount: 8000, checked: false, payApart: false },
  { label: 'TRANSPORT', amount: 15000, checked: false, payApart: false },
];

export function Students() {
  const { t } = useLanguage();
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [receiptToShow, setReceiptToShow] = useState<string | null>(null);

  // Recherche + pagination
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(false);

  // Wizard
  const initialForm = {
    firstName: '', lastName: '', gender: 'M', birthDate: '', birthPlace: '',
    nationality: 'Camerounaise', religion: '', bloodType: '', address: '',
    classId: '', enrollmentType: 'Nouveau', previousSchool: '',
    totalTuition: 95000, discount: 0,
    tutorName: '', tutorPhone: '', tutorEmail: '', emergencyContact: '', medicalInfo: '',
    withTransport: false, transportDriverId: '', transportMonthlyFee: 15000,
    transportTripType: 'ROUND_TRIP', transportDistanceZone: 'Moyen',
    transportStartDate: new Date().toISOString().split('T')[0],
    transportEndDate: '', transportNotes: '',
    initialPaymentAmount: 0, initialPaymentMethod: 'CASH', initialPaymentNotes: '',
    promiseAmount: 0, promiseDueDate: '', promiseReason: '',
  };
  const [form, setForm] = useState(initialForm);
  const [optionalFees, setOptionalFees] = useState(DEFAULT_OPTIONAL_FEES.map(f => ({ ...f })));

  // Édition
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [editForm, setEditForm] = useState<any>(initialForm);

  // Suppression avec motif
  const [deleteStudent, setDeleteStudent] = useState<any>(null);
  const [deleteReason, setDeleteReason] = useState('');

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data)).catch(console.error);
    api.get('/drivers').then(r => setDrivers(r.data)).catch(console.error);
  }, []);

  const loadStudents = () => {
    setLoading(true);
    api.get('/students', { params: { q: search, classId: filterClass, page, limit: 20 } })
      .then(r => {
        setStudents(r.data.items);
        setTotalPages(r.data.pages);
        setTotalStudents(r.data.total);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const tm = setTimeout(loadStudents, 300);
    return () => clearTimeout(tm);
  }, [search, filterClass, page]);

  // --- WIZARD ---
  const openWizard = () => {
    setStep(1);
    setForm(initialForm);
    setOptionalFees(DEFAULT_OPTIONAL_FEES.map(f => ({ ...f })));
    setShowModal(true);
  };

  const goNext = () => setStep(s => Math.min(4, s + 1));
  const goPrev = () => setStep(s => Math.max(1, s - 1));

  const getTransportTotal = () => {
    const base = Number(form.transportMonthlyFee) || 0;
    return form.transportTripType === 'ROUND_TRIP' ? base * 2 : base;
  };

  const totalFees = optionalFees
    .filter(f => f.checked && !f.payApart)
    .reduce((s, f) => s + (f.label === 'TRANSPORT' && form.withTransport ? getTransportTotal() : f.amount), 0);

  const totalFeesApart = optionalFees
    .filter(f => f.checked && f.payApart)
    .reduce((s, f) => s + (f.label === 'TRANSPORT' && form.withTransport ? getTransportTotal() : f.amount), 0);

  const netTotal = Number(form.totalTuition) - Number(form.discount);
  const totalPaid = Number(form.initialPaymentAmount) || 0;
  const restToPay = Math.max(0, netTotal + totalFees - totalPaid);

  const submitWizard = async () => {
    setSaving(true);
    try {
      const selectedFees = optionalFees.filter(f => f.checked).map(f => ({
        label: f.label,
        amount: f.label === 'TRANSPORT' && form.withTransport ? getTransportTotal() : f.amount,
        payApart: f.payApart
      }));
      const priorityFees = selectedFees.filter(f => !f.payApart);

      let finalEndDate = form.transportEndDate;
      let finalStartDate = form.transportStartDate;
      if (form.withTransport && !finalEndDate) {
        const start = finalStartDate ? new Date(finalStartDate) : new Date();
        start.setMonth(start.getMonth() + 1);
        finalEndDate = start.toISOString().split('T')[0];
      }
      if (form.withTransport && !finalStartDate) {
        finalStartDate = new Date().toISOString().split('T')[0];
      }

      const payload = {
        ...form,
        transportStartDate: finalStartDate,
        transportEndDate: finalEndDate,
        optionalFees: selectedFees,
        initialPayment: form.initialPaymentAmount > 0 ? {
          amount: form.initialPaymentAmount,
          method: form.initialPaymentMethod,
          notes: form.initialPaymentNotes,
          priorityFees: priorityFees
        } : null,
        paymentPromise: form.promiseAmount > 0 && form.promiseDueDate ? {
          amount: form.promiseAmount,
          dueDate: form.promiseDueDate,
          reason: form.promiseReason
        } : null
      };

      const res = await api.post('/students/register-complete', payload);
      setShowModal(false);
      loadStudents();
      
      if (res.data.id && form.initialPaymentAmount > 0) {
        const paymentsRes = await api.get('/payments');
        const lastPayment = paymentsRes.data.find((p: any) => p.studentId === res.data.id && p.status === 'PAID');
        if (lastPayment) setReceiptToShow(lastPayment.id);
      } else {
        alert('✅ Élève inscrit avec succès !');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setSaving(false);
    }
  };

  // --- ÉDITION ---
  const openEdit = (s: any) => {
    setEditingStudent(s);
    setEditForm({
      ...initialForm,
      firstName: s.firstName || '',
      lastName: s.lastName || '',
      gender: s.gender || 'M',
      birthDate: s.birthDate ? s.birthDate.split('T')[0] : '',
      birthPlace: s.birthPlace || '',
      nationality: s.nationality || 'Camerounaise',
      religion: s.religion || '',
      bloodType: s.bloodType || '',
      address: s.address || '',
      classId: s.classId || '',
      enrollmentType: s.enrollmentType || 'Nouveau',
      previousSchool: s.previousSchool || '',
      totalTuition: s.totalTuition || 95000,
      discount: s.discount || 0,
      tutorName: s.tutorName || '',
      tutorPhone: s.tutorPhone || '',
      tutorEmail: s.tutorEmail || '',
      emergencyContact: s.emergencyContact || '',
      medicalInfo: s.medicalInfo || ''
    });
  };

  const submitEdit = async () => {
    if (!editingStudent) return;
    setSaving(true);
    try {
      await api.put(`/students/${editingStudent.id}`, editForm);
      setEditingStudent(null);
      loadStudents();
      alert('✅ Fiche mise à jour avec succès !');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  // --- SUPPRESSION ---
  const requestDelete = (student: any) => {
    setDeleteStudent(student);
    setDeleteReason('');
  };

  const confirmDelete = async () => {
    if (!deleteStudent) return;
    if (!deleteReason.trim()) {
      alert('Veuillez indiquer le motif de suppression');
      return;
    }
    try {
      await api.delete(`/students/${deleteStudent.id}`, { data: { reason: deleteReason } });
      setDeleteStudent(null);
      setDeleteReason('');
      loadStudents();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erreur lors de la suppression');
    }
  };

  const exportToExcel = () => {
    const data = students.map(s => ({
      'Matricule': s.matricule, 'Nom': s.lastName, 'Prénom': s.firstName,
      'Classe': s.class?.name || '—', 'Sexe': s.gender,
      'Tuteur': s.tutorName || '—', 'Téléphone': s.tutorPhone || '—'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Élèves');
    XLSX.writeFile(wb, `Eleves_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="p-6">
      {/* EN-TÊTE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('studentsTitle')}</h1>
          <p className="text-sm text-slate-500">{totalStudents} {t('studentsCount')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportToExcel} className="bg-white border border-slate-300 text-slate-700 font-bold px-4 py-2 rounded-lg text-sm hover:bg-slate-50">📤 Excel</button>
          <button onClick={openWizard} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg flex items-center gap-2">
            <span>+</span> Inscrire un élève
          </button>
        </div>
      </div>

      {/* RECHERCHE */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative md:col-span-2">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input type="text" placeholder="Rechercher..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 text-sm outline-none focus:border-teal-500" />
        </div>
        <select value={filterClass} onChange={e => { setFilterClass(e.target.value); setPage(1); }}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
          <option value="">Toutes les classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* TABLEAU */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">{t('lastName')} & {t('firstName')}</th>
              <th className="px-4 py-3 text-left">{t('matricule')}</th>
              <th className="px-4 py-3 text-left">{t('class')}</th>
              <th className="px-4 py-3 text-left">Groupe Sanguin</th>
              <th className="px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="p-8 text-center text-slate-400">Chargement...</td></tr>}
            {!loading && students.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-400">Aucun élève trouvé.</td></tr>}
            {!loading && students.map((s: any) => (
              <tr key={s.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                <td className="px-4 py-3 font-semibold text-teal-950">{s.lastName} {s.firstName}</td>
                <td className="px-4 py-3">
                  <span className="inline-block font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-1 rounded-md">
                    {s.matricule}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-md">
                    🎓 {s.class?.name || '—'}
                  </span>
                </td>
                <td className="px-4 py-3"><span className="badge badge-red">{s.bloodType || 'N/A'}</span></td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link to={`/students/${s.id}`} className="text-teal-600 hover:text-teal-800 font-semibold text-xs hover:underline">Voir Dossier</Link>
                  <button onClick={() => openEdit(s)} className="text-amber-600 hover:text-amber-800 text-sm font-semibold" title="Modifier">✏️</button>
                  <button onClick={() => requestDelete(s)} className="text-rose-600 hover:text-rose-800 text-sm" title="Supprimer">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <p className="text-sm text-slate-500">Page {page} sur {totalPages}</p>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-4 py-2 border rounded-lg text-sm font-semibold disabled:opacity-50">Précédent</button>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-4 py-2 border rounded-lg text-sm font-semibold disabled:opacity-50">Suivant</button>
          </div>
        </div>
      )}

      {/* MODAL INSCRIPTION (WIZARD) */}
      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-extrabold text-teal-950">📝 Inscription complète d'un élève</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 text-xl">✕</button>
              </div>
              <div className="flex items-center gap-2">
                {[{ n: 1, label: 'Identité' }, { n: 2, label: 'Scolarité' }, { n: 3, label: 'Transport & Frais' }, { n: 4, label: 'Paiement' }].map((s, i) => (
                  <div key={s.n} className="flex items-center flex-1">
                    <div className={`flex items-center gap-2 ${step >= s.n ? 'text-teal-700' : 'text-slate-400'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= s.n ? 'bg-teal-700 text-white' : 'bg-slate-100'}`}>
                        {step > s.n ? '✓' : s.n}
                      </div>
                      <span className="text-xs font-bold hidden sm:block">{s.label}</span>
                    </div>
                    {i < 3 && <div className={`flex-1 h-1 rounded mx-2 ${step > s.n ? 'bg-teal-500' : 'bg-slate-200'}`}></div>}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <datalist id="cities-list">{CITIES.map(c => <option key={c} value={c} />)}</datalist>
              <datalist id="religions-list">{RELIGIONS.map(r => <option key={r} value={r} />)}</datalist>
              <datalist id="nationalities-list">{NATIONALITIES.map(n => <option key={n} value={n} />)}</datalist>

              {/* ÉTAPE 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2">👤 Étape 1 — Identité de l'élève</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div><label className="block text-xs font-bold mb-1">Nom *</label><input required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="block text-xs font-bold mb-1">Prénom *</label><input required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="block text-xs font-bold mb-1">Sexe</label><select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="M">Masculin</option><option value="F">Féminin</option></select></div>
                    <div><label className="block text-xs font-bold mb-1">Date de naissance</label><input type="date" value={form.birthDate} onChange={e => setForm({ ...form, birthDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="block text-xs font-bold mb-1">Lieu de naissance</label><input list="cities-list" value={form.birthPlace} onChange={e => setForm({ ...form, birthPlace: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="block text-xs font-bold mb-1">Nationalité</label><input list="nationalities-list" value={form.nationality} onChange={e => setForm({ ...form, nationality: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="block text-xs font-bold mb-1">Religion</label><input list="religions-list" value={form.religion} onChange={e => setForm({ ...form, religion: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="block text-xs font-bold mb-1">Groupe Sanguin</label><select value={form.bloodType} onChange={e => setForm({ ...form, bloodType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="">-- Choisir --</option><option value="A+">A+</option><option value="A-">A-</option><option value="B+">B+</option><option value="B-">B-</option><option value="AB+">AB+</option><option value="AB-">AB-</option><option value="O+">O+</option><option value="O-">O-</option></select></div>
                    <div className="col-span-2 md:col-span-4"><label className="block text-xs font-bold mb-1">Adresse</label><input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Quartier, Ville" /></div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 2 */}
              {step === 2 && (
                <div className="space-y-5">
                  <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2">🏫 Étape 2 — Scolarité & Tuteur</h3>
                  <div>
                    <p className="text-xs font-bold text-teal-700 mb-2">Scolarité</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <div><label className="block text-xs font-bold mb-1">Classe *</label><select required value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="">-- Choisir --</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.section?.name})</option>)}</select></div>
                      <div><label className="block text-xs font-bold mb-1">Type d'inscription</label><select value={form.enrollmentType} onChange={e => setForm({ ...form, enrollmentType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="Nouveau">Nouveau</option><option value="Redoublant">Redoublant</option><option value="Transféré">Transféré</option></select></div>
                      <div><label className="block text-xs font-bold mb-1">École précédente</label><input value={form.previousSchool} onChange={e => setForm({ ...form, previousSchool: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                      <div><label className="block text-xs font-bold mb-1">Scolarité totale (FCFA)</label><input type="number" value={form.totalTuition} onChange={e => setForm({ ...form, totalTuition: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                      <div><label className="block text-xs font-bold mb-1">Réduction (FCFA)</label><input type="number" value={form.discount} onChange={e => setForm({ ...form, discount: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                      <div className="flex items-end"><div className="w-full bg-teal-50 border border-teal-200 rounded-lg px-3 py-2"><p className="text-[10px] font-bold uppercase text-teal-700">Net à payer</p><p className="text-lg font-black text-teal-900">{netTotal.toLocaleString()} FCFA</p></div></div>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-teal-700 mb-2">Tuteur / Parent</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="col-span-2"><label className="block text-xs font-bold mb-1">Nom complet du tuteur</label><input value={form.tutorName} onChange={e => setForm({ ...form, tutorName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                      <div><label className="block text-xs font-bold mb-1">Téléphone</label><input value={form.tutorPhone} onChange={e => setForm({ ...form, tutorPhone: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                      <div><label className="block text-xs font-bold mb-1">Email</label><input type="email" value={form.tutorEmail} onChange={e => setForm({ ...form, tutorEmail: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                      <div className="col-span-2 md:col-span-4"><label className="block text-xs font-bold mb-1 text-rose-600">Contact d'urgence (Nom + Téléphone) *</label><input value={form.emergencyContact} onChange={e => setForm({ ...form, emergencyContact: e.target.value })} className="w-full border border-rose-300 bg-rose-50 rounded-lg px-3 py-2 text-sm" placeholder="Ex: Oncle Pierre - 06 98 76 54 32" /></div>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-teal-700 mb-2">Informations médicales</p>
                    <textarea value={form.medicalInfo} onChange={e => setForm({ ...form, medicalInfo: e.target.value })} rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Allergies, asthme..." />
                  </div>
                </div>
              )}

              {/* ÉTAPE 3 */}
              {step === 3 && (
                <div className="space-y-5">
                  <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2">🚌 Étape 3 — Transport & Frais annexes</h3>
                  <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={form.withTransport} onChange={e => setForm({ ...form, withTransport: e.target.checked })} className="w-5 h-5 accent-teal-600" />
                      <div>
                        <p className="font-bold text-teal-900 text-sm">Inscrire au transport scolaire</p>
                        <p className="text-xs text-teal-700">Cochez si cet élève prend le bus</p>
                      </div>
                    </label>

                    {form.withTransport && (
                      <div className="mt-4 space-y-3 bg-white p-4 rounded-lg border border-teal-200">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          <div className="col-span-2 md:col-span-3">
                            <label className="block text-xs font-bold mb-1">Chauffeur (optionnel)</label>
                            <select value={form.transportDriverId} onChange={e => setForm({ ...form, transportDriverId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                              <option value="">-- École directement --</option>
                              {drivers.map(d => <option key={d.id} value={d.id}>{d.lastName} {d.firstName} · {d.vehiclePlate || 'Sans plaque'}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold mb-1">Type de trajet</label>
                            <select value={form.transportTripType} onChange={e => setForm({ ...form, transportTripType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                              <option value="ROUND_TRIP">🔄 Aller-retour</option>
                              <option value="ONE_WAY">➡️ Aller simple</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold mb-1">Zone de distance</label>
                            <select value={form.transportDistanceZone} onChange={e => {
                              const zones: Record<string, number> = { 'Proche': 10000, 'Moyen': 15000, 'Loin': 25000 };
                              setForm({ ...form, transportDistanceZone: e.target.value, transportMonthlyFee: zones[e.target.value] || 15000 });
                            }} className="w-full border rounded-lg px-3 py-2 text-sm">
                              <option value="Proche">Proche (10 000 base)</option>
                              <option value="Moyen">Moyen (15 000 base)</option>
                              <option value="Loin">Loin (25 000 base)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold mb-1">Tarif base (FCFA)</label>
                            <input type="number" value={form.transportMonthlyFee} onChange={e => setForm({ ...form, transportMonthlyFee: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                          </div>
                          <div><label className="block text-xs font-bold mb-1">Date début</label><input type="date" value={form.transportStartDate} onChange={e => setForm({ ...form, transportStartDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                          <div><label className="block text-xs font-bold mb-1">Date fin</label><input type="date" value={form.transportEndDate} onChange={e => setForm({ ...form, transportEndDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                          <div className="col-span-2 md:col-span-1">
                            <label className="block text-xs font-bold mb-1">Notes</label>
                            <input value={form.transportNotes} onChange={e => setForm({ ...form, transportNotes: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Ramassage..." />
                          </div>
                        </div>
                        <div className="bg-teal-100 border border-teal-300 rounded-lg p-3 flex justify-between items-center">
                          <div>
                            <p className="text-xs font-bold text-teal-700 uppercase">Total transport mensuel</p>
                            <p className="text-xs text-teal-600">{form.transportTripType === 'ROUND_TRIP' ? '🔄 Aller-retour' : '➡️ Aller simple'} · Zone {form.transportDistanceZone}</p>
                          </div>
                          <p className="text-2xl font-black text-teal-900">{getTransportTotal().toLocaleString()} <span className="text-xs">FCFA</span></p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-bold text-teal-700 mb-2">Frais annexes (optionnels)</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {optionalFees.map((f, i) => {
                        const isTransport = f.label === 'TRANSPORT';
                        const effectiveAmount = isTransport && form.withTransport ? getTransportTotal() : f.amount;
                        return (
                          <div key={f.label} className={`border rounded-xl p-3 ${f.checked ? 'bg-purple-50 border-purple-300' : 'bg-slate-50 border-slate-200'}`}>
                            <label className="flex items-center gap-2 cursor-pointer mb-2">
                              <input type="checkbox" checked={f.checked} onChange={e => {
                                const copy = [...optionalFees]; copy[i].checked = e.target.checked; setOptionalFees(copy);
                              }} className="w-4 h-4 accent-purple-600" />
                              <span className="text-xs font-bold text-slate-800">{f.label}</span>
                              {isTransport && form.withTransport && (
                                <span className="text-[10px] bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded font-bold">SYNCHRO</span>
                              )}
                            </label>
                            <input type="number" value={effectiveAmount} onChange={e => {
                              const copy = [...optionalFees]; copy[i].amount = Number(e.target.value); setOptionalFees(copy);
                            }} className="w-full border rounded-lg px-2 py-1 text-sm mb-2" disabled={!f.checked || (isTransport && form.withTransport)} />
                            {f.checked && (
                              <label className="flex items-center gap-1.5 cursor-pointer text-[11px]">
                                <input type="checkbox" checked={f.payApart} onChange={e => {
                                  const copy = [...optionalFees]; copy[i].payApart = e.target.checked; setOptionalFees(copy);
                                }} className="w-3 h-3 accent-amber-600" />
                                <span className={`font-semibold ${f.payApart ? 'text-amber-700' : 'text-slate-500'}`}>💰 Payer à part</span>
                              </label>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 4 */}
              {step === 4 && (
                <div className="space-y-5">
                  <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2">💰 Étape 4 — Paiement initial & Promesse</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-slate-50 rounded-xl p-3 border"><p className="text-[10px] uppercase font-bold text-slate-500">Scolarité nette</p><p className="text-lg font-black text-slate-800">{netTotal.toLocaleString()} F</p></div>
                    <div className="bg-purple-50 rounded-xl p-3 border border-purple-200"><p className="text-[10px] uppercase font-bold text-purple-600">Frais prioritaires</p><p className="text-lg font-black text-purple-700">{totalFees.toLocaleString()} F</p></div>
                    <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200"><p className="text-[10px] uppercase font-bold text-emerald-600">Payé maintenant</p><p className="text-lg font-black text-emerald-700">{totalPaid.toLocaleString()} F</p></div>
                    <div className={`rounded-xl p-3 border ${restToPay === 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
                      <p className="text-[10px] uppercase font-bold text-rose-600">Reste à payer</p>
                      <p className="text-lg font-black text-rose-700">{restToPay.toLocaleString()} F</p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <p className="text-sm font-bold text-teal-800 mb-3">💵 Montant versé par le parent</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">Montant versé (FCFA)</label>
                        <input type="number" value={form.initialPaymentAmount} onChange={e => setForm({ ...form, initialPaymentAmount: Number(e.target.value) })} className="w-full border-2 border-teal-300 rounded-lg px-3 py-2 text-lg font-bold text-teal-900 focus:border-teal-500" placeholder="60000" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Mode</label>
                        <select value={form.initialPaymentMethod} onChange={e => setForm({ ...form, initialPaymentMethod: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                          <option value="CASH">💵 Espèces</option>
                          <option value="MOBILE_MONEY">📱 Mobile Money</option>
                          <option value="BANK_TRANSFER">🏦 Virement</option>
                          <option value="CHECK">📝 Chèque</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Notes</label>
                        <input value={form.initialPaymentNotes} onChange={e => setForm({ ...form, initialPaymentNotes: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Reçu par la secrétaire" />
                      </div>
                    </div>
                  </div>

                  {restToPay > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                      <p className="text-xs font-bold text-amber-800 mb-3">📝 Promesse de paiement du reste</p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <div><label className="block text-xs font-bold mb-1">Montant promis (FCFA)</label><input type="number" value={form.promiseAmount} onChange={e => setForm({ ...form, promiseAmount: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                        <div><label className="block text-xs font-bold mb-1">Date promise</label><input type="date" value={form.promiseDueDate} onChange={e => setForm({ ...form, promiseDueDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                        <div><label className="block text-xs font-bold mb-1">Motif</label><input value={form.promiseReason} onChange={e => setForm({ ...form, promiseReason: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Salaire fin du mois" /></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t bg-slate-50 flex justify-between items-center">
              <button onClick={() => setShowModal(false)} className="text-sm text-slate-500 hover:text-slate-700">Annuler</button>
              <div className="flex gap-2">
                {step > 1 && <button onClick={goPrev} className="px-4 py-2 border rounded-lg text-sm font-bold hover:bg-white">← Précédent</button>}
                {step < 4 && <button onClick={goNext} className="px-6 py-2 bg-teal-700 text-white rounded-lg text-sm font-bold hover:bg-teal-800">Suivant →</button>}
                {step === 4 && (
                  <button onClick={submitWizard} disabled={saving} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold disabled:opacity-50">
                    {saving ? 'Enregistrement...' : '✅ Inscrire l\'élève'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ÉDITION */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <div>
                <h2 className="text-lg font-extrabold text-teal-950">✏️ Modifier la fiche élève</h2>
                <p className="text-xs text-slate-500 mt-0.5">{editingStudent.matricule} · {editingStudent.className || 'Sans classe'}</p>
              </div>
              <button onClick={() => setEditingStudent(null)} className="text-slate-400 hover:text-slate-700 text-xl">✕</button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <datalist id="edit-cities-list">{CITIES.map(c => <option key={c} value={c} />)}</datalist>
              <datalist id="edit-religions-list">{RELIGIONS.map(r => <option key={r} value={r} />)}</datalist>
              <datalist id="edit-nationalities-list">{NATIONALITIES.map(n => <option key={n} value={n} />)}</datalist>

              <div>
                <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2 mb-3">👤 Identité</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div><label className="block text-xs font-bold mb-1">Nom *</label><input required value={editForm.lastName} onChange={e => setEditForm({ ...editForm, lastName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Prénom *</label><input required value={editForm.firstName} onChange={e => setEditForm({ ...editForm, firstName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Sexe</label><select value={editForm.gender} onChange={e => setEditForm({ ...editForm, gender: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="M">Masculin</option><option value="F">Féminin</option></select></div>
                  <div><label className="block text-xs font-bold mb-1">Date de naissance</label><input type="date" value={editForm.birthDate} onChange={e => setEditForm({ ...editForm, birthDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Lieu de naissance</label><input list="edit-cities-list" value={editForm.birthPlace} onChange={e => setEditForm({ ...editForm, birthPlace: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Nationalité</label><input list="edit-nationalities-list" value={editForm.nationality} onChange={e => setEditForm({ ...editForm, nationality: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Religion</label><input list="edit-religions-list" value={editForm.religion} onChange={e => setEditForm({ ...editForm, religion: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Groupe Sanguin</label><select value={editForm.bloodType} onChange={e => setEditForm({ ...editForm, bloodType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="">-- Choisir --</option><option value="A+">A+</option><option value="A-">A-</option><option value="B+">B+</option><option value="B-">B-</option><option value="AB+">AB+</option><option value="AB-">AB-</option><option value="O+">O+</option><option value="O-">O-</option></select></div>
                  <div className="col-span-2 md:col-span-4"><label className="block text-xs font-bold mb-1">Adresse</label><input value={editForm.address} onChange={e => setEditForm({ ...editForm, address: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2 mb-3">🏫 Scolarité</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><label className="block text-xs font-bold mb-1">Classe</label><select value={editForm.classId} onChange={e => setEditForm({ ...editForm, classId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="">-- Choisir --</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.section?.name})</option>)}</select></div>
                  <div><label className="block text-xs font-bold mb-1">Type d'inscription</label><select value={editForm.enrollmentType} onChange={e => setEditForm({ ...editForm, enrollmentType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="Nouveau">Nouveau</option><option value="Redoublant">Redoublant</option><option value="Transféré">Transféré</option></select></div>
                  <div><label className="block text-xs font-bold mb-1">École précédente</label><input value={editForm.previousSchool} onChange={e => setEditForm({ ...editForm, previousSchool: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Scolarité totale (F)</label><input type="number" value={editForm.totalTuition} onChange={e => setEditForm({ ...editForm, totalTuition: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Réduction (F)</label><input type="number" value={editForm.discount} onChange={e => setEditForm({ ...editForm, discount: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2 mb-3">👨‍👩‍👧 Tuteur</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="col-span-2"><label className="block text-xs font-bold mb-1">Nom complet du tuteur</label><input value={editForm.tutorName} onChange={e => setEditForm({ ...editForm, tutorName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Téléphone</label><input value={editForm.tutorPhone} onChange={e => setEditForm({ ...editForm, tutorPhone: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div><label className="block text-xs font-bold mb-1">Email</label><input type="email" value={editForm.tutorEmail} onChange={e => setEditForm({ ...editForm, tutorEmail: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                  <div className="col-span-2 md:col-span-4"><label className="block text-xs font-bold mb-1 text-rose-600">Contact d'urgence</label><input value={editForm.emergencyContact} onChange={e => setEditForm({ ...editForm, emergencyContact: e.target.value })} className="w-full border border-rose-200 bg-rose-50 rounded-lg px-3 py-2 text-sm" /></div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-teal-800 uppercase border-b pb-2 mb-3">🏥 Médical</h3>
                <textarea value={editForm.medicalInfo} onChange={e => setEditForm({ ...editForm, medicalInfo: e.target.value })} rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Allergies, asthme..." />
              </div>
            </div>

            <div className="px-6 py-4 border-t bg-slate-50 flex justify-end gap-2">
              <button onClick={() => setEditingStudent(null)} className="px-4 py-2 border rounded-lg text-sm font-semibold">Annuler</button>
              <button onClick={submitEdit} disabled={saving} className="px-6 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-bold disabled:opacity-50">
                {saving ? 'Enregistrement...' : '💾 Enregistrer les modifications'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SUPPRESSION */}
      {deleteStudent && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center text-3xl mb-3">⚠️</div>
              <h2 className="text-lg font-extrabold text-red-900">Supprimer cet élève ?</h2>
              <p className="text-sm text-slate-600 mt-1">
                <strong>{deleteStudent.firstName} {deleteStudent.lastName}</strong> ({deleteStudent.matricule})
              </p>
              <p className="text-xs text-slate-400 mt-1">{deleteStudent.class?.name || 'Sans classe'}</p>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-xs text-red-700">
              ⚠️ Cette action est <strong>irréversible</strong>. L'élève sera archivé dans le journal d'audit.
            </div>

            <div className="mb-4">
              <label className="block text-xs font-bold mb-1 text-slate-700">
                Motif de suppression <span className="text-red-500">*</span>
              </label>
              <textarea
                value={deleteReason}
                onChange={e => setDeleteReason(e.target.value)}
                placeholder="Ex: Déménagement de la famille, transfert..."
                rows={3}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-500"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => { setDeleteStudent(null); setDeleteReason(''); }}
                className="px-4 py-2 border rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50">
                Annuler
              </button>
              <button onClick={confirmDelete} disabled={!deleteReason.trim()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold disabled:opacity-50">
                🗑️ Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REÇU */}
      {receiptToShow && (
        <Receipt paymentId={receiptToShow} onClose={() => setReceiptToShow(null)} />
      )}
    </div>
  );
}