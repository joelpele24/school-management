import { useLanguage } from '../LanguageContext';

export function Placeholder() {
  const { t } = useLanguage();
  return (
    <div className="p-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center max-w-2xl mx-auto mt-12">
        <div className="text-6xl mb-4">🚧</div>
        <h1 className="text-2xl font-extrabold text-teal-950 mb-2">{t('underConstruction')}</h1>
        <p className="text-slate-500">{t('underConstructionDesc')}</p>
      </div>
    </div>
  );
}