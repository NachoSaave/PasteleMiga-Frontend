import { Link } from 'react-router-dom';
import { boletasApi, productosApi, reportesApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { ErrorMessage, Loader, StatusBadge } from '../components/Feedback';
import { ESTADOS, formatFechaHora, formatPrecio } from '../utils/format';

export function BarrasDias({ datos }) {
  const entradas = Object.entries(datos || {});
  const max = Math.max(1, ...entradas.map(([, v]) => Number(v)));
  return (
    <div className="bar-chart">
      {entradas.map(([dia, v]) => (
        <div className="bar" key={dia}>
          <span className="v">{Number(v) > 0 ? formatPrecio(v).replace(',00', '') : ''}</span>
          <span className="fill" style={{ height: `${(Number(v) / max) * 100}%` }} />
          <span className="mt-1">{new Date(dia + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data, loading, error } = useAsync(
    () => Promise.all([reportesApi.resumen(), boletasApi.listar(), productosApi.criticos()]),
    [],
  );
  if (loading) return <Loader />;
  if (error) return <ErrorMessage mensaje={error} />;
  const [r, boletas, criticos] = data;

  const kpis = [
    { label: 'Ventas totales', value: formatPrecio(r.ventasTotales) },
    { label: 'Órdenes', value: r.totalOrdenes },
    { label: 'Ticket promedio', value: formatPrecio(r.ticketPromedio) },
    { label: 'Clientes', value: r.totalClientes },
    { label: 'Productos', value: r.totalProductos },
    { label: 'Stock crítico', value: r.productosCriticos, alerta: r.productosCriticos > 0 },
  ];

  return (
    <>
      <div className="admin-top">
        <div>
          <span className="eyebrow">Panel de administración</span>
          <h1>Buenos días, obrador.</h1>
        </div>
        <Link to="/admin/productos/nuevo" className="btn-miga">+ Nuevo producto</Link>
      </div>
      <div className="row g-3 mb-4">
        {kpis.map((k) => (
          <div className="col-6 col-md-4 col-xl-2" key={k.label}>
            <div className={`kpi ${k.alerta ? 'alert-kpi' : ''}`}>
              <div className="label">{k.label}</div>
              <div className="value">{k.value}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="row g-4">
        <div className="col-xl-7">
          <div className="admin-card h-100">
            <h2 style={{ fontSize: '1.6rem' }}>Ventas de los últimos 7 días</h2>
            <BarrasDias datos={r.ventasPorDia} />
          </div>
        </div>
        <div className="col-xl-5">
          <div className="admin-card h-100">
            <div className="d-flex justify-content-between align-items-center">
              <h2 style={{ fontSize: '1.6rem' }}>Stock crítico</h2>
              <Link to="/admin/productos/criticos" className="small-note">Ver todos</Link>
            </div>
            {criticos.length === 0 ? (
              <p className="small-note">Todo el mostrador está bien surtido.</p>
            ) : (
              <table className="table-miga">
                <tbody>
                  {criticos.slice(0, 5).map((p) => (
                    <tr key={p.id}>
                      <td>{p.nombre}</td>
                      <td className="num stock-alert">{p.stock} / mín. {p.stockCritico}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {r.mensajesSinLeer > 0 && (
              <p className="banner-ok mt-3 mb-0">
                Tienes {r.mensajesSinLeer} mensaje(s) sin leer. <Link to="/admin/mensajes" style={{ textDecoration: 'underline' }}>Ver</Link>
              </p>
            )}
          </div>
        </div>
        <div className="col-12">
          <div className="admin-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 style={{ fontSize: '1.6rem' }}>Últimas órdenes</h2>
              <Link to="/admin/ordenes" className="small-note">Ver todas</Link>
            </div>
            <div className="overflow-auto">
              <table className="table-miga">
                <thead>
                  <tr><th>Nº</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th className="num">Total</th></tr>
                </thead>
                <tbody>
                  {boletas.slice(0, 5).map((b) => (
                    <tr key={b.id}>
                      <td><Link to={`/admin/ordenes/${b.id}`}>#{String(b.id).padStart(5, '0')}</Link></td>
                      <td>{b.nombreCliente}</td>
                      <td>{formatFechaHora(b.fecha)}</td>
                      <td><StatusBadge valor={b.estado} texto={ESTADOS[b.estado]} /></td>
                      <td className="num">{formatPrecio(b.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
