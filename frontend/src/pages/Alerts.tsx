import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export function Alerts() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get('/promises/alerts/all').then(r => setData(r.data)).catch(console.error);
  }, []);

  if (!data) return <div className="p-6 text-center">Chargement...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-extrabold text-teal-950 mb-6">🔔 Centre d'alertes</h1>

      {/* Transports expirés */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4">
        <div className="bg-rose-50 px-5 py-3 border-b border-rose-100">
          <h2 className="font-extrabold text-rose-900 text-sm uppercase">🚌 Transports expirés ou bientôt expirés ({data.expiredTransports.length})</h2>
        </div>
        <div className="p-4">
          {data.expiredTransports.length === 0 ? (
            <p className="text-sm text-slate-400">✓ Aucun transport en alerte</p>
          ) : (
            <ul className="space-y-2">
              {data.expiredTransports.map((t: any) => (
                <li key={t.id} className="flex justify-between items-center p-2 rounded-lg bg-rose-50/50">
                  <div>
                    <p className="font-semibold text-sm">{t.lastName} {t.firstName}</p>
                    <p className="text-xs text-slate-500">{t.matricule} · Expire le {new Date(t.endDate).toLocaleDateString()}</p>
                  </div>
                  <Link to="/transport" className="text-teal-700 text-xs font-bold hover:underline">Renouveler →</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Promesses non tenues */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4">
        <div className="bg-amber-50 px-5 py-3 border-b border-amber-100">
          <h2 className="font-extrabold text-amber-900 text-sm uppercase">📝 Promesses non tenues ({data.brokenPromises.length})</h2>
        </div>
        <div className="p-4">
          {data.brokenPromises.length === 0 ? (
            <p className="text-sm text-slate-400">✓ Aucune promesse en retard</p>
          ) : (
            <ul className="space-y-2">
              {data.brokenPromises.map((p: any) => (
                <li key={p.id} className="flex justify-between items-center p-2 rounded-lg bg-amber-50/50">
                  <div>
                    <p className="font-semibold text-sm">{p.lastName} {p.firstName}</p>
                    <p className="text-xs text-slate-500">{p.matricule} · {Number(p.amount).toLocaleString()} FCFA promis pour le {new Date(p.dueDate).toLocaleDateString()}</p>
                  </div>
                  <Link to="/promesses" className="text-teal-700 text-xs font-bold hover:underline">Voir →</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Promesses à venir */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="bg-blue-50 px-5 py-3 border-b border-blue-100">
          <h2 className="font-extrabold text-blue-900 text-sm uppercase">⏰ Promesses à venir dans 7 jours ({data.upcomingPromises.length})</h2>
        </div>
        <div className="p-4">
          {data.upcomingPromises.length === 0 ? (
            <p className="text-sm text-slate-400">Aucune promesse à venir</p>
          ) : (
            <ul className="space-y-2">
              {data.upcomingPromises.map((p: any) => (
                <li key={p.id} className="flex justify-between items-center p-2 rounded-lg bg-blue-50/50">
                  <div>
                    <p className="font-semibold text-sm">{p.lastName} {p.firstName}</p>
                    <p className="text-xs text-slate-500">{Number(p.amount).toLocaleString()} FCFA prévus le {new Date(p.dueDate).toLocaleDateString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}