// Espejo de PrecioCalculator.java para mostrar totales en vivo.
// El backend siempre recalcula: estos números son solo informativos.

export const ENVIO_GRATIS_DESDE = 45000;
export const COSTO_ENVIO = 4990;
export const PRECIO_MENSAJE = 6000;
export const PORCIONES = [
  { valor: 8, recargo: 0 },
  { valor: 12, recargo: 10000 },
  { valor: 16, recargo: 20000 },
];
export const ACABADOS = ['Clásico', 'Con fruta fresca', 'Naked (semidesnuda)', 'Flores comestibles'];
export const FRANJAS = ['De 10:00 a 14:00', 'De 14:00 a 18:00', 'De 18:00 a 21:00'];
export const CODIGOS = { MIGA10: 10, DULCE15: 15 };

const r2 = (n) => Math.round(n);

export const precioBase = (p) => (p.precioOferta != null && p.precioOferta < p.precio ? p.precioOferta : p.precio);

export function precioTarta(producto, porciones, mensaje) {
  const extra = PORCIONES.find((x) => x.valor === porciones)?.recargo ?? 0;
  return r2(precioBase(producto) + extra + (mensaje && mensaje.trim() ? PRECIO_MENSAJE : 0));
}

export function calcularEnvio(subtotal, tipo) {
  if (tipo === 'RECOGIDA' || subtotal >= ENVIO_GRATIS_DESDE) return 0;
  return COSTO_ENVIO;
}

export function calcularDescuento(subtotal, codigo) {
  const pct = CODIGOS[String(codigo || '').trim().toUpperCase()];
  return pct ? r2((subtotal * pct) / 100) : 0;
}

export function resumenCarrito(items, tipoEntrega, codigo) {
  const subtotal = r2(items.reduce((s, i) => s + i.precioUnitario * i.cantidad, 0));
  const descuento = calcularDescuento(subtotal, codigo);
  const envio = items.length ? calcularEnvio(subtotal, tipoEntrega) : 0;
  return {
    subtotal,
    descuento,
    envio,
    total: r2(subtotal - descuento + envio),
    unidades: items.reduce((s, i) => s + i.cantidad, 0),
    faltaParaEnvioGratis: Math.max(0, r2(ENVIO_GRATIS_DESDE - subtotal)),
  };
}
