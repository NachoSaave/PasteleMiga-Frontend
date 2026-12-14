import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productosApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import QtyStepper from '../components/QtyStepper';
import ProductCard from '../components/ProductCard';
import { ErrorMessage, Loader } from '../components/Feedback';
import { formatPrecio } from '../utils/format';

export default function ProductoDetalle() {
  const { id } = useParams();
  const { data, loading, error } = useAsync(() => Promise.all([productosApi.obtener(id), productosApi.listar()]), [id]);
  const [cantidad, setCantidad] = useState(1);
  const { agregar } = useCart();
  const toast = useToast();

  if (loading) return <Loader />;
  if (error)
    return (
      <div className="container-xl py-5">
        <ErrorMessage mensaje={error} />
      </div>
    );

  const [p, todos] = data;
  const enOferta = p.precioOferta != null && p.precioOferta < p.precio;
  const relacionados = todos.filter((x) => x.id !== p.id && x.categoria?.id === p.categoria?.id).slice(0, 4);
  const max = Math.min(p.stock, 20);

  const anadir = () => {
    agregar(p, { cantidad });
    toast(`${cantidad} × ${p.nombre} en tu carrito`);
    setCantidad(1);
  };

  return (
    <>
      <section className="container-xl page-head">
        <Breadcrumb items={[{ label: 'Catálogo', to: '/catalogo' }, { label: p.nombre }]} />
        <div className="row g-5 align-items-center">
          <div className="col-lg-6">
            <img className="detail-img" src={p.imagen || '/img/hero.jpg'} alt={p.nombre} />
          </div>
          <div className="col-lg-6">
            <span className="eyebrow">{p.etiqueta || p.categoria?.nombre}</span>
            <h1 className="h-page mt-2">{p.nombre}</h1>
            <p className="muted">{p.resumen}</p>
            <div className="detail-price my-3">
              {formatPrecio(enOferta ? p.precioOferta : p.precio)}
              {enOferta && (
                <del className="ms-3 muted" style={{ fontSize: '1.2rem' }}>
                  {formatPrecio(p.precio)}
                </del>
              )}
            </div>
            {p.descripcion && p.descripcion !== p.resumen && <p>{p.descripcion}</p>}
            <ul className="small-note ps-3">
              <li>Categoría: {p.categoria?.nombre}</li>
              {p.etiqueta && <li>{p.etiqueta.includes('unidades') ? `Caja de ${p.etiqueta}` : `Rinde ${p.etiqueta}`}</li>}
              {p.personalizable && <li>Se puede personalizar con un mensaje</li>}
              {p.sinGluten && <li>Apta para celíacos: elaborada en zona separada</li>}
              <li>{p.stock > 0 ? `Quedan ${p.stock} disponibles` : 'Agotado por hoy'}</li>
            </ul>
            {p.stock > 0 ? (
              <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
                <QtyStepper value={cantidad} max={max} onChange={setCantidad} />
                <button type="button" className="btn-miga" onClick={anadir}>
                  Añadir al carrito · {formatPrecio((enOferta ? p.precioOferta : p.precio) * cantidad)}
                </button>
              </div>
            ) : (
              <p className="banner-err mt-3">Este dulce está agotado. Vuelve mañana o pídelo por encargo.</p>
            )}
            {p.personalizable && (
              <p className="mt-4">
                <Link to={`/crea-tu-pedido?producto=${p.id}`} className="btn-ghost">
                  Personalízala: porciones, acabado y mensaje <span className="arrow">↗</span>
                </Link>
              </p>
            )}
            <div className="info-sage mt-4">
              {p.alergenos ? `Contiene: ${p.alergenos.toLowerCase()}.` : 'Consulta los alérgenos en tienda.'} ¿Alergias? Consúltanos antes de pedir.
            </div>
          </div>
        </div>
      </section>

      {relacionados.length > 0 && (
        <section className="section">
          <div className="container-xl">
            <h2 className="h-section mb-4" style={{ fontSize: '2.2rem' }}>
              También te puede gustar.
            </h2>
            <div className="row g-4">
              {relacionados.map((r) => (
                <div className="col-6 col-lg-3" key={r.id}>
                  <ProductCard
                    producto={r}
                    onAgregar={(prod) => {
                      agregar(prod);
                      toast(`${prod.nombre} añadido al carrito`);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
