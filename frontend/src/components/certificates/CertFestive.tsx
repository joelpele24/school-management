export function CertFestive({ data }: { data: any }) {
  const { school, student, type, average, rank, totalStudents } = data;
  const isHonor = type === 'honneur';

  return (
    <div className="max-w-4xl mx-auto p-2" style={{ backgroundColor: '#fbbf24' }}>
      <div className="p-8 relative overflow-hidden" style={{ backgroundColor: '#000000', border: '4px double #fbbf24' }}>
        <div className="absolute top-4 left-4 text-4xl">🎉</div>
        <div className="absolute top-4 right-4 text-4xl">🎊</div>
        <div className="absolute bottom-4 left-4 text-4xl">🎈</div>
        <div className="absolute bottom-4 right-4 text-4xl">🎁</div>
        <div className="absolute top-1/2 left-4 text-3xl opacity-50">✨</div>
        <div className="absolute top-1/3 right-8 text-3xl opacity-50">✨</div>
        <div className="absolute bottom-1/3 right-4 text-3xl opacity-50">✨</div>

        <div className="text-center relative z-10">
          <div className="mb-6">
            {school.logo && <img src={school.logo} alt="logo" className="w-16 h-16 object-contain mx-auto mb-2 bg-white/10 rounded p-1" />}
            <h1 className="text-lg font-black text-amber-400 uppercase tracking-widest">{school.name}</h1>
            <p className="text-xs text-amber-200/70">{school.address}</p>
          </div>

          <div className="my-8">
            <h2 className="text-5xl font-black text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(to right, #fbbf24, #fde68a, #fbbf24)' }}>
              {isHonor ? "TABLEAU D'HONNEUR" : "CERTIFICAT"}
            </h2>
            <p className="text-sm font-semibold text-amber-300 tracking-[0.3em] uppercase mt-2">
              {isHonor ? "of Excellence" : "of Achievement"}
            </p>
          </div>

          <div className="my-6 flex justify-center">
            <div className="text-7xl drop-shadow-2xl">🏆</div>
          </div>

          <div className="space-y-3 text-base text-amber-100 max-w-2xl mx-auto my-8">
            <p className="text-sm uppercase tracking-wider text-amber-300 font-semibold">Décerné à</p>
            <p className="text-4xl font-black" style={{ fontFamily: 'Georgia, serif', color: '#fbbf24' }}>
              {student.lastName} {student.firstName}
            </p>
            <p className="text-sm text-amber-200">
              <span className="font-semibold">Matricule :</span> {student.matricule} · 
              <span className="font-semibold ml-2">Classe :</span> {student.className}
            </p>

            {isHonor ? (
              <>
                <p className="mt-4 text-sm text-amber-200">Pour avoir obtenu une moyenne générale de</p>
                <p className="text-3xl font-black" style={{ color: '#fbbf24' }}>{average?.toFixed(2)} / 20</p>
                <p className="text-sm text-amber-200">{`et s'être classé(e) ${rank}ᵉ sur ${totalStudents} élèves de sa classe.`}</p>
                <p className="text-2xl font-bold mt-4" style={{ color: '#fbbf24' }}>🎉 Félicitations ! 🎉</p>
              </>
            ) : (
              <p className="mt-4 text-sm text-amber-200">{`Pour son inscription régulière au sein de notre établissement pour l'année scolaire 2026-2027.`}</p>
            )}
          </div>

          <div className="flex justify-between items-end mt-12 text-sm text-amber-300">
            <div className="text-center">
              <p className="mb-10 font-semibold">{`Fait le ${new Date().toLocaleDateString('fr-FR')}`}</p>
              <div className="w-40 border-t border-amber-400"></div>
              <p className="text-xs text-amber-400/60 mt-1">La Date</p>
            </div>
            <div className="text-center">
              <p className="mb-10 font-semibold">Le Directeur</p>
              <div className="w-40 border-t border-amber-400"></div>
              <p className="text-xs text-amber-400/60 mt-1">Signature & Cachet</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}