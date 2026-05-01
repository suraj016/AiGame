export default function Controls({
  onUndo,
  onRetry,
  onEdit,
  onClear,
  disabled,
}) {
  return (
    <div className="controls" aria-label="Story controls">
      <button type="button" className="controls__btn" onClick={onUndo} disabled={disabled}>
        Undo
      </button>
      <button type="button" className="controls__btn" onClick={onRetry} disabled={disabled}>
        Retry
      </button>
      <button type="button" className="controls__btn" onClick={onEdit} disabled={disabled}>
        Edit
      </button>
      <button
        type="button"
        className="controls__btn controls__btn--danger"
        onClick={onClear}
        disabled={disabled}
      >
        Clear
      </button>
    </div>
  );
}
