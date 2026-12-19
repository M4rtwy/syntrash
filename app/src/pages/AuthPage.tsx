import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { brand, pose } from "../assets";
import { useAuth } from "../state/auth";

type Props = { mode: "login" | "signup" };

export default function AuthPage({ mode }: Props) {
  const { user, signUp, logIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isSignup = mode === "signup";
  const to = (location.state as { from?: string } | null)?.from ?? "/learn";

  if (user) return <Navigate to="/learn" replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return setError("Pick a username with at least 3 characters.");
    if (isSignup && !/^\S+@\S+\.\S+$/.test(email)) return setError("That email does not look right.");
    if (password.length < 6) return setError("Use a password with at least 6 characters.");
    setError(null);
    (isSignup ? signUp : logIn)(name);
    navigate(to, { replace: true });
  };

  return (
    <div className="auth">
      <div className="auth__panel">
        <Link to="/" className="auth__logo" aria-label="Syntrash home">
          <img src={brand("syntrash-logo-on-dark")} alt="Syntrash" />
        </Link>

        <h1 className="auth__title">{isSignup ? "Save your progress" : "Welcome back"}</h1>
        <p className="auth__sub">
          {isSignup
            ? "Create a free profile so your streak survives a new laptop."
            : "Log in to pick up where you left off. Your streak is waiting."}
        </p>

        <form className="auth__form" onSubmit={submit} noValidate>
          <label className="field">
            <span>{isSignup ? "Username" : "Username or email"}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" placeholder="trashpanda_42" />
          </label>
          {isSignup && (
            <label className="field">
              <span>Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
            </label>
          )}
          <label className="field">
            <span>Password</span>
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
            {isSignup ? "Create account" : "Log in"}
          </button>
        </form>

        <p className="auth__switch">
          {isSignup ? (
            <>
              Already have an account? <Link to="/login">Log in</Link>
            </>
          ) : (
            <>
              New here? <Link to="/signup">Create a free account</Link>
            </>
          )}
        </p>
        <p className="auth__note">Demo mode: there is no server yet, so your profile is kept only in this browser.</p>
      </div>

      <div className="auth__art" aria-hidden="true">
        <div className="auth__glow" />
        <img src={pose(isSignup ? "pose-14-coding" : "pose-10-wave")} alt="" />
        <p className="bubble">{isSignup ? "No spam. I eat spam." : "Back already? I did not miss you. Much."}</p>
      </div>
    </div>
  );
}
