import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { productosApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import FormField from '../components/FormField';
import { ErrorMessage, Loader } from '../components/Feedback';
import { ACABADOS, FRANJAS, PORCIONES, PRECIO_MENSAJE, precioBase, precioTarta } from '../utils/pricing';
import { formatFecha, formatPrecio } from '../utils/format';
import { fechaMinimaEntrega, validarFechaEntrega } from '../utils/validators';

const MAX_MENSAJE = 30;

export default function CreaTuPedido() {
  const [params] = useSearchParams();
  const { data, loading, error } = useAsync(() => productosApi.listar(), []);
  const tartas = useMemo(() => (data || []).filter((p) => p.personalizable && p.stock > 0), [data]);
  const { agregar, setEntrega, entrega } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [sabor, setSabor] = useState(null);
  const [porciones, setPorciones] = useState(8);
  const [acabado, setAcabado] = useState(ACABADOS[0]);
  const [mensaje, setMensaje] = useState('');
  const [fecha, setFecha] = useState(entrega.fecha || '');
  const [franja, setFranja] = useState(entrega.franja || FRANJAS[0]);
  const [notas, setNotas] = useState('');
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    if (!tartas.length || sabor) return;
    const pedido = Number(params.get('producto'));
    setSabor(tartas.find((t) => t.id === pedido) || tartas[0]);
  }, [tartas, sabor, params]);

  if (loading) return <Loader />;
  if (error)
    return (
      <div className="container-xl py-5">
        <ErrorMessage mensaje={error} />
      </div>
    );

  const errFecha = validarFechaEntrega(fecha, true);
  const errMensaje = mensaje.length > MAX_MENSAJE ? `Máximo ${MAX_MENSAJE} caracteres` : '';
  const errNotas = notas.length > 300 ? 'Máximo 300 caracteres' : '';
  const total = sabor ? precioTarta(sabor, porciones, mensaje) : 0;

  const enviar = (e) => {
    e.preventDefault();
    setIntentado(true);
    if (!sabor || errFecha || errMensaje || errNotas) return;
    const desc = [`${porciones} porciones`, `Acabado ${acabado.toLowerCase()}`, mensaje.trim() && `Mensaje: “${mensaje.trim()}”`]
      .filter(Boolean)
      .join(' · ');
    agregar(sabor, {
      detalle: { porciones, acabado, mensaje: mensaje.trim() },
      precioUnitario: total,
      descripcion: desc,
    });
    setEntrega({ fecha, franja, ...(notas.trim() ? { notas: notas.trim() } : {}) });
    toast('Tu tarta ya está en el carrito');
    navigate('/carrito');
  };

  return (
    <>
      <section className="container-xl page-head">
        <Breadcrumb items={[{ label: 'Crea tu pedido' }]} />
        <h1 className="h-page">Crea tu pedido, a tu manera.</h1>
        <p className="muted">Personaliza tu tarta y convierte una ocasión especial en un recuerdo delicioso.</p>
      </section>

      <section className="container-xl pb-5 mb-4">
        <form className="row g-4" onSubmit={enviar} noValidate>
          <div className="col-lg-8">
            <div className="form-card">
              <div className="form-step">
                <h2>
                  <span className="n italic-serif">01</span> Elige tu sabor favorito
                </h2>
                <div className="row g-3">
                  {tartas.map((t) => (
                    <div className="col-sm-6" key={t.id}>
                      <button
                        type="button"
                        className={`choice-card ${sabor?.id === t.id ? 'selected' : ''}`}
                        onClick={() => setSabor(t)}
                        aria-pressed={sabor?.id === t.id}
                      >
                        <img src={t.imagen} alt="" />
                        <span className="label">
                          <span className="radio-dot" /> {t.nombre.replace('Tarta de ', '').replace(/^./, (c) => c.toUpperCase())}
                          <span className="ms-auto small-note">desde {formatPrecio(precioBase(t))}</span>
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-step">
                <h2>
                  <span className="n italic-serif">02</span> Para compartir
                </h2>
                <div className="row g-3">
                  {PORCIONES.map((op) => (
                    <div className="col-4" key={op.valor}>
                      <button
                        type="button"
                        className={`size-btn ${porciones === op.valor ? 'selected' : ''}`}
                        onClick={() => setPorciones(op.valor)}
                        aria-pressed={porciones === op.valor}
                      >
                        {op.valor} porciones · {formatPrecio((sabor ? precioBase(sabor) : 0) + op.recargo).replace(',00', '')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-step">
                <h2>
                  <span className="n italic-serif">03</span> Ese detalle tan tuyo
                </h2>
                <div className="row g-3">
                  <div className="col-md-6">
                    <FormField label="Acabado" name="acabado" as="select" value={acabado} onChange={(e) => setAcabado(e.target.value)}>
                      {ACABADOS.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </FormField>
                  </div>
                  <div className="col-md-6">
                    <FormField
                      label={`Mensaje en la tarta · +${formatPrecio(PRECIO_MENSAJE)}`}
                      name="mensaje"
                      value={mensaje}
                      maxLength={MAX_MENSAJE + 5}
                      placeholder="Feliz cumple, Lucía"
                      onChange={(e) => setMensaje(e.target.value)}
                      error={errMensaje}
                      estado={errMensaje ? 'invalid' : ''}
                      hint={`${mensaje.length} / ${MAX_MENSAJE} caracteres · El mensaje se elabora a mano. Opcional.`}
                    />
                  </div>
                </div>
              </div>

              <div className="form-step">
                <h2>
                  <span className="n italic-serif">04</span> Ponle fecha
                </h2>
                <div className="row g-3">
                  <div className="col-md-6">
                    <FormField
                      label="¿Para cuándo la necesitas?"
                      name="fecha"
                      type="date"
                      min={fechaMinimaEntrega(true)}
                      value={fecha}
                      onChange={(e) => setFecha(e.target.value)}
                      error={intentado || fecha ? errFecha : ''}
                      estado={intentado || fecha ? (errFecha ? 'invalid' : 'valid') : ''}
                    />
                  </div>
                  <div className="col-md-6">
                    <FormField label="Franja de entrega" name="franja" as="select" value={franja} onChange={(e) => setFranja(e.target.value)}>
                      {FRANJAS.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </FormField>
                  </div>
                </div>
                <p className="small-note">Necesitamos al menos 72 h para preparar tu tarta con todo el mimo.</p>
                <FormField
                  label="¿Algo más que debamos saber? (opcional)"
                  name="notas"
                  value={notas}
                  placeholder="Sin notas adicionales"
                  onChange={(e) => setNotas(e.target.value)}
                  error={errNotas}
                />
              </div>
            </div>
          </div>

          <aside className="col-lg-4">
            <div className="summary-card">
              {sabor && (
                <div className="img-top">
                  <img src={sabor.imagen} alt={sabor.nombre} />
                </div>
              )}
              <span className="eyebrow">Tu creación</span>
              <h2 className="mt-1">Una tarta muy tuya.</h2>
              <div style={{ fontSize: '.84rem' }} className="mb-3">
                <div>
                  {sabor?.nombre.replace('Tarta de ', '') ?? '—'} · {porciones} porciones
                </div>
                <div>Acabado {acabado.toLowerCase()}</div>
                {mensaje.trim() && <div>“{mensaje.trim()}”</div>}
                <div className="mt-2">{fecha ? `${formatFecha(fecha, { day: 'numeric', month: 'long' })} · ${franja.replace('De ', '').replace(' a ', '–')}` : 'Sin fecha aún'}</div>
              </div>
              <div className="divider" />
              <div className="sum-row">
                <span>{sabor?.nombre}</span>
                <span>{formatPrecio(sabor ? precioTarta(sabor, porciones, '') : 0)}</span>
              </div>
              {mensaje.trim() && (
                <div className="sum-row">
                  <span>Mensaje personalizado</span>
                  <span>{formatPrecio(PRECIO_MENSAJE)}</span>
                </div>
              )}
              <div className="sum-total">
                <span className="label">Total de tu tarta</span>
                <span className="value" data-testid="total-tarta">
                  {formatPrecio(total)}
                </span>
              </div>
              <button type="submit" className="btn-miga block mt-3" disabled={!sabor}>
                Añadir al carrito · {formatPrecio(total)}
              </button>
              <p className="small-note mt-2 mb-0">Envío calculado en el carrito. IVA incluido.</p>
            </div>
            <div className="info-sage mt-4">
              <h3>Hecha a mano, con cuidado.</h3>
              Contiene leche, huevo y gluten.
              <br />
              ¿Tienes una alergia? Consúltanos antes de hacer tu pedido.
            </div>
          </aside>
        </form>
      </section>
    </>
  );
}
