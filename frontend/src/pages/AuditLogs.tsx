import { useEffect, useState } from 'react';
import { api } from '../api';

const ACTION_LABELS: Record<string, { label: string, color: string, icon: string }> = {
  'DELETE_STUDENT': { label: 'Suppression élève', color: 'bg-red-100 text-red-700 border-red-300', icon: '🗑️' },
  'UPDATE_STUDENT': { label: 'Modification élève', color: 'bg-amber-100 text-amber-700 border-amber-300', icon: '✏️' },
  'DELETE_TEACHER': { label: 'Suppression enseignant', color: 'bg-red-100 text-red-700 border-red-300', icon: '🗑️' },
  'UPDATE_TEACHER': { label: 'Modification enseignant', color: 'bg-amber-100 text-amber-700 border-amber-300', icon: '✏️' },
  'DELETE_PAYMENT': { label: 'Suppression paiement', color: 'bg-red-100 text-red-700 border-red-300', icon: '💸' },
  'DELETE_TRANSPORT': { label: 'Suppression transport', color: 'bg-red-100 text-red-700 border-red-300', icon: '🚌' },
  'DELETE_PROMISE': { label: 'Suppression promesse', color: 'bg-red-100 text-red-700 border-red-300', icon: '📝' },
  'DELETE_GRADE': { label: 'Suppression note', color: 'bg-red-100 text-red-700 border-red-300', icon: '📊' },
  'UPDATE_GRADE': { label: 'Modification note', color: 'bg-amber-100 text-amber-700 border-amber-300', icon: '📊' },
};

function groupByDay(logs: any[]) {
  const groups: Record<string, any[]> = {};
  logs.forEach(log => {
    const day = new Date(log.createdAt).toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
    if (!groups[day]) groups[day] = [];
    groups[day].push(log);
  });
  return groups;
}

