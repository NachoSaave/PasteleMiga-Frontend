/**
 * Campo de formulario con etiqueta, ayuda y mensaje de error.
 * as: 'input' | 'select' | 'textarea'
 */
export default function FormField({ label, name, as = 'input', error, estado, hint, children, ...props }) {
  const id = props.id || `f-${name}`;
  const Tag = as;
  return (
    <div className={`field ${estado || ''}`}>
      {label && <label htmlFor={id}>{label}</label>}
      <Tag id={id} name={name} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...props}>
        {children}
      </Tag>
      {error ? (
        <div className="error" id={`${id}-err`} role="alert">
          {error}
        </div>
      ) : (
        hint && <div className="hint">{hint}</div>
      )}
    </div>
  );
}
