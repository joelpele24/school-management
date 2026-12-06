export function BulletinTemplate3({ data }: { data: any }) {
  const { school, student, term, subjects, average, rank, totalStudents, classAverage } = data;
  const getColor = (n: number) => n >= 14 ? 'text-emerald-600' : n >= 10 ? 'text-amber-600' : 'text-rose-600';
  const getBg = (n: number) => n >= 14 ? 'bg-emerald-50 border-emerald-200' : n >= 10 ? 'bg-amber-50 border-amber-200' : 'bg-rose-50 border-rose-200';

  return (
    <div className="max-w-4xl mx-auto bg-white">
      <div className="bg-gradient-to-r from-teal-800 to-teal-600 text-white p-6 rounded-b-3xl">
        <div className="flex items-center gap-4">
          {school.logo ? (
            <img src={school.logo} alt="logo" className="w-20 h-20 object-contain bg-white rounded-xl p-1" />
          ) : (
            <div className="w-20 h-20 bg-white/20 rounded-xl grid place-items-center text-3xl font-black">{school.name?.[0] || 'E'}</div>
          )}
          <div className="flex-1">
            <h1 className="text-2xl font-black">{school.name}</h1>
            <p className="text-teal-100 text-sm">{school.address}</p>
          </div>
          <div className="text-right text-xs text-teal-100">
            <p>Bulletin de Notes</p>
            <p className="font-bold text-white text-base">{term}</p>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-6">
        <div className="bg-white rounded-2xl shadow-lg p-5 border border-slate-100 mb-6">
          <div className="grid grid-cols-3 gap-3">
            <div><p className="text-[10px] uppercase font-bold text-slate-400">Élève</p><p className="font-bold">{student.lastName} {student.firstName}</p></div>
            <div><p className="text-[10px] uppercase font-bold text-slate-400">Classe</p><p className="font-bold">{student.className}</p></div>
            <div><p className="text-[10px] uppercase font-bold text-slate-400">Matricule</p><p className="font-mono text-sm">{student.matricule}</p></div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className={`rounded-xl border-2 p-4 text-center ${average ? getBg(average) : 'bg-slate-50 border-slate-200'}`}>
            <p className="text-[10px] uppercase font-bold text-slate-500">Moyenne</p>
            <p className={`text-3xl font-black ${average ? getColor(average) : 'text-slate-400'}`}>{average?.toFixed(2) || '—'}</p>
          </div>
          <div className="rounded-xl border-2 bg-amber-50 border-amber-200 p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-amber-700">Rang</p>
            <p className="text-3xl font-black text-amber-700">{rank || '—'}<span className="text-sm">/{totalStudents}</span></p>
          </div>
          <div className="rounded-xl border-2 bg-slate-50 border-slate-200 p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-slate-500">Moy. Classe</p>
            <p className="text-3xl font-black text-slate-700">{classAverage?.toFixed(2) || '—'}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-6">
          <table className="w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-3 py-2 text-left text-[11px] uppercase text-slate-500">Matière</th>
                <th className="px-3 py-2 text-center text-[11px] uppercase text-slate-500 w-16">Coef</th>
                <th className="px-3 py-2 text-center text-[11px] uppercase text-slate-500 w-20">Note</th>
                <th className="px-3 py-2 text-center text-[11px] uppercase text-slate-500 w-32">Appréciation</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s: any) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-semibold">{s.name}</td>
                  <td className="px-3 py-2 text-center text-slate-500">{s.coefficient}</td>
                  <td className={`px-3 py-2 text-center font-black ${getColor(s.score)}`}>{s.score.toFixed(2)}</td>
                  <td className="px-3 py-2 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getBg(s.score)} ${getColor(s.score)}`}>
                      {s.score >= 16 ? 'Excellent' : s.score >= 14 ? 'Très bien' : s.score >= 12 ? 'Bien' : s.score >= 10 ? 'Passable' : 'Insuffisant'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center pb-8 text-xs text-slate-500">
          <p>Document généré le {new Date().toLocaleDateString('fr-FR')}</p>
          <div className="text-center">
            <p className="mb-8">Le Directeur</p>
            <div className="border-t border-slate-400 w-40"></div>
          </div>
        </div>
      </div>
    </div>
  );
}