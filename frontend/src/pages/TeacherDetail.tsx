import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

export function TeacherDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [teacher, setTeacher] = useState<any>(null);
  const [tab, setTab] = useState<'class' | 'grades' | 'info'>('class');
  const [classData, setClassData] = useState<any>({ classInfo: null, students: [] });
  const [grades, setGrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [termFilter, setTermFilter] = useState('');

  useEffect(() => {
    api.get(`/teachers/${id}`).then(r => setTeacher(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!teacher) return;
    api.get(`/teachers/${id}/class`).then(r => setClassData(r.data)).catch(console.error);
  }, [teacher]);

  useEffect(() => {
    if (!teacher) return;
    api.get(`/teachers/${id}/grades`, { params: { term: termFilter } }).then(r => setGrades(r.data)).catch(console.error);
  }, [teacher, termFilter]);

  const remove = async () => {
    if (!confirm(`Supprimer définitivement ${teacher.firstName} ${teacher.lastName} ?`)) return;
    try {
      await api.delete(`/teachers/${id}`);
      nav('/persons/enseignants');
    } catch (err: any) { alert(err.response?.data?.error || 'Erreur'); }
  };

  if (loading) return <div className="p-6 text-center">Chargement...</div>;
  if (!teacher) return <div className="p-6 text-center text-rose-500">Enseignant introuvable</div>;

  const isPrimary = teacher.cycle === 'PRIMAIRE';
  const top3 = [...classData.students].filter((s: any) => s.average !== null).sort((a: any, b: any) => b.average - a.average).slice(0, 3);
  const classAverage = classData.students.filter((s: any) => s.average !== null).reduce((sum: number, s: any, _, arr: any[]) => sum + s.average / arr.length, 0);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <button onClick={() => nav('/persons/enseignants')} className="text-slate-500 hover:text-teal-700 font-semibold text-sm mb-4">← Retour aux enseignants</button>

      {/* HEADER */}
      <div className="bg-gradient-to-r from-teal-800 to-teal-600 rounded-2xl p-6 mb-6 text-white shadow-lg flex flex-col md:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-4xl font-black">
          {teacher.firstName?.[0]}{teacher.lastName?.[0]}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-extrabold">{teacher.lastName} {teacher.firstName}</h1>
          <p className="text-teal-100 mt-1">
            {isPrimary ? `Maître titulaire · ${teacher.className || 'Sans classe'}` : `Professeur · ${teacher.specialty || '—'}`}
          </p>
          <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">🎓 {teacher.cycle}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${teacher.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-500'}`}>{teacher.status}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => nav(`/persons/enseignants?edit=${teacher.id}`)} className="bg-white/20 hover:bg-white/30 text-white font-bold px-4 py-2 rounded-lg text-sm">✏️ Modifier</button>
          <button onClick={remove} className="bg-red-500/80 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-lg text-sm">🗑️ Supprimer</button>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab('class')} className={`px-4 py-2 rounded-lg font-bold text-sm transition ${tab === 'class' ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
          🏫 Sa classe {isPrimary && `(${classData.students.length} élèves)`}
        </button>
        <button onClick={() => setTab('grades')} className={`px-4 py-2 rounded-lg font-bold text-sm transition ${tab === 'grades' ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
          📊 Ses notes ({grades.length})
        </button>
        <button onClick={() => setTab('info')} className={`px-4 py-2 rounded-lg font-bold text-sm transition ${tab === 'info' ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
          👤 Infos
        </button>
      </div>

      {/* TAB CLASSE */}
      {tab === 'class' && (
        <div className="space-y-4">
          {!classData.classInfo ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
              <p className="text-4xl mb-2">🏫</p>
              <p className="font-bold">{classData.message || 'Aucune classe titulaire (enseignant du secondaire)'}</p>
            </div>
          ) : (
            <>
              {/* CARTE CLASSE */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-extrabold text-teal-950">🎓 {classData.classInfo.name}</h2>
                    <p className="text-sm text-slate-500">{classData.classInfo.sectionName} · {classData.classInfo.level || '—'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 font-bold uppercase">Moyenne classe</p>
                    <p className="text-2xl font-black text-teal-700">{classAverage > 0 ? classAverage.toFixed(2) : '—'}<span className="text-sm text-slate-400">/20</span></p>
                  </div>
                </div>
              </div>

              {/* TABLEAU D'HONNEUR */}
              {top3.length > 0 && (
                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl p-5">
                  <h3 className="font-extrabold text-amber-900 text-base mb-3 flex items-center gap-2">🏆 Tableau d'honneur (Top 3)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {top3.map((s: any, i: number) => (
                      <div key={s.id} className="bg-white rounded-xl p-3 border border-amber-200 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl font-black ${i === 0 ? 'bg-amber-400' : i === 1 ? 'bg-slate-300' : 'bg-amber-700 text-white'}`}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-slate-800 text-sm">{s.lastName} {s.firstName}</p>
                          <p className="text-xs text-slate-500">Moyenne : <strong className="text-amber-700">{s.average.toFixed(2)}/20</strong></p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* LISTE ÉLÈVES */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-teal-800 text-white text-[12px] uppercase">
                    <tr>
                      <th className="px-4 py-3 text-left">Élève</th>
                      <th className="px-4 py-3 text-left">Matricule</th>
                      <th className="px-4 py-3 text-center">Moyenne</th>
                      <th className="px-4 py-3 text-center">Rang</th>
                      <th className="px-4 py-3 text-center">Appréciation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classData.students.map((s: any) => (
                      <tr key={s.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                        <td className="px-4 py-3 font-semibold text-teal-950">{s.lastName} {s.firstName}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{s.matricule}</td>
                        <td className="px-4 py-3 text-center font-bold">{s.average !== null ? s.average.toFixed(2) : '—'}</td>
                        <td className="px-4 py-3 text-center font-bold text-teal-700">{s.rank || '—'}</td>
                        <td className="px-4 py-3 text-center">
                          {s.appreciation ? <span className={`badge ${s.average >= 14 ? 'badge-green' : s.average >= 10 ? 'badge-amber' : 'badge-red'}`}>{s.appreciation}</span> : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB NOTES */}
      {tab === 'grades' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex gap-2 items-center">
            <span className="text-sm font-bold text-slate-600">Filtrer :</span>
            <select value={termFilter} onChange={e => setTermFilter(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm">
              <option value="">Toutes les séquences/trimestres</option>
              <option value="SEQUENCE 1">Séquence 1</option>
              <option value="SEQUENCE 2">Séquence 2</option>
              <option value="SEQUENCE 3">Séquence 3</option>
              <option value="SEQUENCE 4">Séquence 4</option>
              <option value="SEQUENCE 5">Séquence 5</option>
              <option value="SEQUENCE 6">Séquence 6</option>
              <option value="T1">Trimestre 1</option>
              <option value="T2">Trimestre 2</option>
              <option value="T3">Trimestre 3</option>
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-teal-800 text-white text-[12px] uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Élève</th>
                  <th className="px-4 py-3 text-left">Matière</th>
                  <th className="px-4 py-3 text-center">Note</th>
                  <th className="px-4 py-3 text-center">Séquence</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {grades.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-slate-400">Aucune note publiée</td></tr>
                ) : grades.map((g: any) => (
                  <tr key={g.id} className="border-t border-slate-100 hover:bg-teal-50/40">
                    <td className="px-4 py-3 font-semibold text-teal-950">{g.lastName} {g.firstName}</td>
                    <td className="px-4 py-3 text-slate-600">{g.subjectName}</td>
                    <td className="px-4 py-3 text-center font-bold text-teal-700">{Number(g.score).toFixed(2)}/20</td>
                    <td className="px-4 py-3 text-center text-xs text-slate-500">{g.term}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(g.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB INFOS */}
      {tab === 'info' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-bold text-teal-950 mb-3 border-b pb-2">👤 Identité</h3>
            <div className="space-y-2 text-sm">
              <p><span className="text-slate-500">Nom :</span> <strong>{teacher.lastName}</strong></p>
              <p><span className="text-slate-500">Prénom :</span> <strong>{teacher.firstName}</strong></p>
              <p><span className="text-slate-500">Sexe :</span> <strong>{teacher.gender === 'F' ? 'Féminin' : 'Masculin'}</strong></p>
              <p><span className="text-slate-500">Date de naissance :</span> <strong>{teacher.birthDate ? new Date(teacher.birthDate).toLocaleDateString() : '—'}</strong></p>
              <p><span className="text-slate-500">CNI :</span> <strong>{teacher.idNumber || '—'}</strong></p>
              <p><span className="text-slate-500">Statut matrimonial :</span> <strong>{teacher.maritalStatus || '—'}</strong></p>
              <p><span className="text-slate-500">Adresse :</span> <strong>{teacher.address || '—'}</strong></p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-bold text-teal-950 mb-3 border-b pb-2">📞 Contact & Profil</h3>
            <div className="space-y-2 text-sm">
              <p><span className="text-slate-500">Téléphone :</span> <strong>{teacher.phone || '—'}</strong></p>
              <p><span className="text-slate-500">Email :</span> <strong>{teacher.email || '—'}</strong></p>
              <p><span className="text-slate-500">Contact d'urgence :</span> <strong className="text-rose-600">{teacher.emergencyContact || '—'}</strong></p>
              <p><span className="text-slate-500">Diplôme :</span> <strong>{teacher.qualification || '—'}</strong></p>
              <p><span className="text-slate-500">Date d'embauche :</span> <strong>{teacher.hireDate ? new Date(teacher.hireDate).toLocaleDateString() : '—'}</strong></p>
              <p><span className="text-slate-500">Cycle :</span> <strong>{teacher.cycle}</strong></p>
              <p><span className="text-slate-500">{isPrimary ? 'Classe titulaire' : 'Spécialité'} :</span> <strong>{isPrimary ? (teacher.className || '—') : (teacher.specialty || '—')}</strong></p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}