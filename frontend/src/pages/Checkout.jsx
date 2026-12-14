import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { boletasApi, irAWebpay, onepayApi } from '../api/services';
import { mensajeError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useForm } from '../hooks/useForm';
import Breadcrumb from '../components/Breadcrumb';
import FormField from '../components/FormField';
import { ErrorMessage } from '../components/Feedback';
import { REGIONES, comunasDe } from '../data/regiones';
import { BANCOS, nombreBanco } from '../data/bancos';
import { formatPrecio } from '../utils/format';
import { FRANJAS } from '../utils/pricing';
import { fechaMinimaEntrega, validarCorreo, validarFechaEntrega, validarFormulario, validarTarjeta, validarTexto } from '../utils/validators';

export default function Checkout() {
  const { usuario } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [comprado, setComprado] = useState(false);
  const [errorApi, setErrorApi] = useState('');
  const [metodoPago, setMetodoPago] = useState('TARJETA');
  const [banco, setBanco] = useState('');
  const conTarjeta = metodoPago === 'TARJETA';
  const domicilio = cart.entrega.tipo === 'DOMICILIO';

  // Si hay sesión, los datos se completan solos (requisito de la pauta).
  const inicial = useMemo(() => {
    const regionValida = REGIONES.some((r) => r.nombre === usuario?.region) ? usuario.region : '';
    const comunaValida = comunasDe(regionValida).includes(usuario?.comuna) ? usuario.comuna : '';
    return {
      nombre: usuario?.nombre || '',
      apellidos: usuario?.apellidos || '',
      correo: usuario?.correo || '',
      telefono: '',
      region: regionValida,
      comuna: comunaValida,
      direccion: usuario?.direccion || '',
      departamento: '',
      fecha: cart.entrega.fecha || '',
      franja: cart.entrega.franja || FRANJAS[0],
      notas: cart.entrega.notas || '',
      tarjeta: '',
      titular: '',
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reglas = useMemo(
    () => ({
      nombre: (v) => validarTexto(v, { requerido: true, max: 50, etiqueta: 'El nombre' }),
      apellidos: (v) => validarTexto(v, { requerido: true, max: 100, etiqueta: 'Los apellidos' }),
      correo: (v) => validarCorreo(v),
      telefono: (v) => (v && !/^\+?[\d\s-]{8,18}$/.test(v.trim()) ? 'Teléfono no válido' : ''),
      region: (v) => (domicilio && !v ? 'Elige una región' : ''),
      comuna: (v) => (domicilio && !v ? 'Elige una comuna' : ''),
      direccion: (v) => (domicilio ? validarTexto(v, { requerido: true, max: 300, etiqueta: 'La dirección' }) : ''),
      departamento: (v) => validarTexto(v, { max: 50 }),
      fecha: (v) => validarFechaEntrega(v, cart.tienePersonalizada),
      notas: (v) => validarTexto(v, { max: 300 }),
      tarjeta: (v) => (conTarjeta ? validarTarjeta(v) : ''),
      titular: (v) => (conTarjeta ? validarTexto(v, { requerido: true, max: 100, etiqueta: 'El titular' }) : ''),
    }),
    [domicilio, cart.tienePersonalizada, conTarjeta],
  );

  const form = useForm(inicial, reglas);
  const { valores: v, onChange, onBlur, errorDe, estadoDe } = form;

  if (cart.items.length === 0 && !comprado) return <Navigate to="/carrito" replace />;

  const pagar = async (e) => {
    e.preventDefault();
    setErrorApi('');
    const camposOk = form.validarTodo();
    if (!conTarjeta && !banco) {
      setErrorApi('Elige el banco de la tarjeta con la que pagarás en Onepay.');
      return;
    }
    if (!camposOk) {
      const errs = validarFormulario(v, reglas);
      setErrorApi(Object.values(errs)[0] || 'Revisa los campos marcados en rojo.');
      return;
    }
    if (conTarjeta && v.tarjeta.replace(/[\s-]/g, '').endsWith('0000')) {
      navigate('/compra/fallida', { replace: true, state: { motivo: 'Tarjeta rechazada por el emisor.' } });
      return;
    }
    setEnviando(true);
    const pedido = {
      usuarioId: usuario?.id ?? null,
      nombreCliente: v.nombre.trim(),
      apellidosCliente: v.apellidos.trim(),
      correoCliente: v.correo.trim(),
      tipoEntrega: domicilio ? 'DESPACHO' : 'RETIRO_EN_TIENDA',
      fechaEntrega: v.fecha,
      calle: domicilio ? v.direccion.trim() : null,
      departamento: domicilio ? v.departamento.trim() || null : null,
      region: domicilio ? v.region : null,
      comuna: domicilio ? v.comuna : null,
      indicaciones: v.notas.trim() || null,
      items: cart.items.map((i) => ({
        productoId: i.productoId,
        cantidad: i.cantidad,
        mensajePersonalizado: i.detalle?.mensaje?.trim() || null,
      })),
    };
    if (!conTarjeta) {
      // Onepay: el backend reserva el pedido y nos devuelve adónde mandar al cliente.
      // El carrito se vacía recién cuando Transbank confirma el pago (/compra/onepay).
      try {
        const tx = await onepayApi.iniciar({ pedido, banco });
        irAWebpay(tx);
      } catch (err) {
        setErrorApi(mensajeError(err));
        setEnviando(false);
      }
      return;
    }
    try {
      const res = await boletasApi.checkout(pedido);
      setComprado(true);
      cart.vaciar();
      navigate('/compra/exitosa', { replace: true, state: { boleta: res.data } });
    } catch (err) {
      setErrorApi(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  const campo = (name) => ({ name, value: v[name], onChange, onBlur, error: errorDe(name), estado: estadoDe(name) });

  return (
    <section className="container-xl page-head pb-5 mb-4">
      <Breadcrumb items={[{ label: 'Carrito', to: '/carrito' }, { label: 'Checkout' }]} />
      <h1 className="h-page">Ya casi es tuyo.</h1>
      <p className="muted mb-4">
        {usuario ? 'Rellenamos tus datos con tu cuenta. Revisa que todo esté bien.' : (
          <>
            ¿Tienes cuenta? <Link to="/login" state={{ desde: '/checkout' }} style={{ textDecoration: 'underline' }}>Inicia sesión</Link> y completamos tus datos.
          </>
        )}
      </p>

      <form className="row g-5" onSubmit={pagar} noValidate>
        <div className="col-lg-7">
          <div className="form-card">
            <div className="form-step">
              <h2><span className="n italic-serif">01</span> Tus datos</h2>
              <div className="row g-3">
                <div className="col-md-6"><FormField label="Nombre" autoComplete="given-name" {...campo('nombre')} /></div>
                <div className="col-md-6"><FormField label="Apellidos" autoComplete="family-name" {...campo('apellidos')} /></div>
                <div className="col-md-6"><FormField label="Correo" type="email" autoComplete="email" {...campo('correo')} hint="@duoc.cl, @profesor.duoc.cl o @gmail.com" /></div>
                <div className="col-md-6"><FormField label="Teléfono (opcional)" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" {...campo('telefono')} /></div>
              </div>
            </div>

            <div className="form-step">
              <h2><span className="n italic-serif">02</span> {domicilio ? 'Dirección de entrega' : 'Recogida en obrador'}</h2>
              {domicilio ? (
                <div className="row g-3">
                  <div className="col-md-6">
                    <FormField label="Región" as="select" {...campo('region')} onChange={(e) => { onChange(e); form.setCampo('comuna', ''); }}>
                      <option value="">Selecciona…</option>
                      {REGIONES.map((r) => <option key={r.nombre}>{r.nombre}</option>)}
                    </FormField>
                  </div>
                  <div className="col-md-6">
                    <FormField label="Comuna" as="select" {...campo('comuna')} disabled={!v.region}>
                      <option value="">Selecciona…</option>
                      {comunasDe(v.region).map((c) => <option key={c}>{c}</option>)}
                    </FormField>
                  </div>
                  <div className="col-md-8"><FormField label="Dirección" autoComplete="street-address" placeholder="Calle, número" {...campo('direccion')} /></div>
                  <div className="col-md-4"><FormField label="Depto / Casa (opcional)" placeholder="Depto. 302" {...campo('departamento')} /></div>
                </div>
              ) : (
                <p className="muted mb-0" style={{ fontSize: '.86rem' }}>Te esperamos en Av. Providencia 1234. Trae tu número de pedido.</p>
              )}
              <div className="row g-3 mt-1">
                <div className="col-md-6">
                  <FormField label="Fecha de entrega" type="date" min={fechaMinimaEntrega(cart.tienePersonalizada)} {...campo('fecha')}
                    hint={cart.tienePersonalizada ? 'Las tartas personalizadas necesitan 72 h' : undefined} />
                </div>
                <div className="col-md-6">
                  <FormField label="Franja" as="select" {...campo('franja')}>
                    {FRANJAS.map((f) => <option key={f}>{f}</option>)}
                  </FormField>
                </div>
                <div className="col-12"><FormField label="Notas para el repartidor (opcional)" as="textarea" rows={2} {...campo('notas')} /></div>
              </div>
            </div>

            <div className="form-step">
              <h2><span className="n italic-serif">03</span> Pago</h2>
              <div className="row g-3 mb-3" role="radiogroup" aria-label="Medio de pago">
                {[
                  { valor: 'TARJETA', titulo: 'Tarjeta de crédito o débito' },
                  { valor: 'ONEPAY', titulo: 'Onepay' },
                ].map((m) => (
                  <div className="col-sm-6" key={m.valor}>
                    <button type="button" role="radio" aria-checked={metodoPago === m.valor} data-testid={`pago-${m.valor.toLowerCase()}`}
                      className={`choice-card ${metodoPago === m.valor ? 'selected' : ''}`}
                      onClick={() => { setMetodoPago(m.valor); setErrorApi(''); }}>
                      <span className="label"><span className="radio-dot" aria-hidden /> {m.titulo}</span>
                    </button>
                  </div>
                ))}
              </div>
              {conTarjeta ? (
              <div className="row g-3">
                <div className="col-md-7"><FormField label="Número de tarjeta" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" {...campo('tarjeta')} hint="Simulación: las tarjetas que terminan en 0000 son rechazadas." /></div>
                <div className="col-md-5"><FormField label="Titular" autoComplete="cc-name" {...campo('titular')} /></div>
              </div>
              ) : (
                <>
                  <p className="mb-2" style={{ fontSize: '.86rem' }}>¿Con qué banco pagarás?</p>
                  <div className="pill-row mb-3" role="radiogroup" aria-label="Banco">
                    {BANCOS.map((b) => (
                      <button key={b.codigo} type="button" role="radio" aria-checked={banco === b.codigo}
                        data-testid={`banco-${b.codigo}`}
                        className={`pill ${banco === b.codigo ? 'active' : ''}`}
                        onClick={() => { setBanco(b.codigo); setErrorApi(''); }}>
                        {b.nombre}
                      </button>
                    ))}
                  </div>
                  <p className="muted mb-0" style={{ fontSize: '.86rem' }}>
                    Onepay acepta tarjetas de débito, crédito y prepago de cualquier banco
                    {banco ? <> (pagarás con tu tarjeta <strong>{nombreBanco(banco)}</strong>)</> : ''}.
                    Te llevaremos al sitio seguro de Transbank: elige <strong>Onepay</strong>, escanea el código QR con la app
                    (o ingresa el código de compra), escoge esa tarjeta y confirma con tu PIN. Al terminar vuelves aquí automáticamente.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <aside className="col-lg-5">
          <div className="summary-card">
            <h2>Tu pedido.</h2>
            <div className="divider" />
            {cart.items.map((i) => (
              <div className="sum-row" key={i.key}>
                <span>{i.nombre} × {i.cantidad}{i.descripcion && <span className="d-block small-note">{i.descripcion}</span>}</span>
                <span>{formatPrecio(i.precioUnitario * i.cantidad)}</span>
              </div>
            ))}
            <div className="divider" />
            <div className="sum-row"><span>Subtotal</span><span>{formatPrecio(cart.resumen.subtotal)}</span></div>
            {cart.resumen.descuento > 0 && <div className="sum-row"><span>Descuento</span><span>−{formatPrecio(cart.resumen.descuento)}</span></div>}
            <div className="sum-row"><span>Envío</span><span>{cart.resumen.envio === 0 ? 'Gratis' : formatPrecio(cart.resumen.envio)}</span></div>
            <div className="sum-total"><span className="label">Total</span><span className="value">{formatPrecio(cart.resumen.total)}</span></div>
            <div className="mt-3"><ErrorMessage mensaje={errorApi} /></div>
            <button type="submit" className="btn-miga block mt-3" disabled={enviando}>
              {enviando
                ? (conTarjeta ? 'Procesando pago…' : 'Conectando con Onepay…')
                : conTarjeta ? `Pagar ${formatPrecio(cart.resumen.total)}` : `Pagar con Onepay${banco ? ` · ${nombreBanco(banco)}` : ''}`}
            </button>
            <p className="small-note text-center mt-3 mb-0">Pago seguro · Tus datos están protegidos</p>
          </div>
        </aside>
      </form>
    </section>
  );
}
