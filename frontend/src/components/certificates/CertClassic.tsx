export function CertClassic({ data }: { data: any }) {
  const { school, student, type, average, rank, totalStudents } = data;
  const isHonor = type === 'honneur';

  return (
    <div className="bg-white p-2 max-w-4xl mx-auto">
      <div className="p-2" style={{ backgroundColor: '#1e3a8a' }}>
        <div className="p-8 bg-white relative" style={{ border: '4px solid #fbbf24' }}>
          <div className="absolute top-0 left-0 w-16 h-16" style={{ background: 'linear-gradient(135deg, #fbbf24 50%, transparent 50%)' }}></div>
          <div className="absolute top-0 right-0 w-16 h-16" style={{ background: 'linear-gradient(225deg, #fbbf24 50%, transparent 50%)' }}></div>
          <div className="absolute bottom-0 left-0 w-16 h-16" style={{ background: 'linear-gradient(45deg, #fbbf24 50%, transparent 50%)' }}></div>
          <div className="absolute bottom-0 right-0 w-16 h-16" style={{ background: 'linear-gradient(315deg, #fbbf24 50%, transparent 50%)' }}></div>

          <div className="text-center relative z-10">
            <div className="mb-6">
              {school.logo && <img src={school.logo} alt="logo" className="w-16 h-16 object-contain mx-auto mb-2" />}
              <h1 className="text-lg font-black text-blue-900 uppercase">{school.name}</h1>
              <p className="text-xs text-slate-600">{school.address}</p>
            </div>

            <div className="my-6">
              <h2 className="text-4xl font-black text-blue-900 tracking-widest uppercase">
                {isHonor ? "Honor Roll" : "Certificate"}
              </h2>
              <p className="text-sm font-semibold text-amber-600 tracking-widest uppercase mt-1">
                {isHonor ? "Tableau d'Honneur" : "of Achievement"}
              </p>
              <div className="w-24 h-1 mx-auto mt-3" style={{ background: 'linear-gradient(to right, #1e3a8a, #fbbf24, #1e3a8a)' }}></div>
            </div>

            <div className="my-6 flex justify-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-lg" style={{ background: 'radial-gradient(circle, #ef4444, #b91c1c)' }}>
                🏆
              </div>
            </div>

            <div className="space-y-3 text-base text-slate-800 max-w-2xl mx-auto my-6">
              <p className="text-sm uppercase tracking-wider text-blue-700 font-semibold">Décerné à</p>
              <p className="text-3xl font-black text-blue-900" style={{ fontFamily: 'Georgia, serif' }}>
                {student.lastName} {student.firstName}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Matricule :</span> {student.matricule} · 
                <span className="font-semibold ml-2">Classe :</span> {student.className}
              </p>

              {isHonor ? (
                <>
                  <p className="mt-4 text-sm">pour avoir obtenu une moyenne générale de</p>
                  <p className="text-2xl font-black text-amber-600">{average?.toFixed(2)} / 20</p>
                  <p className="text-sm">{`et s'être classé(e) ${rank}ᵉ sur ${totalStudents} élèves.`}</p>
                </>
              ) : (
                <p className="mt-4 text-sm">{`pour son inscription régulière au sein de notre établissement pour l'année scolaire 2026-2027.`}</p>
              )}
            </div>

            <div className="flex justify-between items-end mt-12 text-sm">
              <div className="text-center">
                <p className="mb-10 font-semibold text-blue-900">{`Fait le ${new Date().toLocaleDateString('fr-FR')}`}</p>
                <div className="border-t-2 border-blue-900 w-40"></div>
                <p className="text-xs text-slate-500 mt-1">La Date</p>
              </div>
              <div className="text-center">
                <p className="mb-10 font-semibold text-blue-900">Le Directeur</p>
                <div className="border-t-2 border-blue-900 w-40"></div>
                <p className="text-xs text-slate-500 mt-1">Signature & Cachet</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}