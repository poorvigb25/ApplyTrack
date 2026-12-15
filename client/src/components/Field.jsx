export function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

export const Input = ({ label, error, ...props }) => (
  <Field label={label} error={error}>
    <input className={error ? 'invalid' : ''} aria-invalid={!!error} {...props} />
  </Field>
);

export const Select = ({ label, error, options, blank, ...props }) => (
  <Field label={label} error={error}>
    <select {...props}>
      {blank && <option value="">{blank}</option>}
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  </Field>
);

export const Textarea = ({ label, error, ...props }) => (
  <Field label={label} error={error}>
    <textarea className={error ? 'invalid' : ''} aria-invalid={!!error} {...props} />
  </Field>
);
