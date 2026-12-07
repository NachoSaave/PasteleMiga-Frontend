import { boletasApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import Breadcrumb from '../components/Breadcrumb';
import { ErrorMessage, Loader, StatusBadge } from '../components/Feedback';
import { ESTADOS, formatFecha, formatFechaHora, formatPrecio } from '../utils/format';
import { Link } from 'react-router-dom';

export default function MisPedidos() {
  const { data, loading, error } = useAsync(() => boletasApi.mias(), []);
  return (
    <section className="container-xl page-head pb-5 mb-4">
      <Breadcrumb items={[{ label: 'Mis pedidos' }]} />
      <h1 className="h-page mb-4">Mis pedidos.</h1>
      {loading && <Loader />}
      <ErrorMessage mensaje={error} />
      {data && data.length === 0 && (
        <div className="empty-state">
          <div className="big">Todavía no has pedido nada.</div>
          <Link to="/catalogo" className="btn-miga mt-3">Ir al catálogo</Link>
        </div>
      )}
      {data && data.length > 0 && (
        <div className="form-card p-0 overflow-auto">
          <table className="table-miga">
            <thead>
              <tr><th>Nº</th><th>Fecha</th><th>Productos</th><th>Entrega</th><th>Estado</th><th className="num">Total</th></tr>
            </thead>
            <tbody>
              {data.map((b) => (
                <tr key={b.id}>
                  <td>#{String(b.id).padStart(5, '0')}</td>
                  <td>{formatFechaHora(b.fecha)}</td>
                  <td>{b.detalles.map((d) => `${d.cantidad}× ${d.producto.nombre}`).join(', ')}</td>
                  <td>{formatFecha(b.fechaEntrega)}</td>
                  <td><StatusBadge valor={b.estado} texto={ESTADOS[b.estado]} /></td>
                  <td className="num">{formatPrecio(b.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
