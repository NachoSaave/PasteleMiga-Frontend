import { reportesApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { ErrorMessage, Loader } from '../components/Feedback';
import { formatPrecio } from '../utils/format';
import { BarrasDias } from './Dashboard';

export default function Reportes() {
  const { data: r, loading, error } = useAsync(() => reportesApi.resumen(), []);
  if (loading) return <Loader />;
  if (error) return <ErrorMessage mensaje={error} />;
  const cats = Object.entries(r.unidadesPorCategoria);
  const maxCat = Math.max(1, ...cats.map(([, v]) => v));
  const tasaRechazo = r.totalOrdenes + r.ordenesRechazadas ? Math.round((r.ordenesRechazadas / (r.totalOrdenes + r.ordenesRechazadas)) * 100) : 0;

  return (
    <>
      <div className="admin-top">
        <h1>Reportes</h1>
        <button type="button" className="btn-ghost" onClick={() => window.print()}>Imprimir reporte</button>
      </div>
      <div className="row g-3 mb-4">
        {[
          ['Ventas totales', formatPrecio(r.ventasTotales)],
          ['Órdenes pagadas', r.totalOrdenes],
          ['Pagos rechazados', `${r.ordenesRechazadas} (${tasaRechazo} %)`],
          ['Ticket promedio', formatPrecio(r.ticketPromedio)],
        ].map(([l, v]) => (
          <div className="col-6 col-lg-3" key={l}><div className="kpi"><div className="label">{l}</div><div className="value">{v}</div></div></div>
        ))}
      </div>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="admin-card h-100">
            <h2 style={{ fontSize: '1.6rem' }}>Productos más vendidos</h2>
            <table className="table-miga">
              <thead><tr><th>#</th><th>Producto</th><th className="num">Unidades</th><th className="num">Ingresos</th></tr></thead>
              <tbody>
                {r.topProductos.map((p, i) => (
                  <tr key={p.id}><td>{i + 1}</td><td>{p.nombre}</td><td className="num">{p.unidades}</td><td className="num">{formatPrecio(p.ingresos)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="admin-card h-100">
            <h2 style={{ fontSize: '1.6rem' }} className="mb-3">Unidades por categoría</h2>
            {cats.map(([c, v]) => (
              <div className="hbar" key={c}>
                <span>{c}</span>
                <span className="track"><span style={{ width: `${(v / maxCat) * 100}%` }} /></span>
                <span className="text-end">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="col-12">
          <div className="admin-card">
            <h2 style={{ fontSize: '1.6rem' }}>Ventas por día (últimos 7 días)</h2>
            <BarrasDias datos={r.ventasPorDia} />
          </div>
        </div>
      </div>
    </>
  );
}
