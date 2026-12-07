import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { resumenCarrito } from '../utils/pricing';

export const CART_KEY = 'miga_cart';
const CartContext = createContext(null);

const estadoInicial = { items: [], entrega: { tipo: 'DOMICILIO', fecha: '', franja: 'De 10:00 a 14:00' }, codigo: '' };

function leer() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CART_KEY));
    return guardado?.items ? { ...estadoInicial, ...guardado } : estadoInicial;
  } catch {
    return estadoInicial;
  }
}

/** Clave única de una línea: mismo producto con distinta personalización = línea distinta. */
export const claveLinea = (productoId, detalle) => `${productoId}:${detalle ? JSON.stringify(detalle) : ''}`;

export const MAX_POR_LINEA = 20;

export function CartProvider({ children }) {
  const [state, setState] = useState(leer);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(state));
  }, [state]);

  /**
   * Reglas del carrito:
   *  - Si el producto (con la misma personalización) ya está, se suma la cantidad.
   *  - Nunca se supera el stock disponible ni MAX_POR_LINEA unidades por línea.
   */
  const agregar = useCallback((producto, opciones = {}) => {
    let { cantidad = 1, detalle = null, precioUnitario, descripcion = '' } = opciones;
    // Una tarta personalizable añadida con "+" va con la configuración estándar.
    if (producto.personalizable && !detalle) {
      detalle = { porciones: 8, acabado: 'Clásico', mensaje: '' };
      descripcion = '8 porciones · Acabado clásico';
    }
    const key = claveLinea(producto.id, detalle);
    const tope = Math.min(producto.stock ?? MAX_POR_LINEA, MAX_POR_LINEA);
    setState((s) => {
      const existente = s.items.find((i) => i.key === key);
      if (existente) {
        return { ...s, items: s.items.map((i) => (i.key === key ? { ...i, cantidad: Math.min(i.cantidad + cantidad, i.tope) } : i)) };
      }
      const nueva = {
        key,
        productoId: producto.id,
        nombre: producto.nombre,
        imagen: producto.imagen,
        resumen: producto.resumen,
        precioUnitario: precioUnitario ?? (producto.precioFinal ?? producto.precio),
        cantidad: Math.min(cantidad, tope),
        tope,
        detalle,
        descripcion,
      };
      return { ...s, items: [...s.items, nueva] };
    });
  }, []);

  const cambiarCantidad = useCallback((key, cantidad) => {
    setState((s) => ({
      ...s,
      items: s.items.map((i) => (i.key === key ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.tope)) } : i)),
    }));
  }, []);

  const quitar = useCallback((key) => setState((s) => ({ ...s, items: s.items.filter((i) => i.key !== key) })), []);
  const vaciar = useCallback(() => setState((s) => ({ ...estadoInicial, entrega: { ...estadoInicial.entrega, tipo: s.entrega.tipo } })), []);
  const setEntrega = useCallback((parcial) => setState((s) => ({ ...s, entrega: { ...s.entrega, ...parcial } })), []);
  const setCodigo = useCallback((codigo) => setState((s) => ({ ...s, codigo })), []);

  const resumen = useMemo(() => resumenCarrito(state.items, state.entrega.tipo, state.codigo), [state]);
  const tienePersonalizada = state.items.some((i) => i.detalle?.porciones);

  const value = useMemo(
    () => ({ ...state, resumen, tienePersonalizada, agregar, cambiarCantidad, quitar, vaciar, setEntrega, setCodigo }),
    [state, resumen, tienePersonalizada, agregar, cambiarCantidad, quitar, vaciar, setEntrega, setCodigo],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
