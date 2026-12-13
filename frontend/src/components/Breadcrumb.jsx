import { Link } from 'react-router-dom';

export default function Breadcrumb({ items }) {
  return (
    <nav className="breadcrumb-miga" aria-label="Ruta de navegación">
      <Link to="/">Inicio</Link>
      {items.map((it) => (
        <span key={it.label}>
          {' / '}
          {it.to ? <Link to={it.to}>{it.label}</Link> : it.label}
        </span>
      ))}
    </nav>
  );
}
