import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/Loader.jsx";
import bgImage from "../assets/backgroundimage.jpg";

export default function Landing() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, signup, isAuthenticated, loading } = useAuth();

  const modeParam = searchParams.get("mode");
  const [tab, setTab] = useState(() =>
    modeParam === "signup" ? "signup" : "login"
  );

  useEffect(() => {
    setTab(searchParams.get("mode") === "signup" ? "signup" : "login");
  }, [searchParams]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="page page--landing page--landing--loading">
        <Loader label="Loading…" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  const goTab = (next) => {
    setTab(next);
    setError("");
    setSuccess("");
    setSearchParams(next === "signup" ? { mode: "signup" } : {}, { replace: true });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (result.ok) navigate("/home", { replace: true });
      else setError(result.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await signup(email, password, displayName);
      if (result.ok) {
        if (result.needsEmailConfirmation) {
          setSuccess(
            "Check your email for a confirmation link, then log in here."
          );
        } else {
          navigate("/home", { replace: true });
        }
      } else {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page page--landing">
      <div className="landing-hero">
        <div className="landing-hero__bg" aria-hidden>
          <img
            className="landing-hero__img"
            src={bgImage}
            alt=""
            decoding="async"
          />
        </div>
        <div className="landing-hero__scrim" aria-hidden />

        <main className="landing-auth">
          <div className="landing-auth__panel">
            <div className="landing-auth__brand">
              <p className="landing-auth__badge">Interactive fiction</p>
              <h1 className="landing-auth__title">AI Adventure</h1>
              {/* <p className="landing-auth__tagline">
                Type what you do — the world answers with atmosphere and choices.
              </p>
              <ul className="landing-auth__highlights" aria-label="Highlights">
                <li className="landing-auth__highlight">Do, say, or steer the story</li>
                <li className="landing-auth__highlight">Numbered choices &amp; rich scenes</li>
                <li className="landing-auth__highlight">Optional account — guest play welcome</li>
              </ul> */}
            </div>

            <div className="landing-tabs" role="tablist" aria-label="Account">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "login"}
                className={`landing-tab ${tab === "login" ? "landing-tab--active" : ""}`}
                onClick={() => goTab("login")}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "signup"}
                className={`landing-tab ${tab === "signup" ? "landing-tab--active" : ""}`}
                onClick={() => goTab("signup")}
              >
                Sign up
              </button>
            </div>

            {tab === "login" ? (
              <>
                {error ? (
                  <p className="auth-panel__error landing-auth__alert" role="alert">
                    {error}
                  </p>
                ) : null}
                <form className="auth-form auth-form--landing" onSubmit={handleLogin}>
                  <label className="auth-form__label" htmlFor="land-login-email">
                    Email
                  </label>
                  <input
                    id="land-login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className="auth-form__input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <label
                    className="auth-form__label"
                    htmlFor="land-login-password"
                  >
                    Password
                  </label>
                  <input
                    id="land-login-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    className="auth-form__input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    className="auth-form__submit"
                    disabled={submitting}
                  >
                    {submitting ? "Signing in…" : "Log in"}
                  </button>
                </form>
            </>
          ) : (
              <>
                {error ? (
                  <p className="auth-panel__error landing-auth__alert" role="alert">
                    {error}
                  </p>
                ) : null}
                {success ? (
                  <p className="auth-panel__success landing-auth__alert" role="status">
                    {success}
                  </p>
                ) : null}
                <form className="auth-form auth-form--landing" onSubmit={handleSignup}>
                  <label className="auth-form__label" htmlFor="land-su-name">
                    Display name{" "}
                    <span className="auth-form__optional">(optional)</span>
                  </label>
                  <input
                    id="land-su-name"
                    name="displayName"
                    type="text"
                    autoComplete="nickname"
                    className="auth-form__input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How we greet you"
                    disabled={Boolean(success)}
                  />
                  <label className="auth-form__label" htmlFor="land-su-email">
                    Email
                  </label>
                  <input
                    id="land-su-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className="auth-form__input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={Boolean(success)}
                  />
                  <label
                    className="auth-form__label"
                    htmlFor="land-su-password"
                  >
                    Password
                  </label>
                  <input
                    id="land-su-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    className="auth-form__input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                    disabled={Boolean(success)}
                  />
                  <label
                    className="auth-form__label"
                    htmlFor="land-su-confirm"
                  >
                    Confirm password
                  </label>
                  <input
                    id="land-su-confirm"
                    name="confirm"
                    type="password"
                    autoComplete="new-password"
                    className="auth-form__input"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    minLength={6}
                    required
                    disabled={Boolean(success)}
                  />
                  <button
                    type="submit"
                    className="auth-form__submit"
                    disabled={submitting || Boolean(success)}
                  >
                    {submitting ? "Creating…" : "Create account"}
                  </button>
                </form>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
