import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'ka' | 'en';

/** ტექსტი ორ ენაზე: { ka: 'ქართული', en: 'English' } */
export type Localized = { ka: string; en: string };

const STORAGE_KEY = 'leville-lang';

const titles: Localized = {
  ka: 'Leville Jewellery — ბათუმი',
  en: 'Leville Jewellery — Batumi',
};

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** აბრუნებს ტექსტს მიმდინარე ენაზე */
  t: (text: Localized) => string;
};

const LangContext = createContext<LangContextValue | null>(null);

function initialLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ka';
  } catch {
    return 'ka';
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = titles[lang];
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ბრაუზერი შენახვას თუ არ უშვებს — არჩევანი მხოლოდ ამ ვიზიტზე იმოქმედებს */
    }
  }, []);

  const t = useCallback((text: Localized) => text[lang], [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}

/** ქარ / ENG გადამრთველი */
export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLang();
  const options: { id: Lang; label: string; title: string }[] = [
    { id: 'ka', label: 'ქარ', title: 'ქართული' },
    { id: 'en', label: 'ENG', title: 'English' },
  ];
  return (
    <div role="group" aria-label="ენა / Language" className={`flex rounded-full border border-gold-200 p-0.5 text-xs ${className}`}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => setLang(o.id)}
          aria-pressed={lang === o.id}
          title={o.title}
          className={`rounded-full px-2.5 py-1 transition-colors duration-300 ${
            lang === o.id ? 'bg-gold-400 text-cream-50' : 'text-charcoal-800/70 hover:text-gold-500'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
