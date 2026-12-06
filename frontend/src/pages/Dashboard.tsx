import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

type EvolutionPoint = {
  date: string;
  label: string;
  short: string;
  inscriptions: number;
  appreciations: number;
  demissions: number;
};

function getAlertColor(dueDate: string) {
  const days = Math.ceil((new Date(dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { bg: 'bg-red-500', text: 'text-red-600', bgLight: 'bg-red-50', border: 'border-red-300', label: `Expiré (${Math.abs(days)}j)` };
  if (days <= 2) return { bg: 'bg-red-500', text: 'text-red-600', bgLight: 'bg-red-50', border: 'border-red-200', label: `Dans ${days}j` };
  if (days <= 5) return { bg: 'bg-orange-500', text: 'text-orange-600', bgLight: 'bg-orange-50', border: 'border-orange-200', label: `Dans ${days}j` };
  if (days <= 10) return { bg: 'bg-amber-500', text: 'text-amber-600', bgLight: 'bg-amber-50', border: 'border-amber-200', label: `Dans ${days}j` };
  if (days <= 20) return { bg: 'bg-lime-500', text: 'text-lime-600', bgLight: 'bg-lime-50', border: 'border-lime-200', label: `Dans ${days}j` };
  return { bg: 'bg-emerald-500', text: 'text-emerald-600', bgLight: 'bg-emerald-50', border: 'border-emerald-200', label: `Dans ${days}j` };
}

export function Dashboard() {
  const { t } = useLanguage();
  const nav = useNavigate();
  const [stats, setStats] = useState({ students: 0, classes: 0, teachers: 0, alerts: 0 });
  const [alertsData, setAlertsData] = useState<any>({ expiredTransports: [], brokenPromises: [], upcomingPromises: [] });
  const [evolution, setEvolution] = useState<EvolutionPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(true);

  useEffect(() => {
    // Statistiques
    (async () => {
      try { const s = await api.get('/students?limit=1'); setStats(p => ({ ...p, students: s.data.total || 0 })); } catch {}
      try { const c = await api.get('/classes'); setStats(p => ({ ...p, classes: c.data.length || 0 })); } catch {}
      try { const tch = await api.get('/teachers'); setStats(p => ({ ...p, teachers: tch.data.length || 0 })); } catch {}
      try {
        const a = await api.get('/promises/alerts/all');
        setAlertsData(a.data);
        setStats(p => ({ ...p, alerts: a.data.total || 0 }));
      } catch {}
    })();

    // Vraies données du graphique
    api.get('/dashboard/evolution')
      .then(r => setEvolution(r.data))
      .catch(err => console.error('Erreur évolution:', err))
      .finally(() => setChartLoading(false));
  }, []);

  const allAlerts = [
    ...(alertsData.expiredTransports || []).map((a: any) => ({
      type: 'transport', typeLabel: '🚌 Transport', date: a.endDate,
      title: `${a.lastName} ${a.firstName}`, detail: `Matricule: ${a.matricule}`,
      action: 'Renouveler', actionPath: '/transport'
    })),
    ...(alertsData.brokenPromises || []).map((a: any) => ({
      type: 'promise', typeLabel: '📝 Promesse non tenue', date: a.dueDate,
      title: `${a.lastName} ${a.firstName}`, detail: `${Number(a.amount).toLocaleString()} FCFA attendus`,
      action: 'Voir', actionPath: '/promesses'
    })),
    ...(alertsData.upcomingPromises || []).map((a: any) => ({
      type: 'promise', typeLabel: '⏰ Promesse à venir', date: a.dueDate,
      title: `${a.lastName} ${a.firstName}`, detail: `${Number(a.amount).toLocaleString()} FCFA le ${new Date(a.dueDate).toLocaleDateString()}`,
      action: 'Voir', actionPath: '/promesses'
    })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 5);

  const maxChart = Math.max(
    1,
    ...evolution.map(e => Math.max(e.inscriptions, e.appreciations, e.demissions))
  ) + 2;

  const kpis = [
    { label: 'Élèves inscrits', value: stats.students, color: 'text-teal-700', bg: 'from-teal-500 to-teal-700', icon: '👨‍🎓' },
    { label: 'Classes', value: stats.classes, color: 'text-violet-600', bg: 'from-violet-500 to-violet-700', icon: '🏫' },
    { label: 'Enseignants', value: stats.teachers, color: 'text-blue-600', bg: 'from-blue-500 to-blue-700', icon: '👩‍🏫' },
    { label: 'Alertes actives', value: stats.alerts, color: stats.alerts > 0 ? 'text-rose-600' : 'text-emerald-600', bg: stats.alerts > 0 ? 'from-rose-500 to-rose-700' : 'from-emerald-500 to-emerald-700', icon: stats.alerts > 0 ? '🔔' : '✅' },
  ];

  const totalInscriptions = evolution.reduce((s, e) => s + e.inscriptions, 0);
  const totalAppreciations = evolution.reduce((s, e) => s + e.appreciations, 0);
  const totalDemissions = evolution.reduce((s, e) => s + e.demissions, 0);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-teal-950">{t('dashboardTitle')}</h1>
        <p className="text-sm text-slate-500">{t('dashboardSubtitle')}</p>
      </div>

      {/* KPI CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {kpis.map((k, i) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200 p-5 transition hover:shadow-md relative overflow-hidden group" style={{ animationDelay: `${i * 80}ms` }}>
            <div className={`absolute top-0 right-0 w-20 h-20 rounded-full -mr-8 -mt-8 bg-gradient-to-br ${k.bg} opacity-10 group-hover:opacity-20 transition`}></div>
            <div className="flex items-start justify-between relative">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">{k.label}</p>
                <p className={`text-4xl font-black mt-1.5 ${k.color}`}>{k.value}</p>
              </div>
              <div className="text-2xl">{k.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* GRAPHIQUE D'ÉVOLUTION - VRAIES DONNÉES */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
            <div>
              <h2 className="font-extrabold text-teal-950 text-base">📈 Évolution de l'école</h2>
              <p className="text-xs text-slate-500 mt-0.5">Activité des 14 derniers jours · Basée sur vos données</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-teal-500"></span><span className="text-xs font-semibold text-slate-600">Inscriptions</span></div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500"></span><span className="text-xs font-semibold text-slate-600">Appréciations</span></div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-rose-500"></span><span className="text-xs font-semibold text-slate-600">Démissions</span></div>
            </div>
          </div>

          {chartLoading ? (
            <div className="h-64 flex items-center justify-center text-slate-400">Chargement du graphique...</div>
          ) : evolution.every(e => e.inscriptions === 0 && e.appreciations === 0 && e.demissions === 0) ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-lg">
              <p className="text-4xl mb-2">📊</p>
              <p className="text-sm font-bold">Pas encore d'activité sur les 14 derniers jours</p>
              <p className="text-xs mt-1">Inscris des élèves et saisis des notes pour voir le graphique se remplir</p>
            </div>
          ) : (
            <div className="relative h-64 mt-4">
              <svg viewBox="0 0 700 260" className="w-full h-full" preserveAspectRatio="none">
                {[0, 1, 2, 3, 4].map(i => {
                  const y = 20 + (i * 220) / 4;
                  const val = Math.round(maxChart - (maxChart * i) / 4);
                  return (
                    <g key={i}>
                      <line x1="40" y1={y} x2="680" y2={y} stroke="#f1f5f9" strokeWidth="1" />
                      <text x="30" y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{val}</text>
                    </g>
                  );
                })}

                {[
                  { key: 'inscriptions', color: '#14b8a6', data: evolution.map(e => e.inscriptions) },
                  { key: 'appreciations', color: '#f59e0b', data: evolution.map(e => e.appreciations) },
                  { key: 'demissions', color: '#ef4444', data: evolution.map(e => e.demissions) },
                ].map((line) => {
                  const points = line.data.map((v, i) => ({
                    x: 40 + (i * 640) / (line.data.length - 1),
                    y: 20 + 220 - (v / maxChart) * 220,
                    v,
                  }));
                  const pathD = points.map((p, i) => (i === 0 ? 'M' : 'L') + p.x + ' ' + p.y).join(' ');
                  const areaD = pathD + ` L ${points[points.length - 1].x} 240 L ${points[0].x} 240 Z`;
                  
                  return (
                    <g key={line.key}>
                      <path d={areaD} fill={line.color} opacity="0.08" />
                      <path d={pathD} fill="none" stroke={line.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      {points.map((p, i) => (
                        <circle key={i} cx={p.x} cy={p.y} r="3" fill="white" stroke={line.color} strokeWidth="2">
                          <title>{`${line.key}: ${p.v}`}</title>
                        </circle>
                      ))}
                    </g>
                  );
                })}

                {evolution.map((e, i) => (
                  <text key={i} x={40 + (i * 640) / (evolution.length - 1)} y="252" textAnchor="middle" fontSize="9" fill="#64748b">
                    {e.short}
                  </text>
                ))}
              </svg>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
            <div className="text-center">
              <p className="text-xs text-slate-500">Total inscriptions</p>
              <p className="text-lg font-black text-teal-600">{totalInscriptions}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-500">Total appréciations</p>
              <p className="text-lg font-black text-amber-600">{totalAppreciations}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-500">Total démissions</p>
              <p className="text-lg font-black text-rose-600">{totalDemissions}</p>
            </div>
          </div>
        </div>

        {/* CENTRE DE NOTIFICATIONS */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-teal-950 text-base flex items-center gap-2">🔔 Centre de notifications</h2>
              <p className="text-xs text-slate-500 mt-0.5">{stats.alerts > 0 ? `${stats.alerts} alerte(s) à traiter` : 'Aucune alerte'}</p>
            </div>
            {stats.alerts > 0 && <span className="bg-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse">{stats.alerts}</span>}
          </div>

          <div className="flex-1 overflow-y-auto" style={{ maxHeight: '420px' }}>
            {allAlerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <div className="text-5xl mb-3">✅</div>
                <p className="text-sm font-bold text-emerald-600">Tout est à jour</p>
                <p className="text-xs text-slate-500 mt-1">Aucune alerte pour le moment</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {allAlerts.map((a, i) => {
                  const colors = getAlertColor(a.date);
                  return (
                    <div key={i} className={`p-3 hover:bg-slate-50 transition border-l-4 ${colors.border} ${colors.bgLight}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`w-2 h-2 rounded-full ${colors.bg} animate-pulse`}></span>
                            <p className="text-xs font-bold text-slate-700">{a.typeLabel}</p>
                          </div>
                          <p className="text-sm font-semibold text-teal-950 truncate">{a.title}</p>
                          <p className="text-xs text-slate-500 truncate">{a.detail}</p>
                        </div>
                        <div className="text-right flex-none">
                          <p className={`text-xs font-bold ${colors.text}`}>{colors.label}</p>
                          <button onClick={() => nav(a.actionPath)} className="text-[11px] text-teal-600 hover:text-teal-800 font-semibold hover:underline mt-1">{a.action} →</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {allAlerts.length > 0 && (
            <div className="p-3 border-t border-slate-100 bg-slate-50">
              <button onClick={() => nav('/alerts')} className="w-full text-center text-sm font-bold text-teal-700 hover:text-teal-900 py-2">Voir toutes les alertes →</button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-4">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Légende des couleurs d'alerte</p>
        <div className="flex flex-wrap gap-3">
          {[
            { color: 'bg-red-500', label: 'Expiré ou < 2 jours' },
            { color: 'bg-orange-500', label: '2 à 5 jours' },
            { color: 'bg-amber-500', label: '5 à 10 jours' },
            { color: 'bg-lime-500', label: '10 à 20 jours' },
            { color: 'bg-emerald-500', label: 'Plus de 20 jours' },
          ].map((l, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-full ${l.color}`}></span>
              <span className="text-xs text-slate-600 font-medium">{l.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}