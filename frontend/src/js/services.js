import api from './client';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  google: (credential) => data(api.post('/auth/google', { credential })),
  login: (correo, password) => data(api.post('/auth/login', { correo, password })),
  registro: (usuario) => data(api.post('/auth/registro', usuario)),
  me: () => data(api.get('/auth/me')),
  actualizarPerfil: (usuario) => data(api.put('/auth/me', usuario)),
};

export const productosApi = {
  listar: (categoriaId) => data(api.get('/productos', { params: categoriaId ? { categoriaId } : {} })),
  ofertas: () => data(api.get('/productos/ofertas')),
  criticos: () => data(api.get('/productos/criticos')),
  obtener: (id) => data(api.get(`/productos/${id}`)),
  crear: (p) => data(api.post('/productos', p)),
  actualizar: (id, p) => data(api.put(`/productos/${id}`, p)),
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
  compras: (id) => data(api.get(`/usuarios/${id}/compras`)),
  crear: (u) => data(api.post('/usuarios', u)),
  actualizar: (id, u) => data(api.put(`/usuarios/${id}`, u)),
  eliminar: (id) => api.delete(`/usuarios/${id}`),
  reactivar: (id) => data(api.patch(`/usuarios/${id}/reactivar`)),
};

export const boletasApi = {
  // validateStatus: 402 (pago rechazado) también trae la boleta en el cuerpo
  checkout: (pedido) => api.post('/boletas/checkout', pedido, { validateStatus: (s) => s === 201 || s === 402 }),
  mias: () => data(api.get('/boletas/mias')),
  listar: () => data(api.get('/boletas')),
  obtener: (id) => data(api.get(`/boletas/${id}`)),
  cambiarEstado: (id, estado) => data(api.patch(`/boletas/${id}/estado`, { estado })),
};

export const contactoApi = {
  enviar: (m) => data(api.post('/contacto', m)),
  listar: () => data(api.get('/contacto')),
  marcarLeido: (id) => data(api.patch(`/contacto/${id}/leido`)),
};

export const reportesApi = {
  resumen: () => data(api.get('/reportes/resumen')),
};