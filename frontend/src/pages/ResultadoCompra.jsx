import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatFecha, formatPrecio } from '../utils/format';

function TablaBoleta({ boleta }) {
  return (
    <div className="form-card text-start mt-4">
      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <span className="eyebrow">Pedido nº {String(boleta.id).padStart(5, '0')}</span>
          <div style={{ fontSize: '.84rem' }}>{boleta.nombreCliente} · {boleta.correo}</div>
        </div>
        <div className="text-end" style={{ fontSize: '.84rem' }}>
          {boleta.tipoEntrega === 'DOMICILIO' ? `${boleta.direccion}, ${boleta.comuna}` : 'Recogida en obrador'}
          <div className="small-note">{formatFecha(boleta.fechaEntrega)}{boleta.franjaEntrega ? ` · ${boleta.franjaEntrega}` : ''}</div>
        </div>
      </div>
      <table className="table-miga">
        <thead>
          <tr><th>Producto</th><th className="num">Cant.</th><th className="num">Precio</th><th className="num">Subtotal</th></tr>
        </thead>
        <tbody>
          {boleta.detalles.map((d) => (
            <tr key={d.id}>
              <td>
                {d.producto.nombre}
                {d.porciones && <div className="small-note">{d.porciones} porciones · {d.acabado}{d.mensaje ? ` · “${d.mensaje}”` : ''}</div>}
              </td>
              <td className="num">{d.cantidad}</td>
              <td className="num">{formatPrecio(d.precioUnitario)}</td>
              <td className="num">{formatPrecio(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ms-auto mt-3" style={{ maxWidth: 280 }}>
        <div className="sum-row"><span>Subtotal</span><span>{formatPrecio(boleta.subtotal)}</span></div>
        {Number(boleta.descuento) > 0 && <div className="sum-row"><span>Descuento</span><span>−{formatPrecio(boleta.descuento)}</span></div>}
        <div className="sum-row"><span>Envío</span><span>{Number(boleta.envio) === 0 ? 'Gratis' : formatPrecio(boleta.envio)}</span></div>
        <div className="sum-total"><span className="label">Total</span><span className="value">{formatPrecio(boleta.total)}</span></div>
      </div>
    </div>
  );
}

export function CompraExitosa() {
  const { state } = useLocation();
  const { usuario } = useAuth();
  if (!state?.boleta) return <Navigate to="/" replace />;
  return (
    <section className="container-xl page-head pb-5 mb-4 text-center" style={{ maxWidth: 820 }}>
      <span className="result-icon ok" aria-hidden>✓</span>
      <h1 className="h-page mt-3">¡Gracias! Ya estamos en ello.</h1>
      <p className="muted">Tu pago se realizó con éxito. Te enviamos el resumen a {state.boleta.correo}.</p>
      <TablaBoleta boleta={state.boleta} />
      <div className="d-flex gap-3 justify-content-center mt-4 flex-wrap">
        <button type="button" className="btn-ghost" onClick={() => window.print()}>Imprimir boleta</button>
        {usuario && <Link to="/mis-pedidos" className="btn-ghost">Seguir mi pedido</Link>}
        <Link to="/catalogo" className="btn-miga">Seguir explorando <span className="arrow">↗</span></Link>
      </div>
    </section>
  );
}

export function CompraFallida() {
  const { state } = useLocation();
  return (
    <section className="container-xl page-head pb-5 mb-4 text-center" style={{ maxWidth: 820 }}>
      <span className="result-icon ko" aria-hidden>!</span>
      <h1 className="h-page mt-3">No se pudo realizar el pago.</h1>
      <p className="muted">{state?.motivo || 'Algo falló al procesar tu pago.'} Tu carrito sigue guardado: no has perdido nada.</p>
      {state?.boleta && <TablaBoleta boleta={state.boleta} />}
      <div className="d-flex gap-3 justify-content-center mt-4 flex-wrap">
        <Link to="/carrito" className="btn-ghost">Volver al carrito</Link>
        <Link to="/checkout" className="btn-miga">Intentar de nuevo</Link>
      </div>
    </section>
  );
}
