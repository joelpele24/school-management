import { useEffect, useState } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';
import * as XLSX from 'xlsx'; // <-- IMPORT DE LA LIBRAIRIE EXCEL

export function FinancialReports() {
  const { t } = useLanguage();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'solvables' | 'insolvables'>('insolvables');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/reports/financial')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filteredData = data.filter(s => {
    const matchTab = activeTab === 'solvables' ? s.isSolvent : !s.isSolvent;
    const matchSearch = `${s.lastName} ${s.firstName} ${s.matricule}`.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  // FONCTION D'EXPORT EXCEL
  const exportToExcel = () => {
    // On prépare les données propres pour Excel
    const excelData = filteredData.map(s => ({
      'Nom': s.lastName,
      'Prénom': s.firstName,
      'Matricule': s.matricule,
      'Classe': s.className || '—',
      'Total Dû': s.net,
      'Montant Payé': s.totalPaid,
      'Reste à Payer': s.remaining,
      'Statut': s.isSolvent ? 'Solvable' : 'Insolvable'
    }));

    // On crée la feuille Excel
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    // On ajuste la largeur des colonnes pour que ce soit lisible
    worksheet['!cols'] = [
      { wch: 20 }, // Nom
      { wch: 20 }, // Prénom
      { wch: 15 }, // Matricule
      { wch: 15 }, // Classe
      { wch: 12 }, // Total Dû
      { wch: 12 }, // Montant Payé
      { wch: 12 }, // Reste à Payer
      { wch: 15 }, // Statut
    ];

    // On crée le classeur (le fichier)
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, activeTab === 'solvables' ? 'Solvables' : 'Insolvables');

    // On télécharge le fichier
    const fileName = `Etats_Financiers_${activeTab}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('reportsTitle')}</h1>
          <p className="text-sm text-slate-500">{t('reportsSubtitle')}</p>
        </div>
        <button 
          onClick={exportToExcel}
          disabled={filteredData.length === 0}
          className="bg-teal-700 hover:bg-teal-800 text-white font-bold px-4 py-2 rounded-lg text-sm disabled:opacity-50 transition flex items-center gap-2"
        >
          📥 {t('exportExcel')}
        </button>
      </div>

      {/* BARRE DE FILTRES ET ONGLETS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => setActiveTab('insolvables')}
              className={`px-4 py-2 rounded-md text-sm font-bold transition ${activeTab === 'insolvables' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              ⚠️ {t('insolvables')} ({data.filter(s => !s.isSolvent).length})
            </button>
            <button
              onClick={() => setActiveTab('solvables')}
              className={`px-4 py-2 rounded-md text-sm font-bold transition ${activeTab === 'solvables' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              ✅ {t('solvables')} ({data.filter(s => s.isSolvent).length})
            </button>
          </div>

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('searchStudent')}
            className="w-full sm:w-64 border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
        </div>
      </div>

      {/* TABLEAU */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-teal-800 text-white text-[12px] uppercase">
            <tr>
              <th className="px-4 py-3 text-left">{t('studentName')}</th>
              <th className="px-4 py-3 text-left">{t('class')}</th>
              <th className="px-4 py-3 text-right">{t('totalDue')}</th>
              <th className="px-4 py-3 text-right">{t('amountPaid')}</th>
              <th className="px-4 py-3 text-right">{t('remaining')}</th>
              <th className="px-4 py-3 text-center">{t('status')}</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={6} className="p-8 text-center text-slate-400">{t('loading')}</td></tr>}
            
            {!loading && filteredData.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">{t('noDataReport')}</td></tr>
            )}

            {!loading && filteredData.map(s => (
              <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-semibold text-teal-950">{s.lastName} {s.firstName}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{s.matricule}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{s.className || '—'}</td>
                <td className="px-4 py-3 text-right font-medium text-slate-700">{s.net.toLocaleString()}</td>
                <td className="px-4 py-3 text-right text-emerald-600 font-semibold">{s.totalPaid.toLocaleString()}</td>
                <td className={`px-4 py-3 text-right font-bold ${s.remaining > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                  {s.remaining.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-center">
                  {s.isSolvent ? (
                    <span className="badge badge-green">{t('solvables')}</span>
                  ) : (
                    <span className="badge badge-red">{t('insolvables')}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}