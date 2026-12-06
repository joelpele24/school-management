import { useEffect, useState } from 'react';
import { api } from '../api';

export function Receipt({ paymentId, onClose }: { paymentId: string, onClose: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/payments/${paymentId}/receipt`)
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [paymentId]);

  const printReceipt = () => {
    if (!data) return;
    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Reçu ${data.reference}</title>
          <style>
            * { box-sizing: border-box; }
            @page { size: A5; margin: 8mm; }
            body { font-family: 'Arial', sans-serif; font-size: 10px; color: #0f172a; margin: 0; padding: 0; }
            .container { padding: 12px; border: 2px solid #006677; border-radius: 6px; }
            
            .header { text-align: center; border-bottom: 2px solid #006677; padding-bottom: 8px; margin-bottom: 8px; }
            .header img { max-height: 45px; margin-bottom: 4px; }
            .header h1 { color: #006677; margin: 2px 0; font-size: 16px; letter-spacing: 1px; }
            .header .subtitle { color: #64748b; font-size: 9px; margin: 1px 0; }
            
            .title-row { text-align: center; background: #006677; color: white; padding: 6px; margin: 8px 0; border-radius: 4px; }
            .title-row h2 { margin: 0; font-size: 13px; letter-spacing: 2px; }
            .title-row .number { font-family: monospace; font-size: 10px; margin-top: 2px; opacity: 0.9; }
            
            .section { margin-bottom: 8px; }
            .section-title { background: #f0f9ff; color: #006677; padding: 4px 8px; font-size: 9px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; border-left: 3px solid #006677; margin-bottom: 5px; }
            
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 12px; font-size: 9.5px; }
            .info-row { display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px dotted #cbd5e1; }
            .info-row .label { color: #64748b; }
            .info-row .value { font-weight: bold; color: #0f172a; }
            
            table { width: 100%; border-collapse: collapse; margin: 5px 0; font-size: 9.5px; }
            th { background: #006677; color: white; padding: 5px 6px; text-align: left; font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.5px; }
            th.amount-col, td.amount-col { text-align: right; }
            td { padding: 4px 6px; border-bottom: 1px solid #e2e8f0; }
            tr.total td { background: #006677; color: white; font-weight: bold; font-size: 11px; padding: 6px; border: none; }
            
            .badge { display: inline-block; padding: 1px 5px; border-radius: 3px; font-size: 8px; font-weight: bold; }
            .badge-priority { background: #ede9fe; color: #5b21b6; }
            .badge-apart { background: #fef3c7; color: #92400e; }
            .badge-tuition { background: #ccfbf1; color: #115e59; }
            .badge-credit { background: #d1fae5; color: #065f46; }
            
            .summary { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5px; margin-top: 6px; }
            .summary-card { padding: 6px; border-radius: 4px; text-align: center; }
            .summary-card .label { font-size: 8px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; font-weight: bold; }
            .summary-card .value { font-size: 12px; font-weight: bold; }
            .summary-tuition { background: #ccfbf1; color: #115e59; }
            .summary-apart { background: #fef3c7; color: #92400e; }
            .summary-credit { background: #d1fae5; color: #065f46; }
            
            .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 15px; padding-top: 8px; border-top: 1px dashed #94a3b8; }
            .qr { width: 55px; height: 55px; border: 1px solid #cbd5e1; display: flex; align-items: center; justify-content: center; font-size: 7px; color: #64748b; text-align: center; border-radius: 4px; }
            .signature { text-align: center; font-size: 9px; color: #475569; }
            .signature .line { border-top: 1px solid #475569; width: 130px; margin-top: 30px; padding-top: 3px; font-size: 8px; }
            
            .mention { text-align: center; font-size: 7.5px; color: #64748b; margin-top: 8px; font-style: italic; }
            .mention strong { color: #006677; }
          </style>
        </head>
        <body>
          <div class="container">
            
            <div class="header">
              ${data.schoolLogo ? `<img src="${data.schoolLogo}" />` : ''}
              <h1>${data.schoolName || 'École Primaire'}</h1>
              <p class="subtitle">${data.schoolAddress || ''}</p>
              ${data.schoolPhone ? `<p class="subtitle">Tél : ${data.schoolPhone}</p>` : ''}
              <p class="subtitle">Année Scolaire 2026-2027</p>
            </div>
            
            <div class="title-row">
              <h2>REÇU DE VERSEMENT</h2>
              <div class="number">N° ${data.reference}</div>
            </div>
            
            <div class="section">
              <div class="section-title">Informations de l'élève</div>
              <div class="info-grid">
                <div class="info-row"><span class="label">Nom & Prénom</span><span class="value">${data.lastName} ${data.firstName}</span></div>
                <div class="info-row"><span class="label">Matricule</span><span class="value">${data.matricule}</span></div>
                <div class="info-row"><span class="label">Classe</span><span class="value">${data.className || '—'}</span></div>
                <div class="info-row"><span class="label">Date du paiement</span><span class="value">${new Date(data.createdAt).toLocaleDateString('fr-FR')}</span></div>
              </div>
            </div>
            
            <div class="section">
              <div class="section-title">Détail du versement</div>
              <table>
                <thead>
                  <tr>
                    <th>Désignation</th>
                    <th style="width: 70px;">Catégorie</th>
                    <th class="amount-col" style="width: 70px;">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.details.map((d: any) => {
                    let badgeClass = 'badge-tuition';
                    if (d.label.includes('CREDIT')) badgeClass = 'badge-credit';
                    else if (['TRANSPORT', 'CANTINE', 'FOURNITURES', 'ACTIVITES'].includes(d.label)) badgeClass = 'badge-apart';
                    else if (['TENUE DE SPORT'].includes(d.label)) badgeClass = 'badge-priority';
                    return `
                      <tr>
                        <td>${d.label}</td>
                        <td><span class="badge ${badgeClass}">${d.label.includes('CREDIT') ? 'Crédit' : ['TRANSPORT', 'CANTINE', 'FOURNITURES', 'ACTIVITES'].includes(d.label) ? 'À part' : 'Scolarité'}</span></td>
                        <td class="amount-col">${Number(d.amount).toLocaleString('fr-FR')} F</td>
                      </tr>
                    `;
                  }).join('')}
                  <tr class="total">
                    <td colspan="2">TOTAL VERSÉ</td>
                    <td class="amount-col">${Number(data.amount).toLocaleString('fr-FR')} F</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div class="section">
              <div class="section-title">Mode de paiement</div>
              <div class="info-grid">
                <div class="info-row"><span class="label">Mode</span><span class="value">${data.method === 'CASH' ? '💵 Espèces' : data.method === 'MOBILE_MONEY' ? '📱 Mobile Money' : data.method === 'BANK_TRANSFER' ? '🏦 Virement' : '📝 Chèque'}</span></div>
                <div class="info-row"><span class="label">Statut</span><span class="value">${data.status === 'PAID' ? '✅ Payé' : '⏳ En attente'}</span></div>
              </div>
            </div>
            
            <div class="footer">
              <div class="qr">QR<br/>Vérif.</div>
              <div class="signature">
                <div class="line">Cachet & Signature<br/>Le Directeur / Économe</div>
              </div>
            </div>
            
            <div class="mention">
              Ce reçu fait foi de paiement. Conservez-le précieusement.<br/>
              <strong>Merci de votre confiance !</strong> · Généré le ${new Date().toLocaleString('fr-FR')}
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col">
        
        <div className="px-5 py-3 border-b flex justify-between items-center bg-teal-50 flex-none">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧾</span>
            <div>
              <h2 className="font-extrabold text-teal-950">Reçu de versement</h2>
              <p className="text-[11px] text-teal-700">École Primaire · 2026-2027</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl">✕</button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-400">Chargement...</div>
        ) : !data ? (
          <div className="p-10 text-center text-rose-500">Reçu introuvable</div>
        ) : (
          <>
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              
              {/* EN-TÊTE ÉCOLE */}
              <div className="text-center pb-3 border-b-2 border-teal-700">
                {data.schoolLogo && <img src={data.schoolLogo} alt="logo" className="h-12 mx-auto mb-2 object-contain" />}
                <p className="font-extrabold text-teal-950 text-base">{data.schoolName || 'École Primaire'}</p>
                <p className="text-[10px] text-slate-500">{data.schoolAddress}</p>
                {data.schoolPhone && <p className="text-[10px] text-slate-500">Tél : {data.schoolPhone}</p>}
                <p className="text-[10px] text-slate-500 mt-1">Année Scolaire 2026-2027</p>
              </div>

              {/* NUMÉRO + TITRE */}
              <div className="bg-teal-700 text-white text-center py-2 rounded-lg">
                <p className="text-sm font-extrabold tracking-widest uppercase">Reçu de versement</p>
                <p className="font-mono text-xs opacity-90">N° {data.reference}</p>
              </div>

              {/* INFOS ÉLÈVE */}
              <div>
                <p className="text-[10px] font-bold text-teal-700 uppercase tracking-wider mb-2 border-l-4 border-teal-700 pl-2">Informations de l'élève</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs bg-slate-50 rounded-lg p-3">
                  <div className="flex justify-between border-b border-dotted border-slate-300 py-1 col-span-2">
                    <span className="text-slate-500">Nom & Prénom</span>
                    <span className="font-bold text-slate-900">{data.lastName} {data.firstName}</span>
                  </div>
                  <div className="flex justify-between border-b border-dotted border-slate-300 py-1">
                    <span className="text-slate-500">Matricule</span>
                    <span className="font-mono font-bold text-slate-900">{data.matricule}</span>
                  </div>
                  <div className="flex justify-between border-b border-dotted border-slate-300 py-1">
                    <span className="text-slate-500">Classe</span>
                    <span className="font-bold text-slate-900">{data.className || '—'}</span>
                  </div>
                  <div className="flex justify-between border-b border-dotted border-slate-300 py-1">
                    <span className="text-slate-500">Date</span>
                    <span className="font-bold text-slate-900">{new Date(data.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="flex justify-between border-b border-dotted border-slate-300 py-1">
                    <span className="text-slate-500">Mode</span>
                    <span className="font-bold text-slate-900">
                      {data.method === 'CASH' ? '💵 Espèces' : data.method === 'MOBILE_MONEY' ? '📱 Mobile Money' : data.method === 'BANK_TRANSFER' ? '🏦 Virement' : '📝 Chèque'}
                    </span>
                  </div>
                </div>
              </div>

              {/* VENTILATION DÉTAILLÉE */}
              <div>
                <p className="text-[10px] font-bold text-teal-700 uppercase tracking-wider mb-2 border-l-4 border-teal-700 pl-2">Détail du versement</p>
                <div className="border border-slate-300 rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-teal-800 text-white">
                      <tr>
                        <th className="px-2 py-1.5 text-left text-[10px] uppercase">Désignation</th>
                        <th className="px-2 py-1.5 text-center text-[10px] uppercase">Catégorie</th>
                        <th className="px-2 py-1.5 text-right text-[10px] uppercase">Montant</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.details.map((d: any, i: number) => {
                        let badgeColor = 'bg-teal-100 text-teal-800';
                        let badgeLabel = 'Scolarité';
                        if (d.label.includes('CREDIT')) { badgeColor = 'bg-emerald-100 text-emerald-800'; badgeLabel = 'Crédit'; }
                        else if (['TRANSPORT', 'CANTINE', 'FOURNITURES', 'ACTIVITES'].includes(d.label)) { badgeColor = 'bg-amber-100 text-amber-800'; badgeLabel = 'À part'; }
                        else if (['TENUE DE SPORT'].includes(d.label)) { badgeColor = 'bg-purple-100 text-purple-800'; badgeLabel = 'Prioritaire'; }
                        return (
                          <tr key={i} className="border-t border-slate-200">
                            <td className="px-2 py-1.5 font-semibold text-slate-800">{d.label}</td>
                            <td className="px-2 py-1.5 text-center">
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${badgeColor}`}>{badgeLabel}</span>
                            </td>
                            <td className="px-2 py-1.5 text-right font-bold text-slate-900">{Number(d.amount).toLocaleString('fr-FR')} F</td>
                          </tr>
                        );
                      })}
                      <tr className="bg-teal-800 text-white">
                        <td colSpan={2} className="px-2 py-2 font-extrabold">TOTAL VERSÉ</td>
                        <td className="px-2 py-2 text-right font-extrabold text-sm">{Number(data.amount).toLocaleString('fr-FR')} F</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SIGNATURE */}
              <div className="flex justify-between items-end pt-4 border-t border-dashed border-slate-300">
                <div className="border border-slate-300 rounded p-2 w-16 h-16 flex items-center justify-center text-[8px] text-slate-400 text-center">
                  QR<br/>Vérification
                </div>
                <div className="text-center">
                  <p className="text-[9px] text-slate-500 mb-8">Le Directeur / Économe</p>
                  <div className="border-t border-slate-400 w-32 pt-1">
                    <p className="text-[8px] text-slate-500">Cachet & Signature</p>
                  </div>
                </div>
              </div>

              <p className="text-center text-[9px] text-slate-500 italic pt-2 border-t border-dashed border-slate-300">
                Ce reçu fait foi de paiement. Conservez-le précieusement.<br/>
                <strong className="text-teal-700">Merci de votre confiance !</strong>
              </p>
            </div>

            <div className="px-5 py-3 border-t bg-slate-50 flex justify-end gap-2 flex-none">
              <button onClick={onClose} className="px-4 py-2 border rounded-lg text-sm">Fermer</button>
              <button onClick={printReceipt} className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-bold">
                🖨️ Imprimer / PDF
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}