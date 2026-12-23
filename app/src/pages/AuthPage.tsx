import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { brand, pose } from "../assets";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { useI18n } from "../i18n/i18n";
import { useAuth } from "../state/auth";

type Props = { mode: "login" | "signup" };

export default function AuthPage({ mode }: Props) {
  const { user, signUp, logIn } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isSignup = mode === "signup";
  const to = (location.state as { from?: string } | null)?.from ?? "/learn";

  // logging in can re-render this page before navigate() below takes effect, so both must go to the same place
  if (user) return <Navigate to={to} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return setError(t("auth.err.name"));
    if (isSignup && !/^\S+@\S+\.\S+$/.test(email)) return setError(t("auth.err.email"));
    if (password.length < 6) return setError(t("auth.err.password"));
    setError(null);
    (isSignup ? signUp : logIn)(name);
    navigate(to, { replace: true });
  };

  return (
    <div className="auth">
      <div className="auth__panel">
        <LanguageSwitch className="lang--auth" />
        <Link to="/" className="auth__logo" aria-label={t("auth.homeAria")}>
          <img src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
        </Link>

        <h1 className="auth__title">{t(isSignup ? "auth.signup.title" : "auth.login.title")}</h1>
        <p className="auth__sub">{t(isSignup ? "auth.signup.sub" : "auth.login.sub")}</p>

        <form className="auth__form" onSubmit={submit} noValidate>
          <label className="field">
            <span>{t(isSignup ? "auth.username" : "auth.usernameOrEmail")}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" placeholder="trashpanda_42" />
          </label>
          {isSignup && (
            <label className="field">
              <span>{t("auth.email")}</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
            </label>
          )}
          <label className="field">
            <span>{t("auth.password")}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignup ? "new-password" : "current-password"}
              placeholder="••••••••"
            />
          </label>
          {error && (
            <p className="auth__error" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn--block" type="submit">
            {t(isSignup ? "auth.createAccount" : "auth.logIn")}
          </button>
        </form>

        <p className="auth__switch">
          {isSignup ? (
            <>
              {t("auth.haveAccount")} <Link to="/login">{t("auth.logIn")}</Link>
            </>
          ) : (
            <>
              {t("auth.new")} <Link to="/signup">{t("auth.createFree")}</Link>
            </>
          )}
        </p>
        <p className="auth__note">{t("auth.note")}</p>
      </div>

      <div className="auth__art" aria-hidden="true">
        <div className="auth__glow" />
        <img src={pose(isSignup ? "pose-14-coding" : "pose-10-wave")} alt="" />
        <p className="bubble">{t(isSignup ? "auth.bubble.signup" : "auth.bubble.login")}</p>
      </div>
    </div>
  );
}
