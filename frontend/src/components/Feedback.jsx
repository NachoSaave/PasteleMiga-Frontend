export function ErrorMessage({ mensaje }) {
  if (!mensaje) return null;
  return (
    <div className="banner-err" role="alert">
      {mensaje}
    </div>
  );
}

export function Loader({ texto = 'Sacando del horno…' }) {
  return (
    <div className="text-center py-5 muted" aria-live="polite">
      <div className="spinner-border spinner-border-sm me-2" role="status" style={{ color: 'var(--miga-plum)' }} />
      {texto}
    </div>
  );
}

export function StatusBadge({ valor, texto }) {
  return <span className={`status ${valor}`}>{texto || valor}</span>;
}
