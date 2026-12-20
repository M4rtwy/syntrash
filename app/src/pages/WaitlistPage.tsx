import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { brand, pose } from "../assets";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { useI18n } from "../i18n/i18n";

type Status = "idle" | "sending" | "done";

/** Shown instead of login and sign up until real accounts exist: collects emails for a launch notice. */
export default function WaitlistPage() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState(""); // honeypot: humans leave it empty
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(t("wait.err.email"));
    setError(null);
    setStatus("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), lang, website: trap }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
    } catch {
      setStatus("idle");
      setError(t("wait.err.server"));
    }
  };

  return (
    <div className="auth">
      <div className="auth__panel">
        <LanguageSwitch className="lang--auth" />
        <Link to="/" className="auth__logo" aria-label={t("auth.homeAria")}>
          <img src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
        </Link>

        <h1 className="auth__title">{t("wait.title")}</h1>
        <p className="auth__sub">{t("wait.text")}</p>

        {status === "done" ? (
          <p className="auth__ok" role="status">
            {t("wait.ok")}
          </p>
        ) : (
          <form className="auth__form" onSubmit={submit} noValidate>
            <label className="field">
              <span>{t("wait.email")}</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
            </label>
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
            {error && (
              <p className="auth__error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn--block" type="submit" disabled={status === "sending"}>
              {t("wait.button")}
            </button>
          </form>
        )}

        <p className="auth__note">{t("wait.consent")}</p>
        <p className="auth__switch">
          <Link to="/">{t("wait.back")}</Link>
        </p>
      </div>

      <div className="auth__art" aria-hidden="true">
        <div className="auth__glow" />
        <img src={pose("pose-14-coding")} alt="" />
        <p className="bubble">{t("wait.bubble")}</p>
      </div>
    </div>
  );
}
