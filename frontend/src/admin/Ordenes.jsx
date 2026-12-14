import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { boletasApi } from '../api/services';
import { mensajeError } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FilterPills from '../components/FilterPills';
import { ErrorMessage, Loader, StatusBadge } from '../components/Feedback';
import { ESTADOS, formatFecha, formatFechaHora, formatPrecio, METODOS_PAGO } from '../utils/format';
import { detallePago } from '../data/bancos';

export function Ordenes() {
  const { data, loading, error } = useAsync(() => boletasApi.listar(), []);
  const [estado, setEstado] = useState('todos');
  const [q, setQ] = useState('');

  const lista = (data || []).filter(
    (b) =>
      (estado === 'todos' || b.estado === estado) &&
      (!q || b.nombreCliente.toLowerCase().includes(q.toLowerCase()) || String(b.id).includes(q)),
  );

  return (
    <>
      <div className="admin-top">
        <h1>Órdenes y boletas</h1>
      </div>
      <div className="d-flex flex-wrap justify-content-between gap-3 mb-3">
        <FilterPills
          opciones={[{ valor: 'todos', label: 'Todas' }, ...Object.entries(ESTADOS).map(([valor, label]) => ({ valor, label }))]}
          activo={estado}
          onChange={setEstado}
        />
        <input className="search-input" placeholder="Buscar por cliente o nº" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading && <Loader />}
      <ErrorMessage mensaje={error} />
      <div className="admin-card p-0 overflow-auto">
        <table className="table-miga">
          <thead>
            <tr><th>Nº</th><th>Fecha</th><th>Cliente</th><th>Entrega</th><th>Estado</th><th className="num">Total</th><th /></tr>
          </thead>
          <tbody>
            {lista.map((b) => (
              <tr key={b.id}>
                <td>#{String(b.id).padStart(5, '0')}</td>
                <td>{formatFechaHora(b.fecha)}</td>
                <td>{b.nombreCliente}<div className="small-note">{b.correo}</div></td>
                <td>{b.tipoEntrega === 'DOMICILIO' ? 'Domicilio' : 'Recogida'}<div className="small-note">{formatFecha(b.fechaEntrega)}</div></td>
                <td><StatusBadge valor={b.estado} texto={ESTADOS[b.estado]} /></td>
                <td className="num">{formatPrecio(b.total)}</td>
                <td className="num"><Link to={`/admin/ordenes/${b.id}`} className="btn-ghost py-1">Ver boleta</Link></td>
              </tr>
            ))}
            {!loading && lista.length === 0 && (
              <tr><td colSpan={7} className="text-center muted py-4">No hay órdenes con ese filtro.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function OrdenDetalle() {
  const { id } = useParams();
  const { esAdmin } = useAuth();
  const toast = useToast();
  const { data: b, loading, error, recargar } = useAsync(() => boletasApi.obtener(id), [id]);
  const [err, setErr] = useState('');

  if (loading) return <Loader />;
  if (error) return <ErrorMessage mensaje={error} />;

  const cambiar = async (estado) => {
    setErr('');
    try {
      await boletasApi.cambiarEstado(b.id, estado);
      toast(`Orden marcada como ${ESTADOS[estado].toLowerCase()}`);
      recargar();
    } catch (e) {
      setErr(mensajeError(e));
    }
  };

  return (
    <>
      <div className="admin-top">
        <div>
          <Link to="/admin/ordenes" className="small-note">← Órdenes</Link>
          <h1>Boleta #{String(b.id).padStart(5, '0')}</h1>
        </div>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <StatusBadge valor={b.estado} texto={ESTADOS[b.estado]} />
          {esAdmin && b.estado === 'PENDIENTE_PAGO' && (
            <button type="button" className="btn-ghost" onClick={() => cambiar('RECHAZADA')}>Anular (pago no completado)</button>
          )}
          {esAdmin && b.estado !== 'RECHAZADA' && b.estado !== 'PENDIENTE_PAGO' && (
            <select className="search-input" style={{ width: 'auto' }} value={b.estado} onChange={(e) => cambiar(e.target.value)} aria-label="Cambiar estado">
              {['PAGADA', 'EN_PREPARACION', 'ENTREGADA'].map((s) => <option key={s} value={s}>{ESTADOS[s]}</option>)}
            </select>
          )}
          <button type="button" className="btn-ghost" onClick={() => window.print()}>Imprimir</button>
        </div>
      </div>
      <ErrorMessage mensaje={err} />
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="admin-card overflow-auto">
            <table className="table-miga">
              <thead><tr><th>Producto</th><th className="num">Cant.</th><th className="num">Unitario</th><th className="num">Subtotal</th></tr></thead>
              <tbody>
                {b.detalles.map((d) => (
                  <tr key={d.id}>
                    <td>
                      {d.producto.nombre} <span className="small-note">({d.producto.codigo})</span>
                      {d.porciones && <div className="small-note">{d.porciones} porciones · {d.acabado}{d.mensaje ? ` · “${d.mensaje}”` : ''}</div>}
                    </td>
                    <td className="num">{d.cantidad}</td>
                    <td className="num">{formatPrecio(d.precioUnitario)}</td>
                    <td className="num">{formatPrecio(d.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="ms-auto mt-3" style={{ maxWidth: 300 }}>
              <div className="sum-row"><span>Subtotal</span><span>{formatPrecio(b.subtotal)}</span></div>
              <div className="sum-row"><span>Descuento</span><span>−{formatPrecio(b.descuento)}</span></div>
              <div className="sum-row"><span>Envío</span><span>{formatPrecio(b.envio)}</span></div>
              <div className="sum-total"><span className="label">Total</span><span className="value">{formatPrecio(b.total)}</span></div>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="admin-card" style={{ fontSize: '.86rem' }}>
            <span className="eyebrow">Cliente</span>
            <p className="mt-2">{b.nombreCliente}<br />{b.correo}{b.telefono && <><br />{b.telefono}</>}</p>
            <p className="small-note">{b.usuario ? `Cliente registrado (RUN ${b.usuario.run})` : 'Compra como invitado'}</p>
            <span className="eyebrow">Entrega</span>
            <p className="mt-2">
              {b.tipoEntrega === 'DOMICILIO' ? <>{b.direccion}<br />{b.comuna}, {b.region}</> : 'Recogida en obrador'}
              <br />{formatFecha(b.fechaEntrega)}{b.franjaEntrega ? ` · ${b.franjaEntrega}` : ''}
            </p>
            {b.metodoPago && <><span className="eyebrow">Pago</span><p className="mt-2">{detallePago(b, METODOS_PAGO)}</p></>}
            {b.notas && <><span className="eyebrow">Notas</span><p className="mt-2">{b.notas}</p></>}
            {b.motivoRechazo && <p className="banner-err">{b.motivoRechazo}</p>}
            <p className="small-note mb-0">Emitida el {formatFechaHora(b.fecha)}</p>
          </div>
        </div>
      </div>
    </>
  );
}
