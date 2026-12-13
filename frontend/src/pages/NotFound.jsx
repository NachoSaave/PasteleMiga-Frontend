import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container-xl empty-state py-5 my-5">
      <div className="display">404</div>
      <p className="big mt-3">Esta página se quedó en el horno.</p>
      <Link to="/" className="btn-miga mt-3">Volver al inicio</Link>
    </section>
  );
}
