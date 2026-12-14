import api from './client';
import { imagenProducto } from '../utils/imagenes';

const data = (p) => p.then((r) => r.data);
const mapList = (p, fn) => data(p).then((arr) => (arr || []).map(fn));
const mapItem = (p, fn) => data(p).then(fn);

export function aClp(monto) {
  if (monto == null || monto === '') return monto;
  const n = Number(monto);
  if (Number.isNaN(n)) return monto;
  return n > 0 && n < 500 ? Math.round(n * 1000) : Math.round(n);
}

/** "15 porciones" para tortas; "6 unidades" para cajas (cupcakes, galletas…). */
export function etiquetaProducto(p) {
  const unidades = /\((\d+)\s*un(?:idades|\.)?\)/i.exec(p.nombre || '');
  if (unidades) return `${unidades[1]} unidades`;
  return p.porciones ? `${p.porciones} porciones` : '';
}

export function normalizarProducto(p) {
  if (!p) return p;
  const categoria = p.categoria ?? (p.categoriaId != null ? { id: p.categoriaId, nombre: p.categoriaNombre } : null);
  return {
    ...p,
    precio: aClp(p.precio),
    precioOferta: aClp(p.precioOferta),
    precioFinal: aClp(p.precioFinal ?? p.precioOferta ?? p.precio),
    categoria,
    imagen: imagenProducto(p),
    resumen: p.resumen ?? p.descripcion ?? '',
    etiqueta: p.etiqueta ?? etiquetaProducto(p),
    sinGluten: p.sinGluten ?? (typeof p.alergenos === 'string' && !p.alergenos.toLowerCase().includes('gluten')),
  };
}

export function normalizarBoleta(b) {
  if (!b) return b;
  const detalles = (b.detalles || []).map((d) => ({
    ...d,
    id: d.id ?? `${d.productoId}-${d.productoCodigo || d.productoNombre || ''}`,
    precioUnitario: aClp(d.precioUnitario),
    subtotal: aClp(d.subtotal),
    producto: d.producto ?? {
      id: d.productoId,
      codigo: d.productoCodigo,
      nombre: d.productoNombre,
      imagen: imagenProducto({ imagen: d.productoImagen, codigo: d.productoCodigo, nombre: d.productoNombre }),
    },
    mensaje: d.mensaje ?? d.mensajePersonalizado ?? null,
  }));
  const nombreCompleto = [b.nombreCliente, b.apellidosCliente].filter(Boolean).join(' ').trim();
  const total = aClp(b.total);
  return {
    ...b,
    nombreCliente: nombreCompleto || b.nombreCliente,
    correo: b.correo ?? b.correoCliente,
    direccion: b.direccion ?? b.calle,
    notas: b.notas ?? b.indicaciones,
    tipoEntrega: b.tipoEntrega === 'DESPACHO' ? 'DOMICILIO' : b.tipoEntrega === 'RETIRO_EN_TIENDA' ? 'RECOGIDA' : b.tipoEntrega,
    total,
    subtotal: aClp(b.subtotal ?? total),
    descuento: aClp(b.descuento ?? 0),
    envio: aClp(b.envio ?? 0),
    detalles,
  };
}

function usuarioIdActual() {
  try {
    return JSON.parse(localStorage.getItem('miga_user') || 'null')?.id ?? null;
  } catch {
    return null;
  }
}

export const authApi = {
  login: (correo, password) => data(api.post('/auth/login', { correo, password })),
  google: (credential) => data(api.post('/auth/google', { credential })),
  registro: (usuario) => data(api.post('/auth/registro', usuario)),
  refresh: (refreshToken) => data(api.post('/auth/refresh', { refreshToken })),
  me: () => data(api.get('/auth/me')),
  actualizarPerfil: (usuario) => data(api.put('/auth/me', usuario)),
};

export const productosApi = {
  listar: (categoriaId) =>
    mapList(api.get(categoriaId ? `/productos/categoria/${categoriaId}` : '/productos'), normalizarProducto),
  ofertas: () => mapList(api.get('/productos/ofertas'), normalizarProducto),
  criticos: () => mapList(api.get('/productos/stock-critico'), normalizarProducto),
  admin: () => mapList(api.get('/productos/admin'), normalizarProducto),
  obtener: (id) => mapItem(api.get(`/productos/${id}`), normalizarProducto),
  crear: (p) => mapItem(api.post('/productos', p), normalizarProducto),
  actualizar: (id, p) => mapItem(api.put(`/productos/${id}`, p), normalizarProducto),
  reactivar: (id) => mapItem(api.patch(`/productos/${id}/reactivar`), normalizarProducto),
  eliminar: (id) => api.delete(`/productos/${id}`),
};

export const categoriasApi = {
  listar: () => data(api.get('/categorias')),
  obtener: (id) => data(api.get(`/categorias/${id}`)),
  crear: (c) => data(api.post('/categorias', c)),
  actualizar: (id, c) => data(api.put(`/categorias/${id}`, c)),
  eliminar: (id) => api.delete(`/categorias/${id}`),
};

