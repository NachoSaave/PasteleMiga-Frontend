import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { categoriasApi, productosApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import FilterPills from '../components/FilterPills';
import Breadcrumb from '../components/Breadcrumb';
import { ErrorMessage, Loader } from '../components/Feedback';

export const SIN_GLUTEN = 'sin-gluten';

/** Filtra productos por categoría (nombre), "sin gluten" y texto. Exportada para pruebas. */
export function filtrarProductos(productos, filtro, texto) {
  const q = texto.trim().toLowerCase();
  return productos.filter((p) => {
    const okFiltro =
      filtro === 'todos' || (filtro === SIN_GLUTEN ? p.sinGluten : p.categoria?.nombre === filtro);
    const okTexto = !q || p.nombre.toLowerCase().includes(q) || (p.resumen || '').toLowerCase().includes(q);
    return okFiltro && okTexto;
  });
}

export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const filtro = params.get('categoria') || 'todos';
  const [texto, setTexto] = useState('');
  const { data, loading, error } = useAsync(() => Promise.all([productosApi.listar(), categoriasApi.listar()]), []);
  const { agregar } = useCart();
  const toast = useToast();

  const [productos, categorias] = data || [[], []];
  const opciones = useMemo(
    () => [
      { valor: 'todos', label: 'Todos' },
      ...categorias.map((c) => ({ valor: c.nombre, label: c.nombre })),
      { valor: SIN_GLUTEN, label: 'Sin gluten' },
    ],
    [categorias],
  );
  const visibles = filtrarProductos(productos, filtro, texto);

  const cambiarFiltro = (v) => (v === 'todos' ? setParams({}) : setParams({ categoria: v }));

  return (
    <>
      <section className="container-xl page-head">
        <Breadcrumb items={[{ label: 'Catálogo' }]} />
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2">
          <h1 className="h-page">Nuestro catálogo de caprichos.</h1>
          <span style={{ fontSize: '.84rem' }} className="mb-3">
            {visibles.length} {visibles.length === 1 ? 'dulce' : 'dulces'} · Hechos bajo pedido
          </span>
        </div>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">
          <FilterPills opciones={opciones} activo={filtro} onChange={cambiarFiltro} />
          <input
            type="search"
            className="search-input"
            placeholder="Buscar tu próximo capricho…"
            aria-label="Buscar productos"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </div>
      </section>

      <section className="container-xl pb-5 mb-4">
        {loading && <Loader />}
        <ErrorMessage mensaje={error} />
        {!loading && !error && visibles.length === 0 && (
          <div className="empty-state">
            <div className="big">No encontramos ese capricho.</div>
            <p className="muted">Prueba con otra palabra o explora otra categoría.</p>
          </div>
        )}
        <div className="row g-4">
          {visibles.map((p) => (
            <div className="col-6 col-lg-3" key={p.id}>
              <ProductCard
                producto={p}
                onAgregar={(prod) => {
                  agregar(prod);
                  toast(`${prod.nombre} añadido al carrito`);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blush cta-band">
        <div className="container-xl d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="h-section mb-1" style={{ fontSize: '2.3rem' }}>
              ¿Tienes algo especial en mente?
            </h2>
            <p className="muted mb-0" style={{ fontSize: '.86rem' }}>
              Elige el sabor, las porciones y ese detalle que la hace tuya.
            </p>
          </div>
          <Link to="/crea-tu-pedido" className="btn-miga" style={{ minWidth: 180 }}>
            Crea tu pedido <span className="arrow">↗</span>
          </Link>
        </div>
      </section>
    </>
  );
}
