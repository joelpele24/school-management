export function BulletinTemplate2({ data }: { data: any }) {
  const { school, student, term, subjects, average, rank, totalStudents, classAverage } = data;
  const getApp = (n: number) => n >= 16 ? 'Excellent' : n >= 14 ? 'Très bien' : n >= 12 ? 'Bien' : n >= 10 ? 'Passable' : 'Insuffisant';

  return (
    <div className="p-4 max-w-4xl mx-auto bg-white">
      <div className="border-8 border-double border-teal-800 p-6 relative">
        <div className="absolute inset-2 border-2 border-teal-600 pointer-events-none"></div>

        <div className="text-center mb-4 relative z-10">
          {school.logo && <img src={school.logo} alt="logo" className="w-20 h-20 object-contain mx-auto mb-2" />}
          <p className="text-[10px] font-bold tracking-widest uppercase">République du Cameroun</p>
          <p className="text-[9px] italic mb-1">Paix — Travail — Patrie</p>
          <h1 className="text-xl font-black text-teal-900 tracking-wider">{school.name}</h1>
          <p className="text-xs text-slate-600">{school.address} · {school.phone}</p>
        </div>

        <div className="bg-teal-800 text-white text-center py-2 mb-4 relative z-10">
          <h2 className="text-lg font-black tracking-widest uppercase">Bulletin de Notes — {term}</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 text-sm bg-teal-50 p-3 rounded relative z-10">
          <div><strong>Élève :</strong> {student.lastName} {student.firstName}</div>
          <div><strong>Classe :</strong> {student.className}</div>
          <div><strong>Matricule :</strong> {student.matricule}</div>
          <div><strong>Sexe :</strong> {student.gender === 'F' ? 'Féminin' : 'Masculin'}</div>
        </div>

        <table className="w-full text-sm relative z-10">
          <thead className="bg-teal-800 text-white">
            <tr>
              <th className="px-3 py-2 text-left">Matière</th>
              <th className="px-3 py-2 text-center w-16">Coef</th>
              <th className="px-3 py-2 text-center w-20">Note</th>
              <th className="px-3 py-2 text-center">Appréciation</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s: any, i: number) => (
              <tr key={s.id} className={i % 2 === 0 ? 'bg-teal-50/40' : 'bg-white'}>
                <td className="px-3 py-2 font-semibold">{s.name}</td>
                <td className="px-3 py-2 text-center">{s.coefficient}</td>
                <td className="px-3 py-2 text-center font-bold text-teal-900">{s.score.toFixed(2)}</td>
                <td className="px-3 py-2 text-center text-xs">{getApp(s.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-3 gap-3 mt-4 relative z-10">
          <div className="bg-teal-800 text-white p-3 text-center">
            <p className="text-[10px] uppercase">Moyenne</p>
            <p className="text-2xl font-black">{average?.toFixed(2) || '—'}</p>
          </div>
          <div className="bg-amber-600 text-white p-3 text-center">
            <p className="text-[10px] uppercase">Rang</p>
            <p className="text-2xl font-black">{rank || '—'} / {totalStudents}</p>
          </div>
          <div className="bg-slate-700 text-white p-3 text-center">
            <p className="text-[10px] uppercase">Moy. Classe</p>
            <p className="text-2xl font-black">{classAverage?.toFixed(2) || '—'}</p>
          </div>
        </div>

        <div className="flex justify-end mt-8 relative z-10">
          <div className="text-center">
            <p className="text-xs mb-8">Le Directeur</p>
            <div className="border-t-2 border-teal-800 w-48"></div>
          </div>
        </div>
      </div>
    </div>
  );
}