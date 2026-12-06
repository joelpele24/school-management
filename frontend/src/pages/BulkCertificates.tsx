import { useEffect, useState } from 'react';
import { api } from '../api';

export function BulkCertificates() {
  const [data, setData] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(20);
  const [template, setTemplate] = useState<'floral' | 'classic' | 'festive'>('floral');

  useEffect(() => {
    Promise.all([api.get('/school'), api.get('/reports/financial')])
      .then(([resSchool, resStudents]) => {
        setData(resSchool.data);
        // On va chercher les moyennes de tous les élèves
        // Pour simplifier, on récupère tous les élèves
        api.get('/students?limit=500').then(r => {
          setStudents(r.data.items);
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const printAll = () => {
    window.print();
  };

  if (loading) return <div className="p-6 text-center">Chargement...</div>;
  if (!data) return null;

  const bg = template === 'floral' ? data.certFloral : template === 'classic' ? data.certClassic : data.certFestive;
  const top = data.certTextTop || 15;
  const left = data.certTextLeft || 20;
  const width = data.certTextWidth || 60;
  const size = data.certTextSize || 14;
  const titleSize = data.certTitleSize || 24;
  const textColor = data.certTextColor || '#111827';
  const accentColor = data.certAccentColor || '#ea580c';

  const toPrint = students.slice(0, limit);

  return (
    <>
      <div className="no-print p-6 bg-white border-b sticky top-0 z-20">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-teal-950">🖨️ Impression en masse</h1>
            <p className="text-sm text-slate-500">Imprimer les tableaux d'honneur pour plusieurs élèves.</p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <label className="text-xs font-bold text-slate-600">Modèle :</label>
            <select value={template} onChange={e => setTemplate(e.target.value as any)} className="border rounded-lg px-3 py-1.5 text-sm font-semibold">
              <option value="floral">🌸 Floral</option>
              <option value="classic">🏆 Classique</option>
              <option value="festive">🎉 Festif</option>
            </select>
            <label className="text-xs font-bold text-slate-600 ml-4">Nombre d'élèves :</label>
            <input type="number" value={limit} onChange={e => setLimit(Number(e.target.value))} min={1} max={500} className="border rounded-lg px-3 py-1.5 text-sm w-20" />
            <button onClick={printAll} className="bg-teal-700 text-white font-bold px-5 py-2 rounded-lg text-sm">
              🖨️ Imprimer ({toPrint.length})
            </button>
          </div>
        </div>
      </div>

      <div className="print-area">
        {!bg ? (
          <div className="p-10 text-center text-slate-500">Aucune image configurée pour ce modèle.</div>
        ) : (
          toPrint.map((student, i) => (
            <div key={student.id} style={{ 
              position: 'relative', 
              width: '100%', 
              aspectRatio: '297 / 210',
              pageBreakAfter: 'always',
              marginBottom: '2rem'
            }}>
              <img src={bg} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
              <div style={{ 
                position: 'absolute', top: `${top}%`, left: `${left}%`, width: `${width}%`, 
                textAlign: 'center', fontFamily: 'Georgia, serif', color: textColor 
              }}>
                <div style={{ fontSize: `${titleSize * 0.6}pt`, fontWeight: 'bold', marginBottom: '15px' }}>
                  TABLEAU D'HONNEUR
                </div>
                <div style={{ fontSize: `${size * 0.6}pt` }}>Décerné à</div>
                <div style={{ fontSize: `${size * 1.4}pt`, fontWeight: 'bold', margin: '10px 0' }}>
                  {student.lastName} {student.firstName}
                </div>
                <div style={{ fontSize: `${size * 0.6}pt` }}>
                  <strong>Matricule :</strong> {student.matricule} · <strong>Classe :</strong> {student.class?.name || '—'}
                </div>
                <div style={{ fontSize: `${size * 0.6}pt`, marginTop: '15px' }}>
                  pour son excellent travail au cours de l'année scolaire
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 0; }
          .no-print { display: none !important; }
          .print-area { display: block !important; }
        }
      `}</style>
    </>
  );
}