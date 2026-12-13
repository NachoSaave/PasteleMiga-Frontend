// Reglas de validación del cliente (mismas que valida el backend).
// Cada función devuelve un mensaje de error o '' si el valor es válido.

export const DOMINIOS_PERMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];

export function normalizarRun(run = '') {
  return String(run ?? '').replace(/[.\-\s]/g, '').toUpperCase();
}

export function runEsValido(run) {
  const r = normalizarRun(run);
  if (!/^\d{6,8}[0-9K]$/.test(r)) return false;
  const cuerpo = r.slice(0, -1);
  const dv = r.slice(-1);
  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return dv === esperado;
}

export function validarRun(run) {
  const r = normalizarRun(run);
  if (!r) return 'El RUN es requerido';
  if (r.length < 7 || r.length > 9) return 'El RUN debe tener entre 7 y 9 caracteres (sin puntos ni guion)';
  if (!runEsValido(r)) return 'El RUN no es válido. Revisa el dígito verificador';
  return '';
}

export function validarCorreo(correo, { requerido = true } = {}) {
  const c = String(correo ?? '').trim().toLowerCase();
  if (!c) return requerido ? 'El correo es requerido' : '';
  if (c.length > 100) return 'Máximo 100 caracteres';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return 'Escribe un correo válido, por ejemplo lucia@gmail.com';
  if (!DOMINIOS_PERMITIDOS.some((d) => c.endsWith(d))) return 'Solo aceptamos correos @duoc.cl, @profesor.duoc.cl o @gmail.com';
  return '';
}

export function validarPassword(pw, { requerido = true } = {}) {
  const p = String(pw ?? '');
  if (!p) return requerido ? 'La contraseña es requerida' : '';
  if (p.length < 4 || p.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres';
  return '';
}

export function validarTexto(valor, { requerido = false, max, min, etiqueta = 'Este campo' } = {}) {
  const v = String(valor ?? '').trim();
  if (!v) return requerido ? `${etiqueta} es requerido` : '';
  if (min && v.length < min) return `Mínimo ${min} caracteres`;
  if (max && v.length > max) return `Máximo ${max} caracteres`;
  return '';
}

export function validarNumero(valor, { requerido = false, min, entero = false, etiqueta = 'Este campo' } = {}) {
  if (valor === '' || valor === null || valor === undefined) return requerido ? `${etiqueta} es requerido` : '';
  const n = Number(valor);
  if (Number.isNaN(n)) return 'Debe ser un número';
  if (entero && !Number.isInteger(n)) return 'Solo números enteros';
  if (min !== undefined && n < min) return `El mínimo es ${min}`;
  return '';
}

export function validarFechaPasada(fecha) {
  if (!fecha) return '';
  const f = new Date(fecha + 'T00:00:00');
  if (Number.isNaN(f.getTime())) return 'Fecha no válida';
  if (f >= new Date()) return 'La fecha debe ser anterior a hoy';
  return '';
}

/** Fecha mínima de entrega: 72 h para tartas personalizadas, mañana para el resto. */
export function fechaMinimaEntrega(personalizada) {
  const d = new Date();
  d.setDate(d.getDate() + (personalizada ? 3 : 1));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function validarFechaEntrega(fecha, personalizada) {
  if (!fecha) return 'Indica la fecha de entrega';
  if (fecha < fechaMinimaEntrega(personalizada)) {
    return personalizada ? 'Necesitamos al menos 72 h para preparar tu tarta' : 'La entrega más próxima es mañana';
  }
  return '';
}

export function validarTarjeta(numero) {
  const n = String(numero ?? '').replace(/[\s-]/g, '');
  if (!n) return 'El número de tarjeta es requerido';
  if (!/^\d{12,19}$/.test(n)) return 'La tarjeta debe tener entre 12 y 19 dígitos';
  return '';
}

/** Ejecuta un mapa { campo: fn(valor, todos) } y devuelve solo los errores. */
export function validarFormulario(valores, reglas) {
  const errores = {};
  Object.entries(reglas).forEach(([campo, regla]) => {
    const msg = regla(valores[campo], valores);
    if (msg) errores[campo] = msg;
  });
  return errores;
}
