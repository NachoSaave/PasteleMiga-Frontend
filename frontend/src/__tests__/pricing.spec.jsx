import { calcularDescuento, calcularEnvio, precioTarta, resumenCarrito } from '../utils/pricing';

describe('Reglas de precio del carrito', () => {
  const tarta = { precio: 32000, precioOferta: null };

  it('calcula el precio de una tarta según porciones y mensaje', () => {
    expect(precioTarta(tarta, 8, '')).toBe(32000);
    expect(precioTarta(tarta, 12, '')).toBe(42000);
    expect(precioTarta(tarta, 8, 'Feliz cumple')).toBe(38000);
  });

  it('el envío es gratis desde $45.000 o al recoger', () => {
    expect(calcularEnvio(45000, 'DOMICILIO')).toBe(0);
    expect(calcularEnvio(20000, 'DOMICILIO')).toBe(4990);
    expect(calcularEnvio(5000, 'RECOGIDA')).toBe(0);
  });

  it('aplica códigos de descuento válidos', () => {
    expect(calcularDescuento(10000, 'miga10')).toBe(1000);
    expect(calcularDescuento(10000, 'FALSO')).toBe(0);
  });

  it('resume el carrito en CLP: $38.000 + 2 cookies de $3.500 = $45.000 con envío gratis', () => {
    const r = resumenCarrito([{ precioUnitario: 38000, cantidad: 1 }, { precioUnitario: 3500, cantidad: 2 }], 'DOMICILIO', '');
    expect(r.subtotal).toBe(45000);
    expect(r.envio).toBe(0);
    expect(r.total).toBe(45000);
    expect(r.unidades).toBe(3);
  });
});
