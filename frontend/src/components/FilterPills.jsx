/** Fila de filtros tipo "píldora". opciones: [{ valor, label }] */
export default function FilterPills({ opciones, activo, onChange }) {
  return (
    <div className="pill-row" role="tablist">
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="tab"
          aria-selected={activo === o.valor}
          className={`pill ${activo === o.valor ? 'active' : ''}`}
          onClick={() => onChange(o.valor)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
