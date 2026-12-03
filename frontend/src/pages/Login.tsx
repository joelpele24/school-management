import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useLanguage } from '../LanguageContext';
import { Language } from '../i18n';

export function Login() {
  const { login } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const nav = useNavigate();
  const [email, setEmail] = useState('admin@school.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); 
    setLoading(true);
    
    try {
      await login(email, password);
      nav('/dashboard', { replace: true });
    } catch (err: any) {
      console.log("ERREUR LOGIN FRONTEND:", err);
      setError(err.response?.data?.error || t('loginError'));
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-teal-900 p-4 relative">
      <div className="absolute top-4 right-4 flex gap-2">
        <select value={lang} onChange={(e) => setLang(e.target.value as Language)}
          className="border border-teal-700 bg-teal-800 text-white rounded-lg px-3 py-1.5 text-sm font-semibold outline-none cursor-pointer">
          <option value="fr">🇫🇷 {t('french')}</option>
          <option value="en">🇬🇧 {t('english')}</option>
        </select>
      </div>

      <form onSubmit={submit} className="bg-white rounded-2xl p-7 w-full max-w-sm shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-xl bg-teal-700 grid place-items-center text-white text-xl font-black mb-3">K</div>
          <h1 className="text-xl font-extrabold text-teal-950">{t('loginTitle')}</h1>
        </div>
        
        <label className="block text-[12.5px] font-semibold mb-1.5">{t('email')}</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 mb-3 focus:border-teal-500 outline-none" />
          
        <label className="block text-[12.5px] font-semibold mb-1.5">{t('password')}</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-teal-500 outline-none" />
          
        {error && <p className="text-[12px] text-rose-600 mt-2 font-bold bg-rose-50 p-2 rounded">{error}</p>}
        
        <button type="submit" disabled={loading}
          className="w-full bg-teal-700 text-white font-bold rounded-lg py-2 mt-5 hover:bg-teal-800 transition disabled:opacity-50">
          {loading ? '...' : t('loginBtn')}
        </button>
      </form>
    </div>
  );
}