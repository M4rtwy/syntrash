import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { en } from "./en";
import { pl } from "./pl";

export type Lang = "en" | "pl";
export const languages: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "pl", label: "PL" },
];

const dictionaries: Record<Lang, Record<string, string>> = { en, pl };
const KEY = "syntrash.lang.v1";

function detect(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "pl") return saved;
  } catch {
    /* ignore */
  }
  return navigator.language?.toLowerCase().startsWith("pl") ? "pl" : "en";
}

type Vars = Record<string, string | number>;
type I18n = { lang: Lang; setLang: (lang: Lang) => void; t: (key: string, vars?: Vars) => string };

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detect);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    localStorage.setItem(KEY, next);
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: string, vars?: Vars) => {
      const text = dictionaries[lang][key] ?? en[key as keyof typeof en] ?? key;
      return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars?.[name] ?? ""));
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
