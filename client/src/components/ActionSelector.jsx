const MODES = [
  { key: "do", label: "Do", hint: "Action" },
  { key: "say", label: "Say", hint: "Dialogue" },
  { key: "story", label: "Story", hint: "Narration" },
];

export default function ActionSelector({ mode, onModeChange, disabled }) {
  return (
    <div className="action-selector" role="tablist" aria-label="Action mode">
      {MODES.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          className={`action-selector__btn ${mode === item.key ? "is-active" : ""}`}
          aria-selected={mode === item.key}
          onClick={() => onModeChange(item.key)}
          disabled={disabled}
        >
          <span className="action-selector__label">{item.label}</span>
          <span className="action-selector__hint">{item.hint}</span>
        </button>
      ))}
    </div>
  );
}
