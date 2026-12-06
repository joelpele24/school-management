import { useEffect, useState } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';
import { Receipt } from '../components/Receipt';

const TRANCHES_KEYS = ['INSCRIPTION', 'PREMIERE TRANCHE', 'DEUXIEME TRANCHE', 'TROISIEME TRANCHE'];

export function Payments() {
  const { t } = useLanguage();

  // États
  const [receiptToShow, setReceiptToShow] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [studentPromises, setStudentPromises] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'main' | 'optional'>('main');
  const [form, setForm] = useState({ amount: '', method: 'CASH', product: 'TENUE DE SPORT', notes: '' });
  const [promiseChecked, setPromiseChecked] = useState(false);

  const [showTranchesModal, setShowTranchesModal] = useState(false);
  const [tranchesForm, setTranchesForm] = useState({
    tuitionInscription: '',
    tuitionTranche1: '',
    tuitionTranche2: '',
    tuitionTranche3: '',
  });

  const [showTuitionModal, setShowTuitionModal] = useState(false);
  const [tuitionForm, setTuitionForm] = useState({ totalTuition: '', discount: '' });

  const [showPromiseModal, setShowPromiseModal] = useState(false);
  const [promiseForm, setPromiseForm] = useState({ amount: '', dueDate: '', reason: '' });

  // Recherche élèves
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/students?q=${encodeURIComponent(query)}`);
        setResults(data.items);
      } catch (err) {
        console.error(err);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const selectStudent = async (id: string) => {
    try {
      const { data } = await api.get(`/students/${id}`);
      setSelected(data);
      const promises = (data.promises || []).filter((p: any) => p.status === 'PENDING');
      setStudentPromises(promises);
      setQuery('');
      setResults([]);
    } catch (err) {
      console.error(err);
    }
  };

  const reloadStudent = async () => {
    if (!selected) return;
    const { data } = await api.get(`/students/${selected.id}`);
    setSelected(data);
    setStudentPromises((data.promises || []).filter((p: any) => p.status === 'PENDING'));
  };

  const openMain = () => {
    setForm({ amount: '', method: 'CASH', product: 'TENUE DE SPORT', notes: '' });
    if (studentPromises.length > 0) {
      setForm((prev) => ({ ...prev, amount: String(studentPromises[0].amount) }));
      setPromiseChecked(true);
    } else {
      setPromiseChecked(false);
    }
    setModalMode('main');
    setShowModal(true);
  };

  const openOptional = () => {
    setForm({ amount: '', method: 'CASH', product: 'TENUE DE SPORT', notes: '' });
    setPromiseChecked(false);
    setModalMode('optional');
    setShowModal(true);
  };

  const submit = async () => {
    try {
      const promiseId =
        promiseChecked && studentPromises.length > 0 ? studentPromises[0].id : undefined;
      const res = await api.post('/payments', {
        studentId: selected.id,
        amount: Number(form.amount),
        method: form.method,
        notes: form.notes,
        type: modalMode,
        productLabel: form.product,
        promiseId,
      });
      setShowModal(false);
      await reloadStudent();
      if (res.data.id) {
        setReceiptToShow(res.data.id);
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erreur');
    }
  };

  const openEditTranches = () => {
    if (!selected) return;
    setTranchesForm({
      tuitionInscription: selected.tuitionInscription != null ? String(selected.tuitionInscription) : '',
      tuitionTranche1: selected.tuitionTranche1 != null ? String(selected.tuitionTranche1) : '',
      tuitionTranche2: selected.tuitionTranche2 != null ? String(selected.tuitionTranche2) : '',
      tuitionTranche3: selected.tuitionTranche3 != null ? String(selected.tuitionTranche3) : '',
    });
    setShowTranchesModal(true);
  };

  const saveTranches = async () => {
    try {
      await api.put(`/students/${selected.id}/tranches`, {
        tuitionInscription:
          tranchesForm.tuitionInscription === '' ? null : Number(tranchesForm.tuitionInscription),
        tuitionTranche1:
          tranchesForm.tuitionTranche1 === '' ? null : Number(tranchesForm.tuitionTranche1),
        tuitionTranche2:
          tranchesForm.tuitionTranche2 === '' ? null : Number(tranchesForm.tuitionTranche2),
        tuitionTranche3:
          tranchesForm.tuitionTranche3 === '' ? null : Number(tranchesForm.tuitionTranche3),
      });
      setShowTranchesModal(false);
      await reloadStudent();
      alert(t('tranchesSaved'));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erreur');
    }
  };

  const openEditTuition = () => {
    if (!selected) return;
    setTuitionForm({
      totalTuition: String(selected.totalTuition),
      discount: String(selected.discount),
    });
    setShowTuitionModal(true);
  };

  const saveTuition = async () => {
    try {
      await api.put(`/students/${selected.id}/finance`, {
        totalTuition: Number(tuitionForm.totalTuition),
        discount: Number(tuitionForm.discount),
      });
      setShowTuitionModal(false);
      await reloadStudent();
      alert(t('tuitionSaved'));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erreur');
    }
  };

  const createPromise = async () => {
    if (!selected) return;
    if (!promiseForm.amount || !promiseForm.dueDate) {
      alert('Montant et date obligatoires');
      return;
    }
    try {
      await api.post('/promises', {
        studentId: selected.id,
        amount: Number(promiseForm.amount),
        dueDate: promiseForm.dueDate,
        reason: promiseForm.reason,
      });
      setShowPromiseModal(false);
      setPromiseForm({ amount: '', dueDate: '', reason: '' });
      await reloadStudent();
      alert('✅ Promesse enregistrée !');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erreur');
    }
  };

  const markPromiseRespected = async (promiseId: string) => {
    if (!confirm('Marquer cette promesse comme respectée ?')) return;
    try {
      await api.put(`/promises/${promiseId}/respect`);
      await reloadStudent();
      alert('✅ Promesse marquée comme respectée');
    } catch {
      alert('Erreur');
    }
  };

  const compute = () => {
    if (!selected) return null;
    const netTotal = Number(selected.totalTuition) - Number(selected.discount);

    const inscription =
      selected.tuitionInscription != null
        ? Number(selected.tuitionInscription)
        : Math.round(netTotal * 0.1);
    const t1 =
      selected.tuitionTranche1 != null
        ? Number(selected.tuitionTranche1)
        : Math.round(netTotal * 0.55);
    const t2 =
      selected.tuitionTranche2 != null
        ? Number(selected.tuitionTranche2)
        : Math.round(netTotal * 0.2);
    const t3 =
      selected.tuitionTranche3 != null
        ? Number(selected.tuitionTranche3)
        : Math.round(netTotal * 0.15);

    const tranches = [
      { label: 'INSCRIPTION', amount: inscription },
      { label: 'PREMIERE TRANCHE', amount: t1 },
      { label: 'DEUXIEME TRANCHE', amount: t2 },
      { label: 'TROISIEME TRANCHE', amount: t3 },
    ];

    const paidTuition: Record<string, number> = {};
    const paidOptional: Record<string, number> = {};

    selected.payments?.forEach((p: any) => {
      p.details?.forEach((d: any) => {
        if (TRANCHES_KEYS.includes(d.label)) {
          paidTuition[d.label] = Number(paidTuition[d.label] || 0) + Number(d.amount);
        } else {
          paidOptional[d.label] = Number(paidOptional[d.label] || 0) + Number(d.amount);
        }
      });
    });

    const trancheDetails = tranches.map((tr) => ({
      ...tr,
      paid: paidTuition[tr.label] || 0,
      due: Math.max(0, tr.amount - (paidTuition[tr.label] || 0)),
    }));

    const totalPaidTuition = TRANCHES_KEYS.reduce((sum, k) => sum + Number(paidTuition[k] || 0), 0);
    const credit = Number(paidTuition['CREDIT (Trop-perçu)'] || 0);
    const remaining = Math.max(0, netTotal - totalPaidTuition);

    return { netTotal, trancheDetails, totalPaidTuition, remaining, credit, paidOptional };
  };

  const info = compute();

  const trancheLabel = (label: string) => {
    const map: Record<string, any> = {
      INSCRIPTION: 'trancheInscription',
      'PREMIERE TRANCHE': 'trancheFirst',
      'DEUXIEME TRANCHE': 'trancheSecond',
      'TROISIEME TRANCHE': 'trancheThird',
      'TENUE DE SPORT': 'tenueSport',
      TRANSPORT: 'transport',
      ACTIVITES: 'activites',
      CANTINE: 'cantine',
      FOURNITURES: 'fournitures',
    };
    return t((map[label] || label) as any);
  };

  const daysUntil = (date: string) =>
    Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const totalPaidAll =
    selected?.payments?.reduce((s: number, p: any) => s + Number(p.amount), 0) || 0;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-extrabold text-teal-950 mb-6">{t('paymentTitle')}</h1>

      {/* RECHERCHE */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchStudent')}
          className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-teal-500"
        />
        {results.length > 0 && (
          <div className="mt-2 border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden">
            {results.map((s) => (
              <button
                key={s.id}
                onClick={() => selectStudent(s.id)}
                className="w-full text-left px-4 py-2.5 hover:bg-teal-50 flex justify-between items-center"
              >
                <span className="font-semibold text-teal-950">
                  {s.lastName} {s.firstName}
                </span>
                <span className="text-xs text-slate-500">
                  {s.matricule} · {s.class?.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ALERTE PROMESSE */}
      {selected && studentPromises.length > 0 && (
        <div className="bg-gradient-to-r from-amber-100 to-orange-100 border-2 border-amber-400 rounded-2xl p-4 mb-4 flex items-center gap-4 animate-pulse">
          <div className="text-4xl animate-bounce">🔔</div>
          <div className="flex-1">
            <p className="font-extrabold text-amber-900 text-sm uppercase">⚠️ Promesse en attente</p>
            <p className="text-amber-800 text-sm mt-1">
              <strong>{Number(studentPromises[0].amount).toLocaleString()} FCFA</strong> prévus le{' '}
              <strong>{new Date(studentPromises[0].dueDate).toLocaleDateString()}</strong>
              {daysUntil(studentPromises[0].dueDate) < 0 && (
                <span className="ml-2 text-red-700 font-bold">
                  ⏰ En retard de {Math.abs(daysUntil(studentPromises[0].dueDate))}j !
                </span>
              )}
            </p>
          </div>
          <button
            onClick={openMain}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-lg text-sm"
          >
            💰 Encaisser
          </button>
        </div>
      )}

      {selected && info && (
        <>
          {/* FICHE ÉLÈVE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4">
            <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-teal-950">
                  {selected.lastName} {selected.firstName}
                </h2>
                <p className="text-xs text-slate-500 font-mono">
                  {selected.matricule} · {selected.class?.name}
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={openEditTuition}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-3 py-2 rounded-lg"
                >
                  ✏️ {t('editTuition')}
                </button>
                <button
                  onClick={openEditTranches}
                  className="bg-slate-600 hover:bg-slate-700 text-white text-sm font-bold px-3 py-2 rounded-lg"
                >
                  ⚙️ {t('editTranches')}
                </button>
                <button
                  onClick={() => {
                    setPromiseForm({ amount: String(info.remaining || ''), dueDate: '', reason: '' });
                    setShowPromiseModal(true);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-3 py-2 rounded-lg"
                >
                  📝 Nouvelle promesse
                </button>
                <button
                  onClick={openOptional}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold px-3 py-2 rounded-lg"
                >
                  {t('optionalPayment')}
                </button>
                <button
                  onClick={openMain}
                  className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold px-3 py-2 rounded-lg"
                >
                  + {t('addPayment')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-500">{t('totalNet')}</p>
                <p className="text-lg font-bold text-teal-950">{info.netTotal.toLocaleString()}</p>
              </div>
              <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
                <p className="text-[10px] uppercase font-bold text-emerald-700">{t('totalPaid')}</p>
                <p className="text-lg font-bold text-emerald-700">
                  {info.totalPaidTuition.toLocaleString()}
                </p>
              </div>
              <div
                className={`rounded-lg p-3 border ${
                  info.remaining === 0
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <p className="text-[10px] uppercase font-bold text-rose-700">{t('remainingToPay')}</p>
                <p className="text-lg font-bold text-rose-700">{info.remaining.toLocaleString()}</p>
              </div>
              {info.credit > 0 && (
                <div className="bg-amber-50 rounded-lg p-3 border border-amber-300">
                  <p className="text-[10px] uppercase font-bold text-amber-700">{t('creditRemaining')}</p>
                  <p className="text-lg font-bold text-amber-700">{info.credit.toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>

          {/* TABLEAUX */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            {/* TRANCHES */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-teal-50">
                <h3 className="font-extrabold text-teal-900">{t('tuitionFees')}</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-teal-800 text-white text-[11px] uppercase">
                  <tr>
                    <th className="px-3 py-2 text-left">{t('tranche')}</th>
                    <th className="px-3 py-2 text-right">{t('expected')}</th>
                    <th className="px-3 py-2 text-right">{t('paid')}</th>
                    <th className="px-3 py-2 text-right">{t('due')}</th>
                  </tr>
                </thead>
                <tbody>
                  {info.trancheDetails.map((tr) => (
                    <tr key={tr.label} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-semibold text-teal-950 text-xs">
                        {trancheLabel(tr.label)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-700 text-xs">
                        {tr.amount.toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right text-emerald-600 font-semibold text-xs">
                        {tr.paid.toLocaleString()}
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-bold text-xs ${
                          tr.due === 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {tr.due.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* HISTORIQUE DES PAIEMENTS */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {/* En-tête avec total versé */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-extrabold text-teal-950 text-base">
                    📋 {t('historyTitle')}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Base de données des reçus · Cliquez sur{' '}
                    <strong className="text-teal-700">🧾 Voir reçu</strong> pour imprimer
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Total versé</p>
                  <p className="text-lg font-black text-teal-700">
                    {totalPaidAll.toLocaleString()} F
                  </p>
                </div>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-left">{t('date')}</th>
                    <th className="px-3 py-2 text-left">{t('typeLabel')}</th>
                    <th className="px-3 py-2 text-right">{t('amount')}</th>
                    <th className="px-3 py-2 text-center">Reçu</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.payments?.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-slate-400 text-xs">
                        {t('noPayment')}
                      </td>
                    </tr>
                  )}
                  {selected.payments?.map((p: any) => {
                    const isTuition = p.details?.some(
                      (d: any) =>
                        TRANCHES_KEYS.includes(d.label) || d.label === 'CREDIT (Trop-perçu)'
                    );
                    return (
                      <tr key={p.id} className="border-t border-slate-100 hover:bg-teal-50/30 transition">
                        <td className="px-3 py-2 text-slate-600 text-xs whitespace-nowrap">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-3 py-2 text-xs">
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              isTuition
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-purple-100 text-purple-800'
                            }`}
                          >
                            {isTuition ? t('schoolFee') : t('optionalFee')}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-teal-950 text-sm whitespace-nowrap">
                          {Number(p.amount).toLocaleString()} F
                        </td>
                        <td className="px-3 py-2 text-center">
                          <button
                            onClick={() => setReceiptToShow(p.id)}
                            className="bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap shadow-md shadow-teal-700/30 transition inline-flex items-center gap-1.5"
                          >
                            <span className="text-base">🧾</span> Voir reçu
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* HISTORIQUE PROMESSES */}
          {selected.promises && selected.promises.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4">
              <div className="p-4 border-b border-slate-100 bg-amber-50 flex items-center gap-2">
                <span className="text-xl">📝</span>
                <h3 className="font-extrabold text-amber-900">Promesses de paiement</h3>
              </div>
              <div className="p-4 space-y-2">
                {selected.promises.map((p: any) => {
                  const days = daysUntil(p.dueDate);
                  const isLate = days < 0 && p.status === 'PENDING';
                  const isSoon = days >= 0 && days <= 7 && p.status === 'PENDING';
                  return (
                    <div
                      key={p.id}
                      className={`p-3 rounded-lg border flex items-center justify-between ${
                        p.status === 'RESPECTED'
                          ? 'bg-emerald-50 border-emerald-200'
                          : isLate
                          ? 'bg-red-50 border-red-300'
                          : isSoon
                          ? 'bg-amber-50 border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {isLate && <span className="text-2xl animate-bounce">🚨</span>}
                        {isSoon && <span className="text-2xl animate-pulse">🔔</span>}
                        {p.status === 'RESPECTED' && <span className="text-2xl">✅</span>}
                        <div>
                          <p className="font-bold text-slate-800">
                            {Number(p.amount).toLocaleString()} FCFA
                          </p>
                          <p className="text-xs text-slate-500">
                            Échéance : {new Date(p.dueDate).toLocaleDateString()}
                            {isLate && (
                              <span className="text-red-600 font-bold ml-1">
                                ({Math.abs(days)}j de retard)
                              </span>
                            )}
                            {isSoon && (
                              <span className="text-amber-600 font-bold ml-1">
                                (dans {days}j)
                              </span>
                            )}
                          </p>
                          {p.reason && (
                            <p className="text-xs text-slate-400 mt-0.5">{p.reason}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-none">
                        <span
                          className={`badge ${
                            p.status === 'RESPECTED'
                              ? 'badge-green'
                              : p.status === 'BROKEN'
                              ? 'badge-red'
                              : 'badge-amber'
                          }`}
                        >
                          {p.status === 'RESPECTED'
                            ? '✅ Respectée'
                            : p.status === 'BROKEN'
                            ? '❌ Non tenue'
                            : '⏳ En attente'}
                        </span>
                        {p.status === 'PENDING' && (
                          <button
                            onClick={() => markPromiseRespected(p.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-2 py-1 rounded-lg"
                            title="Marquer payée"
                          >
                            ✓
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* MODAL PAIEMENT */}
      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">
              {modalMode === 'main' ? t('addPaymentTitle') : t('optionalPaymentTitle')}
            </h2>

            {modalMode === 'main' && studentPromises.length > 0 && (
              <div
                className={`mb-4 p-3 rounded-lg border-2 ${
                  daysUntil(studentPromises[0].dueDate) < 0
                    ? 'bg-red-50 border-red-300'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promiseChecked}
                    onChange={(e) => setPromiseChecked(e.target.checked)}
                    className="w-5 h-5 accent-amber-600 mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-amber-900 flex items-center gap-1">
                      <span className="text-base animate-bounce">🔔</span> Ce paiement règle la promesse
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      <strong>{Number(studentPromises[0].amount).toLocaleString()} FCFA</strong>{' '}
                      promis pour le {new Date(studentPromises[0].dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </label>
              </div>
            )}

            <div className="space-y-3">
              {modalMode === 'optional' && (
                <div>
                  <label className="block text-xs font-bold mb-1">{t('productService')}</label>
                  <select
                    value={form.product}
                    onChange={(e) => setForm({ ...form, product: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="TENUE DE SPORT">{t('tenueSport')}</option>
                    <option value="TRANSPORT">{t('transport')}</option>
                    <option value="ACTIVITES">{t('activites')}</option>
                    <option value="CANTINE">{t('cantine')}</option>
                    <option value="FOURNITURES">{t('fournitures')}</option>
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold mb-1">{t('amount')} (FCFA)</label>
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="75000"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('paymentMethod')}</label>
                <select
                  value={form.method}
                  onChange={(e) => setForm({ ...form, method: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="CASH">{t('cash')}</option>
                  <option value="MOBILE_MONEY">{t('mobileMoney')}</option>
                  <option value="BANK_TRANSFER">{t('bankTransfer')}</option>
                  <option value="CHECK">{t('check')}</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg text-sm"
                >
                  {t('cancel')}
                </button>
                <button
                  onClick={submit}
                  className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm"
                >
                  {t('validate')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SCOLARITÉ */}
      {showTuitionModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">
              {t('editTuitionTitle')}
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('totalTuitionLabel')}</label>
                <input
                  type="number"
                  value={tuitionForm.totalTuition}
                  onChange={(e) =>
                    setTuitionForm({ ...tuitionForm, totalTuition: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('discountLabel')}</label>
                <input
                  type="number"
                  value={tuitionForm.discount}
                  onChange={(e) => setTuitionForm({ ...tuitionForm, discount: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  onClick={() => setShowTuitionModal(false)}
                  className="px-4 py-2 border rounded-lg text-sm"
                >
                  {t('cancel')}
                </button>
                <button
                  onClick={saveTuition}
                  className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm"
                >
                  {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TRANCHES */}
      {showTranchesModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-2">
              {t('editTranchesTitle')}
            </h2>
            <p className="text-xs text-slate-500 mb-4">{t('editTranchesDesc')}</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('trancheInscription')}</label>
                <input
                  type="number"
                  value={tranchesForm.tuitionInscription}
                  onChange={(e) =>
                    setTranchesForm({ ...tranchesForm, tuitionInscription: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('trancheFirst')}</label>
                <input
                  type="number"
                  value={tranchesForm.tuitionTranche1}
                  onChange={(e) =>
                    setTranchesForm({ ...tranchesForm, tuitionTranche1: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('trancheSecond')}</label>
                <input
                  type="number"
                  value={tranchesForm.tuitionTranche2}
                  onChange={(e) =>
                    setTranchesForm({ ...tranchesForm, tuitionTranche2: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('trancheThird')}</label>
                <input
                  type="number"
                  value={tranchesForm.tuitionTranche3}
                  onChange={(e) =>
                    setTranchesForm({ ...tranchesForm, tuitionTranche3: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-between items-center pt-3">
                <button
                  onClick={() =>
                    setTranchesForm({
                      tuitionInscription: '',
                      tuitionTranche1: '',
                      tuitionTranche2: '',
                      tuitionTranche3: '',
                    })
                  }
                  className="text-xs text-slate-500 hover:text-slate-700 underline"
                >
                  {t('resetTranches')}
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowTranchesModal(false)}
                    className="px-4 py-2 border rounded-lg text-sm"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    onClick={saveTranches}
                    className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm"
                  >
                    {t('save')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL NOUVELLE PROMESSE */}
      {showPromiseModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-1">📝 Nouvelle promesse</h2>
            <p className="text-xs text-slate-500 mb-4">
              {selected?.lastName} {selected?.firstName}
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Montant promis (FCFA) *</label>
                <input
                  type="number"
                  value={promiseForm.amount}
                  onChange={(e) => setPromiseForm({ ...promiseForm, amount: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="Ex: 50000"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Date limite *</label>
                <input
                  type="date"
                  value={promiseForm.dueDate}
                  onChange={(e) => setPromiseForm({ ...promiseForm, dueDate: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Motif</label>
                <input
                  value={promiseForm.reason}
                  onChange={(e) => setPromiseForm({ ...promiseForm, reason: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="Ex: Salaire fin du mois"
                />
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                ⚠️ Une alerte 🔔 sera créée si la date passe sans paiement.
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowPromiseModal(false)}
                className="px-4 py-2 border rounded-lg text-sm"
              >
                Annuler
              </button>
              <button
                onClick={createPromise}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-bold"
              >
                ✓ Créer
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