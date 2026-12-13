import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrecio } from '../utils/format';

/** Tarjeta de producto del catálogo. Recibe el producto y qué hacer al pulsar "+". */
export default function ProductCard({ producto, onAgregar }) {
  const [hecho, setHecho] = useState(false);
  const enOferta = producto.precioOferta != null && producto.precioOferta < producto.precio;
  const agotado = producto.stock <= 0;

  const agregar = () => {
    onAgregar?.(producto);
    setHecho(true);
    setTimeout(() => setHecho(false), 1200);
  };

  return (
    <article className="product-card" data-testid="product-card">
      <Link to={`/producto/${producto.id}`} className="thumb">
        <img src={producto.imagen || '/img/hero.jpg'} alt={producto.nombre} loading="lazy" />
        {enOferta ? (
          <span className="badge-tag sale">Oferta</span>
        ) : (
          producto.etiqueta && <span className="badge-tag">{producto.etiqueta}</span>
        )}
      </Link>
      <h3>
        <Link to={`/producto/${producto.id}`}>{producto.nombre}</Link>
      </h3>
      <p className="summary">{producto.resumen}</p>
      <div className="foot">
        <span className="price">
          {formatPrecio(enOferta ? producto.precioOferta : producto.precio)}
          {enOferta && <del>{formatPrecio(producto.precio)}</del>}
        </span>
        {agotado ? (
          <span className="small-note">Agotado</span>
        ) : (
          <button
            type="button"
            className={`add-btn ${hecho ? 'done' : ''}`}
            onClick={agregar}
            aria-label={`Añadir ${producto.nombre} al carrito`}
          >
            {hecho ? '✓' : '+'}
          </button>
        )}
      </div>
    </article>
  );
}
