import { useEffect, useState } from 'react';
import { api } from '../api';

export function SchoolSettings() {
  const [school, setSchool] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'floral' | 'classic' | 'festive'>('floral');
  
  const [layout, setLayout] = useState({
    top: 15, left: 20, width: 60, size: 14, 
    textColor: '#111827', accentColor: '#ea580c', titleSize: 24
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/school').then(res => {
      setSchool(res.data);
      setLayout({
        top: res.data.certTextTop || 15,
        left: res.data.certTextLeft || 20,
        width: res.data.certTextWidth || 60,
        size: res.data.certTextSize || 14,
        textColor: res.data.certTextColor || '#111827',
        accentColor: res.data.certAccentColor || '#ea580c',
        titleSize: res.data.certTitleSize || 24
      });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const uploadImage = async (field: string, file: File) => {
    if (file.size > 5 * 1024 * 1024) { alert('Image trop lourde (max 5 Mo)'); return; }
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const base64 = evt.target?.result as string;
      try {
        if (field === 'logo') await api.put('/school/logo', { logo: base64 });
        else {
          const type = field === 'certFloral' ? 'floral' : field === 'certClassic' ? 'classic' : 'festive';
          await api.put(`/school/certificate/${type}`, { image: base64 });
        }
        setSchool({ ...school, [field]: base64 });
      } catch (err: any) { alert("Erreur: " + (err.response?.data?.error || err.message)); }
    };
    reader.readAsDataURL(file);
  };

  const saveLayout = async () => {
    await api.put('/school/certificate-layout', {
      certTextTop: layout.top,
      certTextLeft: layout.left,
      certTextWidth: layout.width,
      certTextSize: layout.size,
      certTextColor: layout.textColor,
      certAccentColor: layout.accentColor,
      certTitleSize: layout.titleSize
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) return <div className="p-6 text-center">Chargement...</div>;

  const currentImage = activeTab === 'floral' ? school?.certFloral 
                     : activeTab === 'classic' ? school?.certClassic 
                     : school?.certFestive;

  const currentField = activeTab === 'floral' ? 'certFloral' 
                    : activeTab === 'classic' ? 'certClassic' 
                    : 'certFestive';

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-teal-950">🎨 Studio de Design des Certificats</h1>
        <p className="text-sm text-slate-500">Uploadez vos images, ajustez la position et la couleur du texte, visualisez le résultat en direct.</p>
      </div>

      {/* ONGLETS DES 3 MODÈLES */}
      <div className="flex gap-2 mb-4">
        {(['floral', 'classic', 'festive'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition ${activeTab === tab ? 'bg-teal-700 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
            {tab === 'floral' ? '🌸 Floral' : tab === 'classic' ? '🏆 Classique' : '🎉 Festif'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLONNE GAUCHE : CONTRÔLES */}
        <div className="lg:col-span-1 space-y-4">
          
          {/* UPLOAD IMAGE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <h3 className="font-bold text-sm text-teal-950 mb-2">📸 Image de fond</h3>
            {currentImage ? (
              <div>
                <img src={currentImage} alt="cert" className="w-full h-32 object-contain bg-slate-50 rounded border border-slate-200 mb-2" />
                <div className="flex gap-2">
                  <label className="flex-1 bg-teal-700 text-white font-bold py-2 rounded-lg text-xs cursor-pointer text-center">
                    Changer
                    <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && uploadImage(currentField, e.target.files[0])} className="hidden" />
                  </label>
                  <button onClick={() => setSchool({ ...school, [currentField]: null })} className="px-3 bg-rose-100 text-rose-700 rounded-lg text-xs font-bold">Suppr.</button>
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center cursor-pointer hover:border-teal-500">
                <span className="text-3xl mb-1">📄</span>
                <span className="text-xs font-bold text-slate-600">Cliquer pour ajouter</span>
                <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && uploadImage(currentField, e.target.files[0])} className="hidden" />
              </label>
            )}
          </div>

          {/* SLIDERS DE POSITION */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
            <h3 className="font-bold text-sm text-teal-950">📍 Position & Taille</h3>
            
            <div>
              <label className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Position verticale (haut ↔ bas)</span>
                <span className="text-teal-700">{layout.top}%</span>
              </label>
              <input type="range" min="0" max="80" value={layout.top} onChange={e => setLayout({ ...layout, top: Number(e.target.value) })} className="w-full accent-teal-600" />
            </div>
            
            <div>
              <label className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Centrage horizontal (gauche ↔ droite)</span>
                <span className="text-teal-700">{layout.left}%</span>
              </label>
              <input type="range" min="0" max="60" value={layout.left} onChange={e => setLayout({ ...layout, left: Number(e.target.value) })} className="w-full accent-teal-600" />
            </div>
            
            <div>
              <label className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Largeur du bloc de texte</span>
                <span className="text-teal-700">{layout.width}%</span>
              </label>
              <input type="range" min="30" max="100" value={layout.width} onChange={e => setLayout({ ...layout, width: Number(e.target.value) })} className="w-full accent-teal-600" />
            </div>
            
            <div>
              <label className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Taille du texte</span>
                <span className="text-teal-700">{layout.size}pt</span>
              </label>
              <input type="range" min="8" max="30" value={layout.size} onChange={e => setLayout({ ...layout, size: Number(e.target.value) })} className="w-full accent-teal-600" />
            </div>
            
            <div>
              <label className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                <span>Taille du titre</span>
                <span className="text-teal-700">{layout.titleSize}pt</span>
              </label>
              <input type="range" min="14" max="50" value={layout.titleSize} onChange={e => setLayout({ ...layout, titleSize: Number(e.target.value) })} className="w-full accent-teal-600" />
            </div>
          </div>

          {/* COULEURS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="font-bold text-sm text-teal-950">🎨 Couleurs</h3>
            
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600">Couleur du texte</label>
              <div className="flex items-center gap-2">
                <input type="color" value={layout.textColor} onChange={e => setLayout({ ...layout, textColor: e.target.value })} className="w-10 h-8 rounded cursor-pointer border border-slate-200" />
                <span className="text-xs font-mono text-slate-500">{layout.textColor}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600">Couleur d'accent (moyenne)</label>
              <div className="flex items-center gap-2">
                <input type="color" value={layout.accentColor} onChange={e => setLayout({ ...layout, accentColor: e.target.value })} className="w-10 h-8 rounded cursor-pointer border border-slate-200" />
                <span className="text-xs font-mono text-slate-500">{layout.accentColor}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {['#111827', '#ffffff', '#1e3a8a', '#ea580c', '#dc2626', '#16a34a', '#fbbf24'].map(c => (
                <button key={c} onClick={() => setLayout({ ...layout, textColor: c })} className="w-6 h-6 rounded-full border-2 border-white shadow" style={{ backgroundColor: c }} title={c}></button>
              ))}
            </div>
          </div>

          <button onClick={saveLayout} className={`w-full py-3 rounded-lg font-bold transition ${saved ? 'bg-emerald-600 text-white' : 'bg-teal-700 hover:bg-teal-800 text-white'}`}>
            {saved ? '✅ Enregistré !' : '💾 Enregistrer les réglages'}
          </button>
        </div>

        {/* COLONNE DROITE : APERÇU EN DIRECT */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sticky top-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-sm text-teal-950">👁️ Aperçu en direct</h3>
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">A4 Paysage</span>
            </div>
            
            {currentImage ? (
              <div className="relative w-full bg-slate-100 rounded-lg overflow-hidden" style={{ aspectRatio: '297 / 210' }}>
                <img src={currentImage} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
                
                {/* TEXTE EN APERÇU */}
                <div style={{ 
                  position: 'absolute', 
                  top: `${layout.top}%`, 
                  left: `${layout.left}%`, 
                  width: `${layout.width}%`, 
                  textAlign: 'center', 
                  fontFamily: 'Georgia, serif',
                  color: layout.textColor
                }}>
                  <div style={{ fontSize: `${layout.titleSize * 0.5}pt`, fontWeight: 'bold', marginBottom: '10px' }}>
                    CERTIFICAT DE SCOLARITÉ
                  </div>
                  <div style={{ fontSize: `${layout.size * 0.5}pt` }}>Nous certifions que</div>
                  <div style={{ fontSize: `${layout.size * 1.3}pt`, fontWeight: 'bold', margin: '8px 0' }}>
                    JOËL NJI
                  </div>
                  <div style={{ fontSize: `${layout.size * 0.5}pt` }}>
                    <strong>Matricule :</strong> GSB00001 · <strong>Classe :</strong> CM2 A
                  </div>
                  <div style={{ fontSize: `${layout.size * 0.5}pt`, marginTop: '10px' }}>
                    est régulièrement inscrit(e) dans notre établissement<br/>
                    pour l'année scolaire 2026-2027
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
                <div className="text-center text-slate-400">
                  <p className="text-4xl mb-2">🖼️</p>
                  <p className="text-sm font-bold">Uploadez une image pour voir l'aperçu</p>
                </div>
              </div>
            )}

            <p className="text-xs text-slate-500 mt-3 text-center">
              💡 Déplacez les curseurs pour ajuster en temps réel. Cliquez sur "Enregistrer" quand tout est parfait.
            </p>
          </div>
        </div>
      </div>

      {/* LOGO — section séparée */}
      <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-4">
        <h3 className="font-bold text-sm text-teal-950 mb-2">🏫 Logo de l'école (pour les bulletins)</h3>
        {school?.logo ? (
          <div className="flex items-center gap-4">
            <img src={school.logo} alt="logo" className="w-20 h-20 object-contain border rounded" />
            <label className="bg-teal-700 text-white font-bold px-4 py-2 rounded-lg text-sm cursor-pointer">
              Changer le logo
              <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && uploadImage('logo', e.target.files[0])} className="hidden" />
            </label>
          </div>
        ) : (
          <label className="inline-flex items-center gap-2 bg-teal-700 text-white font-bold px-4 py-2 rounded-lg text-sm cursor-pointer">
            📤 Ajouter le logo
            <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && uploadImage('logo', e.target.files[0])} className="hidden" />
          </label>
        )}
      </div>
    </div>
  );
}