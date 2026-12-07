import { calcularDescuento, calcularEnvio, precioTarta, resumenCarrito } from '../utils/pricing';

describe('Reglas de precio del carrito', () => {
  const tarta = { precio: 32, precioOferta: null };

  it('calcula el precio de una tarta según porciones y mensaje', () => {
    expect(precioTarta(tarta, 8, '')).toBe(32);
    expect(precioTarta(tarta, 12, '')).toBe(42);
    expect(precioTarta(tarta, 8, 'Feliz cumple')).toBe(38);
  });

  it('el envío es gratis desde 45 € o al recoger', () => {
    expect(calcularEnvio(45, 'DOMICILIO')).toBe(0);
    expect(calcularEnvio(20, 'DOMICILIO')).toBe(4.9);
    expect(calcularEnvio(5, 'RECOGIDA')).toBe(0);
  });

  it('aplica códigos de descuento válidos', () => {
    expect(calcularDescuento(100, 'miga10')).toBe(10);
    expect(calcularDescuento(100, 'FALSO')).toBe(0);
  });

  it('resume el carrito del diseño: 38 € + 2 cookies = 45 € con envío gratis', () => {
    const r = resumenCarrito([{ precioUnitario: 38, cantidad: 1 }, { precioUnitario: 3.5, cantidad: 2 }], 'DOMICILIO', '');
    expect(r.subtotal).toBe(45);
    expect(r.envio).toBe(0);
    expect(r.total).toBe(45);
    expect(r.unidades).toBe(3);
  });
});
