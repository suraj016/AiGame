import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/Loader.jsx";

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="page page--auth">
        <Loader label="Loading…" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (result.ok) {
        navigate("/home", { replace: true });
      } else {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page page--auth">
      <div className="auth-panel">
        <h1 className="auth-panel__title">Log in</h1>
        <p className="auth-panel__lede">Welcome back. Continue your adventures.</p>

        {error ? (
          <p className="auth-panel__error" role="alert">
            {error}
          </p>
        ) : null}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-form__label" htmlFor="auth-login-email">
            Email
          </label>
          <input
            id="auth-login-email"
            name="email"
            type="email"
            autoComplete="email"
            className="auth-form__input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="auth-form__label" htmlFor="auth-login-password">
            Password
          </label>
          <input
            id="auth-login-password"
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

        <p className="auth-panel__footer">
          No account?{" "}
          <Link className="auth-panel__link" to="/signup">
            Sign up
          </Link>
        </p>
        <p className="auth-panel__footer">
          <Link className="auth-panel__link auth-panel__link--muted" to="/home">
            ← Back to home
          </Link>
          {" · "}
          <Link className="auth-panel__link auth-panel__link--muted" to="/game">
            Play as guest
          </Link>
        </p>
      </div>
    </div>
  );
}
