import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';
import { BulletinTemplate1 } from '../components/bulletins/BulletinTemplate1';
import { BulletinTemplate2 } from '../components/bulletins/BulletinTemplate2';
import { BulletinTemplate3 } from '../components/bulletins/BulletinTemplate3';

export function BulletinPrint() {
  const { studentId } = useParams();
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const { t } = useLanguage();
  const term = searchParams.get('term') || 'SEQUENCE 1';
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [template, setTemplate] = useState(1);

  useEffect(() => {
    api.get(`/reports/bulletin/${studentId}?term=${term}`)
      .then(res => {
        setData(res.data);
        setTemplate(res.data.student.bulletinTemplate || 1);
      })
      .catch(err => {
        // On affiche l'erreur exacte au lieu de "Introuvable"
        setError(err.response?.data?.error || err.message);
      })
      .finally(() => setLoading(false));
  }, [studentId, term]);

  const changeTemplate = async (newTemplate: number) => {
    setTemplate(newTemplate);
    try { await api.put(`/students/${studentId}/template`, { templateId: newTemplate }); } 
    catch (err) { console.error(err); }
  };

  if (loading) return <div className="p-6 text-center">Chargement...</div>;
  
  if (error) return (
    <div className="p-10 max-w-xl mx-auto text-center mt-20">
      <div className="text-6xl mb-4">⚠️</div>
      <h2 className="text-xl font-bold text-rose-600 mb-2">Erreur de génération</h2>
      <p className="bg-rose-50 text-rose-700 p-4 rounded-lg text-sm font-mono">{error}</p>
      <button onClick={() => nav('/notes/bulletins')} className="mt-6 text-teal-700 font-semibold hover:underline">
        ← Retour aux bulletins
      </button>
    </div>
  );

  if (!data) return <div className="p-6 text-center text-slate-500">Aucune donnée.</div>;

  return (
    <>
      <div className="no-print bg-white border-b border-slate-200 p-4 sticky top-0 z-20">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <button onClick={() => nav('/notes/bulletins')} className="text-slate-600 hover:text-teal-700 font-semibold text-sm">
            ← Retour aux bulletins
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Modèle :</span>
            <select value={template} onChange={e => changeTemplate(Number(e.target.value))} className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-semibold outline-none focus:border-teal-500">
              <option value={1}>📄 Classique</option>
              <option value={2}>🏛️ Officiel</option>
              <option value={3}>🎨 Moderne</option>
            </select>
            <button onClick={() => window.print()} className="bg-teal-700 hover:bg-teal-800 text-white font-bold px-5 py-2 rounded-lg text-sm">
              🖨️ Imprimer
            </button>
          </div>
        </div>
      </div>

      <div className="print-area bg-white">
        {template === 1 && <BulletinTemplate1 data={data} />}
        {template === 2 && <BulletinTemplate2 data={data} />}
        {template === 3 && <BulletinTemplate3 data={data} />}
      </div>
    </>
  );
}