export const usuariosApi = {
  listar: () => data(api.get('/usuarios')),
  obtener: (id) => data(api.get(`/usuarios/${id}`)),
  compras: (id) => mapList(api.get(`/usuarios/${id}/boletas`), normalizarBoleta),
  crear: (u) => data(api.post('/usuarios', u)),
  actualizar: (id, u) => data(api.put(`/usuarios/${id}`, u)),
  eliminar: (id) => api.delete(`/usuarios/${id}`),
  reactivar: (id) => data(api.patch(`/usuarios/${id}/reactivar`)),
};

export const boletasApi = {
  checkout: (pedido) =>
    api.post('/boletas', pedido).then((r) => ({ ...r, data: normalizarBoleta(r.data) })),
  mias: () => mapList(api.get('/boletas/mis-compras'), normalizarBoleta),
  listar: () => mapList(api.get('/boletas'), normalizarBoleta),
  obtener: (id) => mapItem(api.get(`/boletas/${id}`), normalizarBoleta),
  cambiarEstado: (id, estado) => mapItem(api.put(`/boletas/${id}/estado`, { estado }), normalizarBoleta),
};

/**
 * Onepay (Transbank, vía Webpay Plus).
 * iniciar → { boletaId, token, url }: hay que mandar al navegador a `url` con un POST de token_ws.
 * resultado → la boleta asociada al token, cuando el cliente vuelve de Transbank.
 */
export const onepayApi = {
  /** { pedido, banco } → banco es un código de data/bancos.js (BCI, SANTANDER, …). */
  iniciar: ({ pedido, banco }) => data(api.post('/pagos/onepay/iniciar', { pedido, banco })),
  resultado: (token) => mapItem(api.get(`/pagos/onepay/${encodeURIComponent(token)}`), normalizarBoleta),
};

/** Redirige al formulario de Transbank (requiere un POST, no basta con cambiar la URL). */
export function irAWebpay({ url, token }) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = url;
  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = 'token_ws';
  input.value = token;
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
}

export const contactoApi = {
  enviar: (m) => data(api.post('/contacto', m)),
  listar: () => data(api.get('/contacto')),
  marcarLeido: (id) => data(api.patch(`/contacto/${id}/leido`)),
};

export function calcularResumen({ boletas = [], productos = [], criticos = [], usuarios = [], mensajes = [] }) {
  const pagadas = boletas.filter((b) => b.estado !== 'RECHAZADA' && b.estado !== 'PENDIENTE_PAGO');
  const ventasTotales = pagadas.reduce((s, b) => s + Number(b.total || 0), 0);
  const totalOrdenes = pagadas.length;
  const ordenesRechazadas = boletas.filter((b) => b.estado === 'RECHAZADA').length;
  const ticketPromedio = totalOrdenes ? ventasTotales / totalOrdenes : 0;

  const ventasPorDia = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    ventasPorDia[d.toISOString().slice(0, 10)] = 0;
  }
  pagadas.forEach((b) => {
    const dia = String(b.fecha || '').slice(0, 10);
    if (dia in ventasPorDia) ventasPorDia[dia] += Number(b.total || 0);
  });

  const catPorProd = Object.fromEntries(productos.map((p) => [p.id, p.categoria?.nombre || 'Sin categoría']));
  const porProd = {};
  const unidadesPorCategoria = {};
  pagadas.forEach((b) => {
    (b.detalles || []).forEach((d) => {
      const pid = d.producto?.id ?? d.productoId;
      const nombre = d.producto?.nombre || d.productoNombre || 'Producto';
      if (!porProd[pid]) porProd[pid] = { id: pid, nombre, unidades: 0, ingresos: 0 };
      porProd[pid].unidades += Number(d.cantidad || 0);
      porProd[pid].ingresos += Number(d.subtotal || 0);
      const cat = catPorProd[pid] || 'Otros';
      unidadesPorCategoria[cat] = (unidadesPorCategoria[cat] || 0) + Number(d.cantidad || 0);
    });
  });

  return {
    ventasTotales,
    totalOrdenes,
    ordenesRechazadas,
    ticketPromedio,
    totalClientes: usuarios.filter((u) => u.rol === 'CLIENTE').length,
    totalProductos: productos.length,
    productosCriticos: criticos.length,
    mensajesSinLeer: mensajes.filter((m) => m.leido === false).length,
    ventasPorDia,
    topProductos: Object.values(porProd).sort((a, b) => b.unidades - a.unidades).slice(0, 5),
    unidadesPorCategoria,
  };
}

export const reportesApi = {
  resumen: async () => {
    const [boletas, productos, criticos, usuarios, mensajes] = await Promise.all([
      boletasApi.listar().catch(() => []),
      productosApi.listar(),
      productosApi.criticos(),
      usuariosApi.listar().catch(() => []),
      contactoApi.listar().catch(() => []),
    ]);
    return calcularResumen({ boletas, productos, criticos, usuarios, mensajes });
  },
};
