import { Link } from 'react-router-dom';

export default function Brand({ to = '/', className = '' }) {
  return (
    <Link to={to} className={`brand ${className}`} aria-label="Miga, ir al inicio">
      <span className="word">miga.</span>
      <span className="tag">Pastelería artesana</span>
    </Link>
  );
}
