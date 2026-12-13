import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb';
import { useCart } from '../context/CartContext';
import QtyStepper from '../components/QtyStepper';
import { formatFecha, formatPrecio } from '../utils/format';
import { CODIGOS, COSTO_ENVIO, ENVIO_GRATIS_DESDE } from '../utils/pricing';


export default function Carrito() {
  const { items, resumen, entrega, codigo, cambiarCantidad, quitar, setEntrega, setCodigo, vaciar } = useCart();
  const [codigoInput, setCodigoInput] = useState(codigo);
  const [msgCodigo, setMsgCodigo] = useState(codigo ? 'ok' : '');
  const navigate = useNavigate();

  const aplicarCodigo = () => {
    const c = codigoInput.trim().toUpperCase();
    if (!c) return;
    if (CODIGOS[c]) {
      setCodigo(c);
      setMsgCodigo('ok');
    } else {
      setCodigo('');
      setMsgCodigo('err');
    }
  };

  if (items.length === 0) {
    return (
      <section className="container-xl page-head pb-5">
        <Breadcrumb items={[{ label: 'Carrito' }]} />
        <div className="empty-state">
          <div className="big">Tu carrito está vacío… por ahora.</div>
          <p className="muted">Un poquito de felicidad está a un clic.</p>
          <Link to="/catalogo" className="btn-miga mt-2">
            Explorar el catálogo <span className="arrow">↗</span>
          </Link>
        </div>
      </section>
    );
  }
  

  const productosDistintos = new Set(items.map((i) => i.productoId)).size;

  return (
    <section className="container-xl page-head pb-5 mb-4">
      <Breadcrumb items={[{ label: 'Carrito' }]} />
      <h1 className="h-page">Tu carrito, lleno de cosas buenas.</h1>
      <p className="muted mb-4">
        {resumen.unidades} {resumen.unidades === 1 ? 'unidad' : 'unidades'} · Un poquito de felicidad está a punto de salir del horno.
      </p>

      <div className="row g-5">
        <div className="col-lg-7">
          {resumen.faltaParaEnvioGratis === 0 ? (
            <div className="banner-ok">¡Qué dulce! Tu pedido ya tiene envío gratis.</div>
          ) : (
            <div className="banner-ok">
              Te faltan <strong>{formatPrecio(resumen.faltaParaEnvioGratis)}</strong> para el envío gratis.
              <div className="progress-free">
                <span style={{ width: `${Math.min(100, (resumen.subtotal / ENVIO_GRATIS_DESDE) * 100)}%` }} />
              </div>
            </div>
          )}

          {items.map((i) => (
            <div className="cart-line" key={i.key} data-testid="cart-line">
              <Link to={`/producto/${i.productoId}`}>
                <img src={i.imagen || '/img/hero.jpg'} alt={i.nombre} />
              </Link>
              <div>
                <h3>{i.nombre}</h3>
                <div className="meta">{i.descripcion || i.resumen}</div>
                <div className="meta mt-2">{formatPrecio(i.precioUnitario)} / ud.</div>
              </div>
              <div className="d-flex flex-column align-items-end justify-content-between gap-3">
                <span className="line-price">{formatPrecio(i.precioUnitario * i.cantidad)}</span>
                <div className="d-flex align-items-center gap-4">
                  <QtyStepper value={i.cantidad} max={i.tope} onChange={(n) => cambiarCantidad(i.key, n)} />
                  <button type="button" className="btn-link-miga danger" onClick={() => quitar(i.key)}>
                    Eliminar
                  </button>
                </div>
                {i.cantidad >= i.tope && <span className="small-note">Máximo disponible</span>}
              </div>
            </div>
          ))}

          <h2 className="mt-5 mb-3" style={{ fontSize: '1.9rem' }}>
            ¿Cómo quieres recibirlo?
          </h2>
          <div className="row g-3">
            {[
              { tipo: 'DOMICILIO', label: 'Envío a domicilio', sub: resumen.subtotal >= ENVIO_GRATIS_DESDE ? 'Gratis en este pedido' : `${formatPrecio(COSTO_ENVIO)} · Gratis desde ${formatPrecio(ENVIO_GRATIS_DESDE)}` },
              { tipo: 'RECOGIDA', label: 'Recogida en obrador', sub: 'Sin coste' },
            ].map((op) => (
              <div className="col-sm-6" key={op.tipo}>
                <button
                  type="button"
                  className={`delivery-opt ${entrega.tipo === op.tipo ? 'selected' : ''}`}
                  onClick={() => setEntrega({ tipo: op.tipo })}
                  aria-pressed={entrega.tipo === op.tipo}
                >
                  <span className="d-flex align-items-center gap-2" style={{ fontSize: '.86rem' }}>
                    <span className="radio-dot" /> {op.label}
                  </span>
                  <div className="sub">{op.sub}</div>
                </button>
              </div>
            ))}
          </div>
          <p className="mt-3 mb-1" style={{ fontSize: '.86rem', fontWeight: 500 }}>
            {entrega.fecha ? `Entrega: ${formatFecha(entrega.fecha)} · ${entrega.franja}` : 'Elegirás la fecha de entrega en el siguiente paso.'}
          </p>
          <p className="small-note">
            {entrega.tipo === 'DOMICILIO' ? 'La dirección de entrega se solicita en el siguiente paso.' : 'Te esperamos en el obrador: Av. Providencia 1234.'}
          </p>
          <div className="d-flex justify-content-between mt-4">
            <Link to="/catalogo" style={{ fontSize: '.84rem' }}>
              ← Seguir explorando el catálogo
            </Link>
            <button type="button" className="btn-link-miga danger" onClick={vaciar}>
              Vaciar carrito
            </button>
          </div>
        </div>

        <aside className="col-lg-5">
          <div className="summary-card">
            <h2>El resumen más dulce.</h2>
            <p className="small-note">
              {productosDistintos} {productosDistintos === 1 ? 'producto' : 'productos'} · {resumen.unidades} unidades
            </p>
            <div className="divider" />
            {items.map((i) => (
              <div className="sum-row" key={i.key}>
                <span>
                  {i.detalle?.porciones ? `${i.nombre.replace(/^Tarta de .*/, 'Tarta personalizada')}` : i.nombre} × {i.cantidad}
                </span>
                <span>{formatPrecio(i.precioUnitario * i.cantidad)}</span>
              </div>
            ))}
            <div className="sum-row mt-3">
              <span>Subtotal</span>
              <span>{formatPrecio(resumen.subtotal)}</span>
            </div>
            {resumen.descuento > 0 && (
              <div className="sum-row" style={{ color: 'var(--miga-success)' }}>
                <span>Descuento ({codigo})</span>
                <span>−{formatPrecio(resumen.descuento)}</span>
              </div>
            )}
            <div className="sum-row">
              <span>{entrega.tipo === 'DOMICILIO' ? 'Envío a domicilio' : 'Recogida en obrador'}</span>
              <span>{resumen.envio === 0 ? 'Gratis' : formatPrecio(resumen.envio)}</span>
            </div>
            <div className="sum-total">
              <span className="label">Total</span>
              <span className="value" data-testid="cart-total">
                {formatPrecio(resumen.total)}
              </span>
            </div>
            <p className="small-note">IVA incluido</p>

            <div className="d-flex bg-white mt-3" style={{ border: '1px solid var(--miga-line)', borderRadius: 3 }}>
              <input
                className="flex-grow-1 border-0 bg-transparent px-3 py-2"
                style={{ fontSize: '.82rem', minWidth: 0 }}
                placeholder="Código de descuento"
                aria-label="Código de descuento"
                value={codigoInput}
                onChange={(e) => {
                  setCodigoInput(e.target.value);
                  setMsgCodigo('');
                }}
              />
              <button type="button" className="btn-link-miga px-3" style={{ color: 'var(--miga-ink)' }} onClick={aplicarCodigo}>
                Aplicar
              </button>
            </div>
            {msgCodigo === 'ok' && <p className="small-note mt-2 mb-0">Código {codigo} aplicado.</p>}
            {msgCodigo === 'err' && (
              <p className="mt-2 mb-0" style={{ fontSize: '.74rem', color: 'var(--miga-danger)' }}>
                Ese código no existe o ya caducó. Prueba con MIGA10.
              </p>
            )}

            <button type="button" className="btn-miga block mt-4" onClick={() => navigate('/checkout')}>
              Continuar con la compra →
            </button>
            <p className="small-note text-center mt-3 mb-1">Pago seguro · Tus datos están protegidos</p>
            <p className="small-note text-center mb-0">Hecho bajo pedido. Preparado con cariño.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
