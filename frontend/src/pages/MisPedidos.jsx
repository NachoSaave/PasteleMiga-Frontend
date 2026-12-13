import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { boletasApi } from '../api/services';
import { mensajeError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Breadcrumb from '../components/Breadcrumb';
import { ErrorMessage, Loader, StatusBadge } from '../components/Feedback';
import { ESTADOS, formatFecha, formatFechaHora, formatPrecio } from '../utils/format';

export const PASOS_SEGUIMIENTO = ['PAGADA', 'EN_PREPARACION', 'ENTREGADA'];

export function SeguimientoBarra({ estado, motivoRechazo }) {
  if (estado === 'RECHAZADA') {
    return (
      <div className="banner-err mt-3 mb-0">
        Pedido rechazado{motivoRechazo ? `: ${motivoRechazo}` : '.'}
      </div>
    );
  }
  const idx = PASOS_SEGUIMIENTO.indexOf(estado);
  return (
    <ol className="order-track mt-3" aria-label="Seguimiento del pedido">
      {PASOS_SEGUIMIENTO.map((paso, i) => {
        const hecho = idx >= 0 && i <= idx;
        const actual = i === idx;
        return (
          <li key={paso} className={`${hecho ? 'done' : ''} ${actual ? 'current' : ''}`} aria-current={actual ? 'step' : undefined}>
            <span className="dot" aria-hidden>{hecho ? '✓' : i + 1}</span>
            <span className="step-label">{ESTADOS[paso]}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function MisPedidos() {
  const { usuario } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setLoading(true);
    try {
      const res = await boletasApi.mias(usuario?.id);
      setData(res);
      setError('');
    } catch (e) {
      if (!silencioso) setError(mensajeError(e));
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, [usuario?.id]);

  useEffect(() => {
    cargar(false);
    const timer = setInterval(() => cargar(true), 15000);
    return () => clearInterval(timer);
  }, [cargar]);

  return (
    <section className="container-xl page-head pb-5 mb-4">
      <Breadcrumb items={[{ label: 'Mis pedidos' }]} />
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
        <h1 className="h-page mb-0">Mis pedidos y seguimiento.</h1>
        <button type="button" className="btn-ghost" onClick={() => cargar(false)} disabled={loading}>
          Actualizar estado
        </button>
      </div>
      {loading && <Loader />}
      <ErrorMessage mensaje={error} />
      {data && data.length === 0 && (
        <div className="empty-state">
          <div className="big">Todavía no has pedido nada.</div>
          <Link to="/catalogo" className="btn-miga mt-3">Ir al catálogo</Link>
        </div>
      )}
      {data && data.length > 0 && (
        <div className="d-flex flex-column gap-3">
          {data.map((b) => (
            <article key={b.id} className="form-card" data-testid="pedido-card">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                <div>
                  <span className="eyebrow">Pedido #{String(b.id).padStart(5, '0')}</span>
                  <div className="small-note mt-1">Emitido el {formatFechaHora(b.fecha)}</div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <StatusBadge valor={b.estado} texto={ESTADOS[b.estado]} />
                  <strong>{formatPrecio(b.total)}</strong>
                </div>
              </div>

              <SeguimientoBarra estado={b.estado} motivoRechazo={b.motivoRechazo} />

              <div className="divider my-3" />
              <div className="row g-3" style={{ fontSize: '.86rem' }}>
                <div className="col-md-7">
                  <div className="small-note mb-1">Productos</div>
                  <ul className="list-unstyled mb-0">
                    {b.detalles.map((d) => (
                      <li key={d.id}>
                        {d.cantidad}× {d.producto.nombre}
                        {d.porciones && <span className="small-note"> ({d.porciones} porciones · {d.acabado}{d.mensaje ? ` · “${d.mensaje}”` : ''})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="col-md-5">
                  <div className="small-note mb-1">Entrega</div>
                  <div>
                    {b.tipoEntrega === 'DOMICILIO' ? `Domicilio: ${b.direccion}, ${b.comuna}` : 'Recogida en obrador'}
                  </div>
                  <div className="small-note">{formatFecha(b.fechaEntrega)}{b.franjaEntrega ? ` · ${b.franjaEntrega}` : ''}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
