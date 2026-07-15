export default function Input({ label, error, hint, className = "", id, required, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label} {required && <span className="text-brand-600">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`rounded-xl border px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint
          focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none transition-shadow
          ${error ? "border-red-300" : "border-ink/10"} ${className}`}
        {...props}
      />
      {hint && !error && <span className="text-xs text-ink-faint">{hint}</span>}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
