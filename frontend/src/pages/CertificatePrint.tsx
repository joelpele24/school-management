import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

export function CertificatePrint() {
  const { studentId } = useParams();
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const type = searchParams.get('type') || 'certificat';

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [template, setTemplate] = useState<'floral' | 'classic' | 'festive'>('floral');

  useEffect(() => {
    api.get(`/documents/certificate/${studentId}?type=${type}`)
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [studentId, type]);

  const downloadWord = () => {
    if (!data) return;
    const s = data.school;
    const bg = template === 'floral' ? s.certFloral : template === 'classic' ? s.certClassic : s.certFestive;
    if (!bg) { alert('Aucune image pour ce modèle.'); return; }

    const isHonor = data.type === 'honneur';
    const title = isHonor ? "TABLEAU D'HONNEUR" : "CERTIFICAT DE SCOLARITÉ";
    const top = s.certTextTop || 15;
    const left = s.certTextLeft || 20;
    const width = s.certTextWidth || 60;
    const size = s.certTextSize || 14;
    const titleSize = s.certTitleSize || 24;
    const textColor = s.certTextColor || '#111827';
    const accentColor = s.certAccentColor || '#ea580c';

    const html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset="utf-8">
        <style>
          @page { size: A4 landscape; margin: 0; }
          body { margin: 0; font-family: Georgia, serif; }
          .page { position: relative; width: 29.7cm; height: 21cm; overflow: hidden; }
          .bg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: -1; }
          .overlay { position: absolute; top: ${top}%; left: ${left}%; width: ${width}%; text-align: center; color: ${textColor}; }
          .title { font-size: ${titleSize}pt; font-weight: bold; margin-bottom: 20px; color: ${textColor}; }
          .name { font-size: ${size * 2.2}pt; font-weight: bold; margin: 15px 0; color: ${textColor}; }
          .accent { color: ${accentColor}; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="page">
          <img src="${bg}" class="bg" />
          <div class="overlay">
            <div class="title">${title}</div>
            <div style="font-size:${size}pt;">Nous certifions que</div>
            <div class="name">${data.student.lastName} ${data.student.firstName}</div>
            <div style="font-size:${size}pt;"><b>Matricule :</b> ${data.student.matricule} · <b>Classe :</b> ${data.student.className}</div>
            ${isHonor ? `
              <div style="font-size:${size}pt; margin-top:20px;">a obtenu une moyenne générale de</div>
              <div class="accent" style="font-size:${size * 2}pt;">${data.average?.toFixed(2)} / 20</div>
              <div style="font-size:${size}pt;">et se classe <b>${data.rank}ᵉ</b> sur <b>${data.totalStudents}</b> élèves</div>
            ` : `
              <div style="font-size:${size}pt; margin-top:20px;">est régulièrement inscrit(e) pour l'année scolaire 2026-2027</div>
            `}
          </div>
        </div>
      </body></html>
    `;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Certificat_${data.student.lastName}.doc`;
    link.click();
  };

  if (loading) return <div className="p-6 text-center">Chargement...</div>;
  if (!data) return null;

  const s = data.school;
  const bgImage = template === 'floral' ? s.certFloral : template === 'classic' ? s.certClassic : s.certFestive;
  const isHonor = data.type === 'honneur';
  const top = s.certTextTop || 15;
  const left = s.certTextLeft || 20;
  const width = s.certTextWidth || 60;
  const size = s.certTextSize || 14;
  const titleSize = s.certTitleSize || 24;
  const textColor = s.certTextColor || '#111827';
  const accentColor = s.certAccentColor || '#ea580c';

  return (
    <>
      <div className="no-print bg-white border-b p-4 flex justify-between flex-wrap gap-2 sticky top-0 z-20">
        <button onClick={() => nav('/documents/certificat')} className="text-slate-600 font-semibold text-sm">← Retour</button>
        <div className="flex gap-2 flex-wrap">
          <select value={template} onChange={e => setTemplate(e.target.value as any)} className="border rounded-lg px-3 py-1.5 text-sm font-semibold">
            <option value="floral">🌸 Floral</option>
            <option value="classic">🏆 Classique</option>
            <option value="festive">🎉 Festif</option>
          </select>
          <button onClick={downloadWord} className="bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-sm">📄 Word</button>
          <button onClick={() => window.print()} className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg text-sm">🖨️ PDF</button>
        </div>
      </div>

      <div className="print-area bg-white flex justify-center p-4">
        {bgImage ? (
          <div style={{ position: 'relative', width: '100%', maxWidth: '1100px', aspectRatio: '297 / 210' }}>
            <img src={bgImage} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
            <div style={{ 
              position: 'absolute', top: `${top}%`, left: `${left}%`, width: `${width}%`, 
              textAlign: 'center', fontFamily: 'Georgia, serif', color: textColor 
            }}>
              <div style={{ fontSize: `${titleSize * 0.6}pt`, fontWeight: 'bold', marginBottom: '15px' }}>
                {isHonor ? "TABLEAU D'HONNEUR" : "CERTIFICAT DE SCOLARITÉ"}
              </div>
              <div style={{ fontSize: `${size * 0.6}pt` }}>Nous certifions que</div>
              <div style={{ fontSize: `${size * 1.4}pt`, fontWeight: 'bold', margin: '10px 0' }}>
                {data.student.lastName} {data.student.firstName}
              </div>
              <div style={{ fontSize: `${size * 0.6}pt` }}>
                <strong>Matricule :</strong> {data.student.matricule} · <strong>Classe :</strong> {data.student.className}
              </div>
              {isHonor ? (
                <>
                  <div style={{ fontSize: `${size * 0.6}pt`, marginTop: '15px' }}>a obtenu une moyenne de</div>
                  <div style={{ fontSize: `${size * 1.3}pt`, fontWeight: 'bold', color: accentColor, margin: '5px 0' }}>
                    {data.average?.toFixed(2)} / 20
                  </div>
                  <div style={{ fontSize: `${size * 0.6}pt` }}>
                    et se classe <strong>{data.rank}ᵉ</strong> sur <strong>{data.totalStudents}</strong> élèves
                  </div>
                </>
              ) : (
                <div style={{ fontSize: `${size * 0.6}pt`, marginTop: '15px' }}>
                  est régulièrement inscrit(e) dans notre établissement<br/>pour l'année scolaire 2026-2027
                </div>
              )}
            </div>
          </div>
        ) : (
         <div className="p-10 text-center text-slate-500">Aucune image configurée. Va dans Administration &gt; École.</div>
        )}
      </div>
    </>
  );
}