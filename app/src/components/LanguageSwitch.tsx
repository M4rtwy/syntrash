import { languages, useI18n } from "../i18n/i18n";

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`lang ${className}`} role="group" aria-label={t("lang.label")}>
      {languages.map((l) => (
        <button
          key={l.code}
          className={`lang__btn${l.code === lang ? " lang__btn--active" : ""}`}
          aria-pressed={l.code === lang}
          onClick={() => setLang(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
