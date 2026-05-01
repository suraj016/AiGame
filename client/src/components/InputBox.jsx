export default function InputBox({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder,
}) {
  const submit = () => {
    if (!value.trim() || disabled) return;
    onSubmit();
  };

  return (
    <div className="input-box">
      <textarea
        className="input-box__field"
        rows={2}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="Your action or message"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />
      <button
        type="button"
        className="input-box__send"
        disabled={disabled || !value.trim()}
        onClick={submit}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path d="M2.5 10L18 3l-4 7-4-1-3 6-1-6-7.5 1z" />
        </svg>
        Send
      </button>
    </div>
  );
}
