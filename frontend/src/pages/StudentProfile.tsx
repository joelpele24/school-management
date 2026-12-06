import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

const TRANCHES_KEYS = ['INSCRIPTION', 'PREMIERE TRANCHE', 'DEUXIEME TRANCHE', 'TROISIEME TRANCHE'];
const OPTIONAL_KEYS = ['TENUE DE SPORT', 'TRANSPORT', 'ACTIVITES', 'CANTINE', 'FOURNITURES'];

export function StudentProfile() {
  const { id } = useParams();
  const nav = useNavigate();
  const { t } = useLanguage();
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/students/${id}`)
      .then(res => setStudent(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-6 text-center text-slate-500">{t('loading')}</div>;
  if (!student) return <div className="p-6 text-center text-rose-500">Élève introuvable</div>;

  const initials = `${student.firstName?.[0] || ''}${student.lastName?.[0] || ''}`.toUpperCase();

  const netTotal = Number(student.totalTuition) - Number(student.discount);
  const paidTuition: Record<string, number> = {};
  const paidOptional: Record<string, number> = {};

  student.payments?.forEach((p: any) => {
    p.details?.forEach((d: any) => {
      if (TRANCHES_KEYS.includes(d.label)) {
        paidTuition[d.label] = (paidTuition[d.label] || 0) + Number(d.amount);
      } else {
        paidOptional[d.label] = (paidOptional[d.label] || 0) + Number(d.amount);
      }
    });
  });

  const totalPaidTuition = TRANCHES_KEYS.reduce((sum, k) => sum + (paidTuition[k] || 0), 0);
  const remainingTuition = Math.max(0, netTotal - totalPaidTuition);
  const progressPercent = Math.min(100, Math.round((totalPaidTuition / netTotal) * 100));

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <button onClick={() => nav('/students')} className="text-slate-500 hover:text-teal-700 font-semibold text-sm flex items-center gap-1 transition">
          ← {t('backToList')}
        </button>
      </div>

      {/* EN-TÊTE ÉLÈVE */}
      <div className="bg-gradient-to-r from-teal-800 to-teal-600 rounded-2xl p-6 mb-6 text-white shadow-lg flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 pointer-events-none"></div>
        
        <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-4xl font-black shadow-inner">
          {initials}
        </div>
        
        <div className="flex-1 text-center md:text-left z-10">
          <h1 className="text-3xl font-extrabold tracking-tight">{student.lastName} {student.firstName}</h1>
          <p className="text-teal-100 font-mono mt-1">{student.matricule}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/10">
              🎓 {student.class?.name || 'Sans classe'}
            </span>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/10">
              {student.gender === 'F' ? '♀ ' + t('female') : '♂ ' + t('male')}
            </span>
            {student.bloodType && (
              <span className="bg-rose-500/80 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm border border-rose-300/30">
                🩸 {student.bloodType}
              </span>
            )}
          </div>
        </div>

        <div className="text-center md:text-right z-10 bg-black/10 p-3 rounded-xl backdrop-blur-sm">
          <p className="text-[10px] text-teal-100 uppercase tracking-wider font-bold mb-1">Inscrit le</p>
          <p className="font-semibold text-lg">{new Date(student.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLONNE GAUCHE : INFOS */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Infos Générales */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
              <span className="text-xl">👤</span>
              <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wide">{t('generalInfo')}</h2>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Date de naissance</p><p className="font-semibold text-slate-800">{student.birthDate ? new Date(student.birthDate).toLocaleDateString() : '—'}</p></div>
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Lieu de naissance</p><p className="font-semibold text-slate-800">{student.birthPlace || '—'}</p></div>
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Nationalité</p><p className="font-semibold text-slate-800">{student.nationality || '—'}</p></div>
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Religion</p><p className="font-semibold text-slate-800">{student.religion || '—'}</p></div>
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Adresse</p><p className="font-semibold text-slate-800">{student.address || '—'}</p></div>
            </div>
          </div>

          {/* Tuteur */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-amber-50 px-5 py-3 border-b border-amber-100 flex items-center gap-2">
              <span className="text-xl">👨‍👩‍👧</span>
              <h2 className="font-extrabold text-amber-900 text-sm uppercase tracking-wide">Tuteur / Parent</h2>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Nom du tuteur</p><p className="font-semibold text-slate-800">{student.tutorName || '—'}</p></div>
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Téléphone</p><p className="font-semibold text-slate-800">{student.tutorPhone || '—'}</p></div>
              <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Email</p><p className="font-semibold text-slate-800">{student.tutorEmail || '—'}</p></div>
              <div className="pt-2 border-t border-amber-100">
                <p className="text-rose-500 text-xs font-bold mb-0.5">Contact d'urgence</p>
                <p className="font-semibold text-slate-800">{student.emergencyContact || '—'}</p>
              </div>
            </div>
          </div>

          {/* Médical */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-rose-50 px-5 py-3 border-b border-rose-100 flex items-center gap-2">
              <span className="text-xl">🏥</span>
              <h2 className="font-extrabold text-rose-900 text-sm uppercase tracking-wide">Médical</h2>
            </div>
            <div className="p-5 text-sm">
               <div><p className="text-slate-400 text-xs font-semibold mb-0.5">Allergies / Notes</p><p className="font-semibold text-slate-800">{student.medicalInfo || 'Aucune information'}</p></div>
            </div>
          </div>
        </div>

        {/* COLONNE DROITE : FINANCES */}
        <div className="space-y-6 lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">💰</span>
                <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wide">{t('tuitionSummary')}</h2>
              </div>
              <button onClick={() => nav('/payments')} className="text-xs font-bold text-teal-600 hover:text-teal-800 bg-teal-50 px-3 py-1.5 rounded-lg transition">Gérer →</button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">{t('totalNet')}</p>
                <p className="text-2xl font-black text-slate-800">{netTotal.toLocaleString()} <span className="text-xs text-slate-400 font-semibold">FCFA</span></p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                <p className="text-[10px] uppercase font-bold text-emerald-600 mb-1">{t('totalPaid')}</p>
                <p className="text-2xl font-black text-emerald-600">{totalPaidTuition.toLocaleString()} <span className="text-xs text-emerald-400 font-semibold">FCFA</span></p>
              </div>
              <div className={`rounded-xl p-4 border ${remainingTuition === 0 ? 'bg-teal-50 border-teal-100' : 'bg-rose-50 border-rose-100'}`}>
                <p className={`text-[10px] uppercase font-bold mb-1 ${remainingTuition === 0 ? 'text-teal-600' : 'text-rose-600'}`}>{t('remainingToPay')}</p>
                <p className={`text-2xl font-black ${remainingTuition === 0 ? 'text-teal-600' : 'text-rose-600'}`}>
                  {remainingTuition.toLocaleString()} <span className="text-xs opacity-70 font-semibold">FCFA</span>
                </p>
              </div>
            </div>
            <div className="px-6 pb-6">
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Progression du paiement</span><span>{progressPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div className={`h-3 rounded-full transition-all duration-1000 ${remainingTuition === 0 ? 'bg-emerald-500' : 'bg-teal-500'}`} style={{ width: `${progressPercent}%` }}></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-purple-50 px-5 py-3 border-b border-purple-100 flex items-center gap-2">
              <span className="text-xl">🎒</span>
              <h2 className="font-extrabold text-purple-900 text-sm uppercase tracking-wide">{t('optionalFeesStatus')}</h2>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OPTIONAL_KEYS.map(key => {
                const isPaid = (paidOptional[key] || 0) > 0;
                return (
                  <div key={key} className={`flex justify-between items-center p-3 rounded-xl border ${isPaid ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-200'}`}>
                    <span className="text-sm font-semibold text-slate-700">{key}</span>
                    {isPaid ? (
                      <span className="flex items-center gap-1 text-emerald-600 text-xs font-bold bg-white px-2 py-1 rounded-md shadow-sm">✅ {t('paidStatus')}</span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-400 text-xs font-bold bg-white px-2 py-1 rounded-md shadow-sm">⏳ {t('unpaidStatus')}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          {/* TRANSPORT */}
{student.transports && student.transports.length > 0 && (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
    <div className="bg-teal-50 px-5 py-3 border-b border-teal-100 flex items-center gap-2">
      <span className="text-xl">🚌</span>
      <h2 className="font-extrabold text-teal-900 text-sm uppercase tracking-wide">Transport</h2>
    </div>
    <div className="p-5 space-y-3">
      {student.transports.map((tr: any) => {
        const daysLeft = Math.ceil((new Date(tr.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        const isExpired = daysLeft < 0;
        const isSoon = daysLeft >= 0 && daysLeft <= 7;
        return (
          <div key={tr.id} className={`p-3 rounded-lg border ${isExpired ? 'bg-red-50 border-red-200' : isSoon ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'}`}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold text-slate-800 text-sm">
                  {tr.driver ? `${tr.driver.lastName} ${tr.driver.firstName}` : 'Transport école'}
                </p>
                <p className="text-xs text-slate-500">{Number(tr.monthlyFee).toLocaleString()} FCFA/mois</p>
              </div>
              <span className={`text-xs font-bold ${isExpired ? 'text-red-600' : isSoon ? 'text-amber-600' : 'text-emerald-600'}`}>
                {isExpired ? `Expiré (${Math.abs(daysLeft)}j)` : `${daysLeft}j restants`}
              </span>
            </div>
            <p className="text-xs text-slate-500">Du {new Date(tr.startDate).toLocaleDateString()} au {new Date(tr.endDate).toLocaleDateString()}</p>
          </div>
        );
      })}
    </div>
  </div>
)}

{/* PROMESSES */}
{student.promises && student.promises.length > 0 && (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
    <div className="bg-amber-50 px-5 py-3 border-b border-amber-100 flex items-center gap-2">
      <span className="text-xl">📝</span>
      <h2 className="font-extrabold text-amber-900 text-sm uppercase tracking-wide">Promesses de paiement</h2>
    </div>
    <div className="p-5 space-y-3">
      {student.promises.map((p: any) => {
        const isPast = new Date(p.dueDate) < new Date();
        const isBroken = p.status === 'PENDING' && isPast;
        return (
          <div key={p.id} className={`p-3 rounded-lg border ${isBroken ? 'bg-red-50 border-red-200' : p.status === 'RESPECTED' ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-slate-800 text-sm">{Number(p.amount).toLocaleString()} FCFA</p>
                <p className="text-xs text-slate-500">Attendu le {new Date(p.dueDate).toLocaleDateString()}</p>
                {p.reason && <p className="text-xs text-slate-400 mt-0.5">{p.reason}</p>}
              </div>
              <span className={`badge ${isBroken ? 'badge-red' : p.status === 'RESPECTED' ? 'badge-green' : 'badge-amber'}`}>
                {isBroken ? '❌ Non tenue' : p.status === 'RESPECTED' ? '✅ Respectée' : '⏳ En attente'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  </div>
)}
        </div>
      </div>
    </div>
  );
}