import { useEffect, useState } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

const TRANCHES_KEYS = ['INSCRIPTION', 'PREMIERE TRANCHE', 'DEUXIEME TRANCHE', 'TROISIEME TRANCHE'];

export function Payments() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'main' | 'optional'>('main');
  const [form, setForm] = useState({ amount: '', method: 'CASH', product: 'TENUE DE SPORT', notes: '' });

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/students?q=${encodeURIComponent(query)}`);
        setResults(data.items);
      } catch (err) { console.error(err); }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const selectStudent = async (id: string) => {
    try {
      const { data } = await api.get(`/students/${id}`);
      setSelected(data);
      setQuery(''); setResults([]);
    } catch (err) { console.error(err); }
  };

  const openMain = () => { setForm({ amount: '', method: 'CASH', product: 'TENUE DE SPORT', notes: '' }); setModalMode('main'); setShowModal(true); };
  const openOptional = () => { setForm({ amount: '', method: 'CASH', product: 'TENUE DE SPORT', notes: '' }); setModalMode('optional'); setShowModal(true); };

  const submit = async () => {
    try {
      await api.post('/payments', {
        studentId: selected.id,
        amount: Number(form.amount),
        method: form.method,
        notes: form.notes,
        type: modalMode,
        productLabel: form.product
      });
      setShowModal(false);
      const { data } = await api.get(`/students/${selected.id}`);
      setSelected(data);
    } catch (err: any) { alert(err.response?.data?.error || 'Error'); }
  };

  const compute = () => {
    if (!selected) return null;
    const total = selected.totalTuition - selected.discount;
    const tranches = [
      { label: 'INSCRIPTION', amount: Math.round(total * 0.10) },
      { label: 'PREMIERE TRANCHE', amount: Math.round(total * 0.55) },
      { label: 'DEUXIEME TRANCHE', amount: Math.round(total * 0.20) },
      { label: 'TROISIEME TRANCHE', amount: Math.round(total * 0.15) }
    ];
    const paid: Record<string, number> = {};
    selected.payments?.forEach((p: any) => {
      p.details?.forEach((d: any) => { paid[d.label] = (paid[d.label] || 0) + d.amount; });
    });
    const trancheDetails = tranches.map(t => ({
      ...t, paid: paid[t.label] || 0, due: Math.max(0, t.amount - (paid[t.label] || 0))
    }));
    const totalPaid = TRANCHES_KEYS.reduce((sum, k) => sum + (paid[k] || 0), 0);
    return { total, net: total, trancheDetails, totalPaid, remaining: total - totalPaid };
  };

  const info = compute();

  const trancheLabel = (label: string) => {
    const map: Record<string, any> = {
      'INSCRIPTION': 'trancheInscription', 'PREMIERE TRANCHE': 'trancheFirst',
      'DEUXIEME TRANCHE': 'trancheSecond', 'TROISIEME TRANCHE': 'trancheThird'
    };
    return t((map[label] || label) as any);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-extrabold text-teal-950 mb-6">{t('paymentTitle')}</h1>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4">
        <input value={query} onChange={e => setQuery(e.target.value)}
          placeholder={t('searchStudent')}
          className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-teal-500" />
        {results.length > 0 && (
          <div className="mt-2 border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden">
            {results.map(s => (
              <button key={s.id} onClick={() => selectStudent(s.id)}
                className="w-full text-left px-4 py-2.5 hover:bg-teal-50 flex justify-between items-center">
                <span className="font-semibold text-teal-950">{s.lastName} {s.firstName}</span>
                <span className="text-xs text-slate-500">{s.matricule} · {s.class?.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && info && (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4">
            <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-teal-950">{selected.lastName} {selected.firstName}</h2>
                <p className="text-xs text-slate-500 font-mono">{selected.matricule} · {selected.class?.name}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={openOptional} className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold px-3 py-2 rounded-lg">
                  {t('optionalPayment')}
                </button>
                <button onClick={openMain} className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold px-3 py-2 rounded-lg">
                  + {t('addPayment')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-[10px] uppercase font-bold text-slate-500">{t('tuitionAmount')}</p>
                <p className="text-lg font-bold text-teal-950">{selected.totalTuition.toLocaleString()}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-[10px] uppercase font-bold text-slate-500">{t('discounts')}</p>
                <p className="text-lg font-bold text-slate-700">{selected.discount.toLocaleString()}</p>
              </div>
              <div className="bg-teal-50 rounded-lg p-3 border border-teal-200">
                <p className="text-[10px] uppercase font-bold text-teal-700">{t('netTuition')}</p>
                <p className="text-lg font-bold text-teal-900">{info.net.toLocaleString()}</p>
              </div>
              <div className="bg-emerald-50 rounded-lg p-3">
                <p className="text-[10px] uppercase font-bold text-emerald-700">{t('totalPaid')}</p>
                <p className="text-lg font-bold text-emerald-700">{info.totalPaid.toLocaleString()}</p>
              </div>
              <div className="bg-rose-50 rounded-lg p-3">
                <p className="text-[10px] uppercase font-bold text-rose-700">{t('remainingToPay')}</p>
                <p className="text-lg font-bold text-rose-700">{info.remaining.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-extrabold text-teal-950">{t('paymentHistory')}</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-left">{t('amount')}</th>
                    <th className="px-3 py-2 text-left">{t('birth_date')}</th>
                    <th className="px-3 py-2 text-left">{t('name')}</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.payments?.length === 0 && (
                    <tr><td colSpan={3} className="p-4 text-center text-slate-400 text-xs">{t('noPayment')}</td></tr>
                  )}
                  {selected.payments?.map((p: any) => (
                    <tr key={p.id} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-bold text-teal-950">{p.amount.toLocaleString()}</td>
                      <td className="px-3 py-2 text-slate-600 text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td className="px-3 py-2 text-slate-500 text-xs">
                        {p.details?.map((d: any) => `${trancheLabel(d.label)}: ${d.amount.toLocaleString()}`).join(' · ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-extrabold text-teal-950">{t('tranchesDetail')}</h3>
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
                  {info.trancheDetails.map(t2 => (
                    <tr key={t2.label} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-semibold text-teal-950 text-xs">{trancheLabel(t2.label)}</td>
                      <td className="px-3 py-2 text-right text-slate-700 text-xs">{t2.amount.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right text-emerald-600 font-semibold text-xs">{t2.paid.toLocaleString()}</td>
                      <td className={`px-3 py-2 text-right font-bold text-xs ${t2.due === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {t2.due.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-extrabold text-teal-950 mb-4">
              {modalMode === 'main' ? t('addPaymentTitle') : t('optionalPaymentTitle')}
            </h2>
            <div className="space-y-3">
              {modalMode === 'optional' && (
                <div>
                  <label className="block text-xs font-bold mb-1">{t('productService')}</label>
                  <select value={form.product} onChange={e => setForm({ ...form, product: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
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
                <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="75000" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('paymentMethod')}</label>
                <select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="CASH">{t('cash')}</option>
                  <option value="MOBILE_MONEY">{t('mobileMoney')}</option>
                  <option value="BANK_TRANSFER">{t('bankTransfer')}</option>
                  <option value="CHECK">{t('check')}</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">{t('cancel')}</button>
                <button onClick={submit} className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm">{t('validate')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}