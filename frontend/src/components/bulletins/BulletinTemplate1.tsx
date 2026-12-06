export function BulletinTemplate1({ data }: { data: any }) {
  const { school, student, term, subjects, average, rank, totalStudents, classAverage } = data;
  const getApp = (n: number) => n >= 16 ? 'Excellent' : n >= 14 ? 'Très bien' : n >= 12 ? 'Bien' : n >= 10 ? 'Passable' : 'Insuffisant';

  return (
    <div className="p-8 max-w-4xl mx-auto bg-white text-slate-900">
      <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-center gap-4">
        {school.logo && <img src={school.logo} alt="logo" className="w-20 h-20 object-contain" />}
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-black uppercase tracking-widest">{school.name}</h1>
          <p className="text-xs text-slate-600">{school.address}</p>
        </div>
        <div className="text-right text-xs text-slate-600">
          <p>République du Cameroun</p>
          <p className="italic">Paix — Travail — Patrie</p>
        </div>
      </div>

      <h2 className="text-xl font-black text-center mb-6 tracking-widest uppercase">Bulletin de Notes</h2>

      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div>
          <p><span className="text-slate-500">Élève :</span> <strong>{student.lastName} {student.firstName}</strong></p>
          <p><span className="text-slate-500">Matricule :</span> {student.matricule}</p>
        </div>
        <div>
          <p><span className="text-slate-500">Classe :</span> <strong>{student.className}</strong></p>
          <p><span className="text-slate-500">Séquence :</span> {term}</p>
        </div>
      </div>

      <table className="w-full border-collapse border-2 border-slate-800 mb-6 text-sm">
        <thead className="bg-slate-800 text-white">
          <tr>
            <th className="border border-slate-700 px-3 py-2 text-left">Matière</th>
            <th className="border border-slate-700 px-3 py-2 text-center w-16">Coef</th>
            <th className="border border-slate-700 px-3 py-2 text-center w-24">Note / 20</th>
            <th className="border border-slate-700 px-3 py-2 text-center w-32">Note × Coef</th>
            <th className="border border-slate-700 px-3 py-2 text-center">Appréciation</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((s: any) => (
            <tr key={s.id}>
              <td className="border border-slate-400 px-3 py-2 font-semibold">{s.name}</td>
              <td className="border border-slate-400 px-3 py-2 text-center">{s.coefficient}</td>
              <td className="border border-slate-400 px-3 py-2 text-center font-bold">{s.score.toFixed(2)}</td>
              <td className="border border-slate-400 px-3 py-2 text-center">{(s.score * s.coefficient).toFixed(2)}</td>
              <td className="border border-slate-400 px-3 py-2 text-center">{getApp(s.score)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="border-2 border-slate-800 p-3">
          <p className="text-xs font-bold uppercase text-slate-600">Moyenne générale</p>
          <p className="text-2xl font-black">{average?.toFixed(2) || '—'} / 20</p>
        </div>
        <div className="border-2 border-slate-800 p-3">
          <p className="text-xs font-bold uppercase text-slate-600">Rang</p>
          <p className="text-2xl font-black">{rank || '—'} / {totalStudents}</p>
        </div>
      </div>

      <div className="flex justify-between items-end text-xs text-slate-600">
        <div><p>Moyenne de la classe : {classAverage?.toFixed(2)}/20</p></div>
        <div className="text-center">
          <p className="mb-8">Le Directeur</p>
          <div className="border-t border-slate-400 w-40"></div>
        </div>
      </div>
    </div>
  );
}