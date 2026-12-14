// Imagen de cada producto según su código o, si no, según palabras de su nombre.
// Así la foto siempre corresponde al producto, aunque en la base de datos no tenga imagen
// o tenga la genérica (/img/hero.jpg).

const BASE = '/img/productos';
export const IMAGEN_GENERICA = '/img/hero.jpg';

export const IMAGENES_POR_CODIGO = {
  TOR001: `${BASE}/torta-tres-leches.svg`,
  TOR002: `${BASE}/torta-selva-negra.svg`,
  TOR003: `${BASE}/torta-mil-hojas.svg`,
  TAR001: `${BASE}/kuchen-frambuesa.svg`,
  TAR002: `${BASE}/pie-de-limon.svg`,
  CUP001: `${BASE}/cupcakes-red-velvet.svg`,
  GAL001: `${BASE}/galletas-avena-chips.jpg`,
  SAL001: `${BASE}/torta-vegana-chocolate.svg`,
  SAL002: `${BASE}/cheesecake-frutos-rojos.svg`,
};

// Orden importa: lo más específico primero ("vegana de chocolate" antes que "chocolate").
const POR_PALABRA = [
  [['tres leches'], 'torta-tres-leches.svg'],
  [['selva negra', 'guinda'], 'torta-selva-negra.svg'],
  [['mil hojas', 'milhojas', 'hojarasca'], 'torta-mil-hojas.svg'],
  [['kuchen', 'frambuesa'], 'kuchen-frambuesa.svg'],
  [['limón', 'limon'], 'pie-de-limon.svg'],
  [['cupcake', 'red velvet'], 'cupcakes-red-velvet.svg'],
  [['galleta', 'cookie'], 'galletas-avena-chips.jpg'],
  [['cheesecake', 'frutos rojos'], 'cheesecake-frutos-rojos.svg'],
  [['vegan', 'chocolate', 'brownie'], 'torta-vegana-chocolate.svg'],
  [['pistacho'], '../tarta-pistacho.jpg'],
  [['fresa', 'frutilla'], '../tarta-fresas.jpg'],
  [['croissant', 'medialuna'], '../croissant.jpg'],
];

export function imagenProducto(p) {
  if (!p) return IMAGEN_GENERICA;
  const propia = typeof p.imagen === 'string' ? p.imagen.trim() : '';
  if (propia && propia !== IMAGEN_GENERICA) return propia;
  const porCodigo = IMAGENES_POR_CODIGO[String(p.codigo || '').toUpperCase()];
  if (porCodigo) return porCodigo;
  const nombre = String(p.nombre || '').toLowerCase();
  const hit = POR_PALABRA.find(([palabras]) => palabras.some((w) => nombre.includes(w)));
  return hit ? `${BASE}/${hit[1]}` : IMAGEN_GENERICA;
}

/** Lista para el selector de imágenes del panel de administración. */
export const IMAGENES_DISPONIBLES = [
  ...Object.values(IMAGENES_POR_CODIGO),
  '/img/tarta-fresas.jpg',
  '/img/tarta-pistacho.jpg',
  '/img/croissant.jpg',
  '/img/decorando.jpg',
  IMAGEN_GENERICA,
];
