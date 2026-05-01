import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function MetaBar({
  playerName,
  age,
  genre,
  turns,
  trialsRemaining,
  freeTrialLimit,
  onNewGame,
  disabled,
}) {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="meta-bar" aria-label="Session info">
      <Link className="meta-bar__home" to="/home">
        ← Home
      </Link>
      {isAuthenticated ? (
        <div className="meta-bar__account">
          <span className="meta-bar__account-label" title={user.email}>
            {user.displayName || user.email}
          </span>
          <button type="button" className="meta-bar__logout" onClick={logout}>
            Log out
          </button>
        </div>
      ) : null}
      <div className="meta-bar__badges">
        <span className="meta-bar__badge meta-bar__badge--name">{playerName}</span>
        <span className="meta-bar__badge meta-bar__badge--age">Age {age}</span>
        <span className="meta-bar__badge meta-bar__badge--genre">{genre}</span>
        <span className="meta-bar__badge meta-bar__badge--turns">
          Turns {turns}
        </span>
        <span
          className="meta-bar__badge meta-bar__badge--trials"
          title="Successful narrator replies left on this device"
        >
          Trials {trialsRemaining}/{freeTrialLimit}
        </span>
      </div>
      <button
        type="button"
        className="meta-bar__new"
        onClick={onNewGame}
        disabled={disabled}
      >
        New game
      </button>
    </header>
  );
}
