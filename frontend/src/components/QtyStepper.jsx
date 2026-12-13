export default function QtyStepper({ value, min = 1, max = 99, onChange }) {
  return (
    <div className="qty" role="group" aria-label="Cantidad">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Restar uno">
        −
      </button>
      <span data-testid="qty-value">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Sumar uno">
        +
      </button>
    </div>
  );
}
