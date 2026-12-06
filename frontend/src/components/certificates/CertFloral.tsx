export function CertFloral({ data }: { data: any }) {
  const { school, student, type, average, rank, totalStudents } = data;
  const isHonor = type === 'honneur';

  return (
    <div className="bg-white p-8 max-w-4xl mx-auto" style={{ border: '8px solid #ea580c', borderRadius: '12px', position: 'relative' }}>
      <div className="absolute top-2 right-2 text-5xl">🌸</div>
      <div className="absolute top-2 left-2 text-5xl" style={{ transform: 'scaleX(-1)' }}>🌸</div>
      <div className="absolute bottom-2 left-2 text-5xl">🌼</div>
      <div className="absolute bottom-2 right-2 text-5xl" style={{ transform: 'scaleX(-1)' }}>🌼</div>

      <div className="text-center py-6 relative z-10">
        <p className="text-xs font-bold text-orange-700 uppercase tracking-widest">République du Cameroun</p>
        <p className="text-[10px] italic text-orange-600 mb-3">Paix — Travail — Patrie</p>
        {school.logo && <img src={school.logo} alt="logo" className="w-20 h-20 object-contain mx-auto mb-3" />}
        <h1 className="text-xl font-black text-orange-800 mb-1">{school.name}</h1>
        <p className="text-xs text-slate-600">{school.address}</p>
        <p className="text-xs text-slate-600">{school.phone}</p>

        <div className="my-6">
          <h2 className="text-4xl font-serif italic text-orange-700 font-bold" style={{ fontFamily: 'Georgia, serif' }}>
            {isHonor ? "Tableau d'Honneur" : "Certificat de Scolarité"}
          </h2>
          <div className="w-32 h-0.5 bg-orange-600 mx-auto mt-2"></div>
        </div>

        <div className="space-y-3 text-base text-slate-800 max-w-2xl mx-auto">
          <p>Nous certifions que</p>
          <p className="text-3xl font-bold text-orange-800 font-serif" style={{ fontFamily: 'Georgia, serif' }}>
            {student.lastName} {student.firstName}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Matricule :</span> {student.matricule} · 
            <span className="font-semibold ml-2">Classe :</span> {student.className}
          </p>

          {isHonor ? (
            <>
              <p className="mt-4">a obtenu une moyenne générale de</p>
              <p className="text-2xl font-black text-orange-600">{average?.toFixed(2)} / 20</p>
              <p>{`et se classe ${rank}ᵉ sur ${totalStudents} élèves de sa classe.`}</p>
              <p className="text-lg font-bold text-orange-700 mt-4">🎉 Félicitations !</p>
            </>
          ) : (
            <p className="mt-4">{`est régulièrement inscrit(e) dans notre établissement pour l'année scolaire 2026-2027.`}</p>
          )}
        </div>

        <div className="flex justify-between items-end mt-12 text-sm text-orange-800">
          <div>
            <p>{`Fait à Yaoundé, le ${new Date().toLocaleDateString('fr-FR')}`}</p>
          </div>
          <div className="text-center">
            <p className="mb-10 font-semibold">Le Directeur</p>
            <div className="border-t-2 border-orange-600 w-48"></div>
          </div>
        </div>
      </div>
    </div>
  );
}