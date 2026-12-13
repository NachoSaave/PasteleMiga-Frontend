import { productosApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import Breadcrumb from '../components/Breadcrumb';
import { ErrorMessage, Loader } from '../components/Feedback';

export default function Ofertas() {
  const { data, loading, error } = useAsync(() => productosApi.ofertas(), []);
  const { agregar } = useCart();
  const toast = useToast();

  return (
    <section className="container-xl page-head pb-5 mb-5">
      <Breadcrumb items={[{ label: 'Ofertas' }]} />
      <h1 className="h-page">Dulces con descuento.</h1>
      <p className="muted mb-4">Mismo cariño, mejor precio. Solo mientras duren en el mostrador.</p>
      {loading && <Loader />}
      <ErrorMessage mensaje={error} />
      {data && data.length === 0 && (
        <div className="empty-state">
          <div className="big">Hoy no hay ofertas.</div>
          <p className="muted">Vuelve pronto: cambiamos el mostrador cada semana.</p>
        </div>
      )}
      <div className="row g-4">
        {(data || []).map((p) => (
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
  );
}
