import { imagenProducto, IMAGEN_GENERICA } from '../utils/imagenes';
import { etiquetaProducto, normalizarProducto } from '../api/services';
import { detallePago } from '../data/bancos';
import { METODOS_PAGO } from '../utils/format';

describe('Imágenes del catálogo', () => {
  it('usa la imagen del producto según su código', () => {
    expect(imagenProducto({ codigo: 'TOR002', nombre: 'Torta Selva Negra' })).toContain('torta-selva-negra');
    expect(imagenProducto({ codigo: 'GAL001', nombre: 'Galletas' })).toContain('galletas-avena-chips');
  });

  it('respeta la imagen propia, pero reemplaza la genérica', () => {
    expect(imagenProducto({ codigo: 'TOR001', imagen: '/img/mia.jpg' })).toBe('/img/mia.jpg');
    expect(imagenProducto({ codigo: 'TOR001', imagen: IMAGEN_GENERICA })).toContain('tres-leches');
  });

  it('para productos nuevos elige por el nombre (lo más específico primero)', () => {
    expect(imagenProducto({ codigo: 'X1', nombre: 'Torta Vegana de Chocolate y Nuez' })).toContain('torta-vegana-chocolate');
    expect(imagenProducto({ codigo: 'X2', nombre: 'Cheesecake de maracuyá' })).toContain('cheesecake');
    expect(imagenProducto({ codigo: 'X3', nombre: 'Pan amasado' })).toBe(IMAGEN_GENERICA);
  });

  it('normalizarProducto deja la imagen correcta', () => {
    expect(normalizarProducto({ id: 1, codigo: 'TAR002', nombre: 'Pie de Limón', precio: 12990 }).imagen).toContain('pie-de-limon');
  });
});

describe('Etiqueta de producto', () => {
  it('cajas en unidades y tortas en porciones', () => {
    expect(etiquetaProducto({ nombre: 'Cupcakes Red Velvet (6 un.)', porciones: 6 })).toBe('6 unidades');
    expect(etiquetaProducto({ nombre: 'Torta Tres Leches', porciones: 15 })).toBe('15 porciones');
    expect(etiquetaProducto({ nombre: 'Galletas', porciones: null })).toBe('');
  });
});

describe('Detalle del pago', () => {
  it('describe un pago con Onepay', () => {
    const b = { metodoPago: 'ONEPAY', bancoPago: 'BCI', tipoTarjeta: 'CREDITO', cuotas: 3, codigoAutorizacion: '1213' };
    expect(detallePago(b, METODOS_PAGO)).toBe('Onepay · Bci · Crédito en 3 cuotas · Autorización 1213');
  });
});