export function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ total: 0, deletions: 0, updates: 0, deletionsToday: 0, updatesToday: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [filterEntity, setFilterEntity] = useState('');

  useEffect(() => {
    api.get('/audit-logs/stats').then(r => setStats(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    const tm = setTimeout(() => {
      setLoading(true);
      api.get('/audit-logs', { params: { search, action: filterAction, entity: filterEntity } })
        .then(r => setLogs(r.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(tm);
  }, [search, filterAction, filterEntity]);

  const grouped = groupByDay(logs);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-teal-950">🔍 Journal d'audit</h1>
        <p className="text-sm text-slate-500">Traçabilité complète des suppressions et modifications</p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-[10px] font-bold uppercase text-slate-400">Total actions</p>
          <p className="text-2xl font-black text-slate-800">{stats.total || 0}</p>
        </div>
        <div className="bg-white rounded-xl border border-red-200 p-4">
          <p className="text-[10px] font-bold uppercase text-red-500">Suppressions</p>
          <p className="text-2xl font-black text-red-600">{stats.deletions || 0}</p>
          <p className="text-[10px] text-slate-400">{stats.deletionsToday || 0} aujourd'hui</p>
        </div>
        <div className="bg-white rounded-xl border border-amber-200 p-4">
          <p className="text-[10px] font-bold uppercase text-amber-500">Modifications</p>
          <p className="text-2xl font-black text-amber-600">{stats.updates || 0}</p>
          <p className="text-[10px] text-slate-400">{stats.updatesToday || 0} aujourd'hui</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-[10px] font-bold uppercase text-slate-400">Aujourd'hui</p>
          <p className="text-2xl font-black text-teal-700">{(stats.deletionsToday || 0) + (stats.updatesToday || 0)}</p>
        </div>
      </div>

      {/* FILTRES */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input type="text" placeholder="Rechercher..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 text-sm outline-none focus:border-teal-500" />
        </div>
        <select value={filterAction} onChange={e => setFilterAction(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
          <option value="">Toutes les actions</option>
          <option value="DELETE_STUDENT">Suppressions élèves</option>
          <option value="UPDATE_STUDENT">Modifications élèves</option>
          <option value="DELETE_TEACHER">Suppressions enseignants</option>
          <option value="DELETE_PAYMENT">Suppressions paiements</option>
          <option value="DELETE_TRANSPORT">Suppressions transports</option>
        </select>
        <select value={filterEntity} onChange={e => setFilterEntity(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
          <option value="">Toutes les entités</option>
          <option value="Student">Élèves</option>
          <option value="Teacher">Enseignants</option>
          <option value="Payment">Paiements</option>
          <option value="Transport">Transport</option>
        </select>
      </div>

      {/* TIMELINE */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">Chargement...</div>
      ) : logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="text-5xl mb-3">📋</div>
          <p className="font-bold text-slate-700">Aucune activité enregistrée</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([day, dayLogs]) => (
            <div key={day}>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-px flex-1 bg-slate-200"></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{day}</p>
                <div className="h-px flex-1 bg-slate-200"></div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                {dayLogs.map((log: any) => {
                  const cfg = ACTION_LABELS[log.action] || { label: log.action, color: 'bg-slate-100 text-slate-700', icon: '📌' };
                  const time = new Date(log.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                  const hasDetails = log.metadata && ['DELETE_STUDENT'].includes(log.action);
                  return (
                    <div key={log.id} className="p-4 hover:bg-slate-50 transition">
                      <div className="flex flex-col md:flex-row md:items-center gap-3">
                        <div className="flex items-center gap-2 md:w-24 flex-none">
                          <span className="text-xl">{cfg.icon}</span>
                          <span className="font-mono text-xs font-bold text-slate-500">{time}</span>
                        </div>
                        
                        <div className="md:w-44 flex-none">
                          <span className={`inline-block px-2 py-1 rounded-lg text-[10px] font-bold border ${cfg.color}`}>
                            {cfg.label}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-800 font-medium">{log.details || '—'}</p>
                          {log.user && (
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-teal-700">👤 {log.user.firstName} {log.user.lastName}</span>
                              <span className="text-slate-400">·</span>
                              <span className="font-mono">{log.user.email}</span>
                              <span className="text-slate-400">·</span>
                              <span className="badge badge-slate">{log.user.role}</span>
                            </p>
                          )}
                        </div>

                        {hasDetails && (
                          <button onClick={() => setSelectedLog(log)}
                            className="text-xs bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold px-3 py-2 rounded-lg border border-teal-200 flex-none">
                            📄 Voir la fiche
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DÉTAILS DE LA SUPPRESSION */}
      {selectedLog && selectedLog.metadata && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            
            <div className="px-6 py-4 border-b flex justify-between items-center bg-red-50">
              <div>
                <h2 className="text-lg font-extrabold text-red-900">📋 Fiche de l'élève supprimé</h2>
                <p className="text-xs text-red-700 mt-0.5">Archivée le {new Date(selectedLog.createdAt).toLocaleString('fr-FR')}</p>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-slate-700 text-xl">✕</button>
            </div>

            <div className="p-6 overflow-y-auto">
              {(() => {
                try {
                  const meta = typeof selectedLog.metadata === 'string' ? JSON.parse(selectedLog.metadata) : selectedLog.metadata;
                  const s = meta.student || {};
                  const fin = meta.financial || {};
                  const tr = meta.transport;
                  
                  return (
                    <div className="space-y-5">
                      {/* MOTIF */}
                      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                        <p className="text-[10px] font-bold uppercase text-red-600 mb-1">Motif de suppression</p>
                        <p className="text-sm font-semibold text-red-900">{meta.deletionReason || 'Non spécifié'}</p>
                      </div>

                      {/* IDENTITÉ */}
                      <div>
                        <h3 className="text-xs font-bold text-teal-800 uppercase border-b pb-1 mb-3">👤 Identité</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                          <div><p className="text-slate-400 text-[10px] font-semibold">Nom complet</p><p className="font-semibold">{s.lastName} {s.firstName}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Matricule</p><p className="font-mono text-xs">{s.matricule}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Sexe</p><p className="font-semibold">{s.gender === 'F' ? 'Féminin' : 'Masculin'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Date de naissance</p><p className="font-semibold">{s.birthDate ? new Date(s.birthDate).toLocaleDateString() : '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Lieu de naissance</p><p className="font-semibold">{s.birthPlace || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Nationalité</p><p className="font-semibold">{s.nationality || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Religion</p><p className="font-semibold">{s.religion || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Groupe sanguin</p><p className="font-semibold text-red-600">{s.bloodType || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Adresse</p><p className="font-semibold">{s.address || '—'}</p></div>
                        </div>
                      </div>

                      {/* SCOLARITÉ */}
                      <div>
                        <h3 className="text-xs font-bold text-teal-800 uppercase border-b pb-1 mb-3">🏫 Scolarité</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                          <div><p className="text-slate-400 text-[10px] font-semibold">Classe</p><p className="font-semibold">{s.className || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Section</p><p className="font-semibold">{s.sectionName || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Type d'inscription</p><p className="font-semibold">{s.enrollmentType || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">École précédente</p><p className="font-semibold">{s.previousSchool || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Date d'inscription</p><p className="font-semibold">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '—'}</p></div>
                        </div>
                      </div>

                      {/* TUTEUR */}
                      <div>
                        <h3 className="text-xs font-bold text-teal-800 uppercase border-b pb-1 mb-3">👨‍👩‍👧 Tuteur & Urgence</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                          <div><p className="text-slate-400 text-[10px] font-semibold">Nom du tuteur</p><p className="font-semibold">{s.tutorName || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Téléphone</p><p className="font-semibold">{s.tutorPhone || '—'}</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Email</p><p className="font-semibold text-xs">{s.tutorEmail || '—'}</p></div>
                          <div className="col-span-2 md:col-span-3"><p className="text-slate-400 text-[10px] font-semibold">Contact d'urgence</p><p className="font-semibold">{s.emergencyContact || '—'}</p></div>
                        </div>
                      </div>

                      {/* MÉDICAL */}
                      {s.medicalInfo && (
                        <div>
                          <h3 className="text-xs font-bold text-teal-800 uppercase border-b pb-1 mb-3">🏥 Médical</h3>
                          <p className="text-sm text-slate-700">{s.medicalInfo}</p>
                        </div>
                      )}

                      {/* FINANCIER */}
                      <div>
                        <h3 className="text-xs font-bold text-teal-800 uppercase border-b pb-1 mb-3">💰 Financier</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                          <div><p className="text-slate-400 text-[10px] font-semibold">Scolarité</p><p className="font-semibold">{Number(s.totalTuition || 0).toLocaleString()} F</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Réduction</p><p className="font-semibold">{Number(s.discount || 0).toLocaleString()} F</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Total payé</p><p className="font-semibold text-emerald-700">{Number(fin.totalPaid || 0).toLocaleString()} F</p></div>
                          <div><p className="text-slate-400 text-[10px] font-semibold">Nombre de paiements</p><p className="font-semibold">{fin.paymentCount || 0}</p></div>
                        </div>
                      </div>

                      {/* TRANSPORT */}
                      {tr && (
                        <div>
                          <h3 className="text-xs font-bold text-teal-800 uppercase border-b pb-1 mb-3">🚌 Transport</h3>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                            <div><p className="text-slate-400 text-[10px] font-semibold">Tarif mensuel</p><p className="font-semibold">{Number(tr.monthlyFee || 0).toLocaleString()} F</p></div>
                            <div><p className="text-slate-400 text-[10px] font-semibold">Début</p><p className="font-semibold">{tr.startDate ? new Date(tr.startDate).toLocaleDateString() : '—'}</p></div>
                            <div><p className="text-slate-400 text-[10px] font-semibold">Fin</p><p className="font-semibold">{tr.endDate ? new Date(tr.endDate).toLocaleDateString() : '—'}</p></div>
                          </div>
                        </div>
                      )}

                      {/* QUI A SUPPRIMÉ */}
                      {selectedLog.user && (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                          <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Supprimé par</p>
                          <p className="text-sm font-semibold text-slate-800">{selectedLog.user.firstName} {selectedLog.user.lastName}</p>
                          <p className="text-xs text-slate-500 font-mono">{selectedLog.user.email} · {selectedLog.user.role}</p>
                        </div>
                      )}
                    </div>
                  );
                } catch (e) {
                  return <p className="text-red-600">Erreur de lecture des détails</p>;
                }
              })()}
            </div>

            <div className="px-6 py-4 border-t bg-slate-50 flex justify-end">
              <button onClick={() => setSelectedLog(null)} className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-bold">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}