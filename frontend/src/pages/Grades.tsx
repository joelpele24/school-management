import { useEffect, useState } from 'react';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';

export function Grades() {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('SEQUENCE 1');
  
  const [students, setStudents] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Charger les classes au démarrage
  useEffect(() => {
    api.get('/classes')
      .then(res => {
        setClasses(res.data);
        if (res.data.length > 0) setSelectedClass(res.data[0].id);
      })
      .catch(console.error);
  }, []);

  // Charger la grille quand on change de classe/séquence
  const loadGrid = () => {
    if (!selectedClass || !selectedTerm) return;
    setStudents([]); // On vide avant
    setLoading(true);
    api.get(`/grades/class-grid?classId=${selectedClass}&term=${selectedTerm}`)
      .then(res => {
        setStudents(res.data.students);
        setSubjects(res.data.subjects);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadGrid(); }, [selectedClass, selectedTerm]);

  // Modification d'une note (mise à jour locale + sauvegarde API)
  const handleScoreChange = (studentId: string, subjectId: string, value: string) => {
    // 1. Mise à jour immédiate de l'interface
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      return {
        ...s,
        grades: { ...s.grades, [subjectId]: value === '' ? undefined : Number(value) }
      };
    }));

    // 2. Sauvegarde en arrière-plan (sans bloquer)
    api.post('/grades/single', {
      studentId, subjectId, classId: selectedClass, term: selectedTerm, score: value
    }).catch(err => console.error('Erreur sauvegarde note:', err));
  };

  // Calcul moyenne d'un élève
  const computeAverage = (student: any) => {
    let total = 0;
    let count = 0;
    subjects.forEach(sub => {
      const score = student.grades[sub.id];
      if (score !== undefined && score !== null && score !== '') {
        total += Number(score);
        count++;
      }
    });
    return count > 0 ? total / count : null;
  };

  // Appréciation selon la note
  const getAppreciation = (score: number) => {
    if (score >= 16) return { label: 'Excellent', color: 'text-emerald-700 bg-emerald-100 border-emerald-300' };
    if (score >= 14) return { label: 'Très bien', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
    if (score >= 12) return { label: 'Bien', color: 'text-teal-600 bg-teal-50 border-teal-200' };
    if (score >= 10) return { label: 'Passable', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    return { label: 'Insuffisant', color: 'text-rose-600 bg-rose-50 border-rose-200' };
  };

  // Couleur de l'input selon la note
  const getInputColor = (value: any) => {
    if (value === undefined || value === null || value === '') return 'bg-white border-slate-300';
    const num = Number(value);
    if (num >= 14) return 'bg-emerald-50 border-emerald-300 text-emerald-800';
    if (num >= 10) return 'bg-amber-50 border-amber-300 text-amber-800';
    return 'bg-rose-50 border-rose-300 text-rose-800';
  };

  // Classement
  const ranked = [...students]
    .map(s => ({ ...s, average: computeAverage(s) }))
    .filter(s => s.average !== null)
    .sort((a, b) => (b.average as number) - (a.average as number));

  const getRank = (studentId: string) => {
    const index = ranked.findIndex(r => r.id === studentId);
    return index !== -1 ? index + 1 : '-';
  };

  return (
    <div className="p-6">
      {/* EN-TÊTE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-teal-950">{t('gradeEntryTitle')}</h1>
          <p className="text-sm text-slate-500">Saisissez les notes directement dans le tableau. Elles s'enregistrent automatiquement.</p>
        </div>
      </div>

      {/* FILTRES (Classe + Séquence uniquement) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-600">{t('selectClass')}</label>
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-600">{t('selectTerm')}</label>
          <select value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500">
            <option value="SEQUENCE 1">Séquence 1</option>
            <option value="SEQUENCE 2">Séquence 2</option>
            <option value="SEQUENCE 3">Séquence 3</option>
            <option value="SEQUENCE 4">Séquence 4</option>
            <option value="SEQUENCE 5">Séquence 5</option>
            <option value="SEQUENCE 6">Séquence 6</option>
          </select>
        </div>
      </div>

      {/* GRILLE DE SAISIE (avec colonnes par matière) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm mb-8">
        <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Saisie des notes — {selectedTerm}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-teal-800 text-white text-[12px] uppercase">
              <tr>
                <th className="px-3 py-3 text-left sticky left-0 bg-teal-800 z-10">Élève</th>
                {subjects.map(sub => (
                  <th key={sub.id} className="px-2 py-3 text-center min-w-[80px]">{sub.name.substring(0, 8)}</th>
                ))}
                <th className="px-3 py-3 text-center bg-teal-900">Moyenne</th>
                <th className="px-3 py-3 text-center bg-teal-900">Rang</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={subjects.length + 3} className="p-8 text-center text-slate-400">{t('loadingGrid')}</td></tr>
              )}
              {!loading && students.length === 0 && (
                <tr><td colSpan={subjects.length + 3} className="p-8 text-center text-slate-400">{t('noStudentsInClass')}</td></tr>
              )}
              {!loading && students.map(s => {
                const avg = computeAverage(s);
                const rank = getRank(s.id);
                return (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-semibold text-teal-950 whitespace-nowrap sticky left-0 bg-white">
                      {s.lastName} {s.firstName}
                    </td>
                    {subjects.map(sub => {
                      const value = s.grades[sub.id] ?? '';
                      return (
                        <td key={sub.id} className="px-1 py-2 text-center">
                          <input
                            type="number" min="0" max="20" step="0.5"
                            value={value}
                            onChange={e => handleScoreChange(s.id, sub.id, e.target.value)}
                            className={`w-16 text-center border rounded-lg px-1 py-1 font-bold text-sm outline-none focus:ring-2 focus:ring-teal-300 transition ${getInputColor(value)}`}
                            placeholder="--"
                          />
                        </td>
                      );
                    })}
                    <td className="px-3 py-2 text-center bg-teal-50">
                      <span className="font-black text-teal-900">{avg !== null ? avg.toFixed(2) : '—'}</span>
                    </td>
                    <td className="px-3 py-2 text-center bg-teal-50">
                      <span className="font-black text-teal-900">{rank}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* RÉCAPITULATIF DES NOTES SAISIES (bas) */}
      <div>
        <h2 className="text-xl font-extrabold text-teal-950 mb-4">{t('recapTitle')}</h2>
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-800 text-white text-[11px] uppercase">
                <tr>
                  <th className="px-3 py-3 text-center w-16">Rang</th>
                  <th className="px-3 py-3 text-left">Élève</th>
                  {subjects.map(sub => (
                    <th key={sub.id} className="px-2 py-3 text-center min-w-[80px]">{sub.name.substring(0, 8)}</th>
                  ))}
                  <th className="px-3 py-3 text-center bg-slate-900">Moy. Gén.</th>
                </tr>
              </thead>
              <tbody>
                {ranked.length === 0 ? (
                  <tr><td colSpan={subjects.length + 3} className="p-8 text-center text-slate-400">{t('noGradesYet')}</td></tr>
                ) : ranked.map((s, index) => {
                  const isTop3 = index < 3;
                  const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null;
                  return (
                    <tr key={s.id} className={`border-t border-slate-100 ${isTop3 ? 'bg-teal-50/30' : 'hover:bg-slate-50'}`}>
                      <td className="px-3 py-2 text-center font-bold">
                        {medal ? <span className="text-lg">{medal}</span> : index + 1}
                      </td>
                      <td className="px-3 py-2 font-semibold text-teal-950 whitespace-nowrap">
                        {s.lastName} {s.firstName}
                      </td>
                      {subjects.map(sub => {
                        const score = s.grades[sub.id];
                        const app = (score !== undefined && score !== null && score !== '') ? getAppreciation(Number(score)) : null;
                        return (
                          <td key={sub.id} className="px-1 py-2 text-center">
                            {score !== undefined && score !== null && score !== '' ? (
                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${app?.color}`}>
                                {Number(score).toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-slate-300 text-xs">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-3 py-2 text-center font-black text-teal-900 bg-teal-50">
                        {(s.average as number).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}