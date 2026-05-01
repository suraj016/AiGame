export default function ChoicesRow({ choices, disabled, onPick }) {
  if (!choices?.length) return null;

  return (
    <div className="choices-row" role="group" aria-label="Quick choices">
      {choices.map((label, i) => (
        <button
          key={`${i}-${label.slice(0, 24)}`}
          type="button"
          className="choices-row__btn"
          disabled={disabled}
          onClick={() => onPick(label)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
