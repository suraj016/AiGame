import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/Loader.jsx";

export default function Signup() {
  const navigate = useNavigate();
  const { signup, isAuthenticated, loading } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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
          return;
        }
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
        <h1 className="auth-panel__title">Sign up</h1>
        <p className="auth-panel__lede">Create an account to save progress later.</p>

        {error ? (
          <p className="auth-panel__error" role="alert">
            {error}
          </p>
        ) : null}

        {success ? (
          <p className="auth-panel__success" role="status">
            {success}
          </p>
        ) : null}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-form__label" htmlFor="auth-signup-name">
            Display name <span className="auth-form__optional">(optional)</span>
          </label>
          <input
            id="auth-signup-name"
            name="displayName"
            type="text"
            autoComplete="nickname"
            className="auth-form__input"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="How we greet you"
          />

          <label className="auth-form__label" htmlFor="auth-signup-email">
            Email
          </label>
          <input
            id="auth-signup-email"
            name="email"
            type="email"
            autoComplete="email"
            className="auth-form__input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="auth-form__label" htmlFor="auth-signup-password">
            Password
          </label>
          <input
            id="auth-signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            className="auth-form__input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          <label className="auth-form__label" htmlFor="auth-signup-confirm">
            Confirm password
          </label>
          <input
            id="auth-signup-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            className="auth-form__input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            minLength={6}
            required
          />

          <button
            type="submit"
            className="auth-form__submit"
            disabled={submitting || Boolean(success)}
          >
            {submitting ? "Creating…" : "Create account"}
          </button>
        </form>

        <p className="auth-panel__footer">
          Already have an account?{" "}
          <Link className="auth-panel__link" to="/login">
            Log in
          </Link>
        </p>
        <p className="auth-panel__footer">
          <Link className="auth-panel__link auth-panel__link--muted" to="/home">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
