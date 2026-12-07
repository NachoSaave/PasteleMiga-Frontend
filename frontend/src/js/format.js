const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });

export const formatPrecio = (n) => eur.format(Number(n || 0));

export function formatFecha(iso, opciones = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!iso) return '';
  const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
  return d.toLocaleDateString('es-ES', opciones);
}

export const formatFechaHora = (iso) =>
  iso ? new Date(iso).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export const ESTADOS = {
  PAGADA: 'Pagada',
  EN_PREPARACION: 'En preparación',
  ENTREGADA: 'Entregada',
  RECHAZADA: 'Rechazada',
};

export const ROLES = { ADMIN: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' };
