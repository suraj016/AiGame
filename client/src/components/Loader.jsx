export default function Loader({ label = "Narrator is writing…" }) {
  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <span className="message__avatar" aria-hidden>
        N
      </span>
      <div className="loader">
        <div className="loader__dots" aria-hidden>
          <span className="loader__dot" />
          <span className="loader__dot" />
          <span className="loader__dot" />
        </div>
        <span className="loader__text">{label}</span>
      </div>
    </div>
  );
}
