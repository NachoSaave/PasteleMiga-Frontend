import { MemoryRouter } from 'react-router-dom';
import { act } from 'react';
import { render, click } from './helpers';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CART_KEY, CART_OWNER_KEY, CartProvider, useCart } from '../context/CartContext';
import { SeguimientoBarra } from '../pages/MisPedidos';
import { TablaProductos } from '../pages/Productos';
import { normalizarBoleta, normalizarProducto } from '../api/services';

const TORTA = { id: 10, codigo: 'TRT-01', nombre: 'Tarta de fresas', precio: 25000, stock: 5, categoria: { nombre: 'Tortas' } };

function CartProbe() {
  const { refrescar, logout } = useAuth();
  const { items, agregar } = useCart();
  return (
    <div>
      <span data-testid="count">{items.length}</span>
      <button type="button" data-testid="add" onClick={() => agregar(TORTA)}>Agregar</button>
      <button type="button" data-testid="login1" onClick={() => refrescar({ id: 1, nombre: 'Ana', rol: 'CLIENTE' })}>Login 1</button>
      <button type="button" data-testid="login2" onClick={() => refrescar({ id: 2, nombre: 'Luis', rol: 'CLIENTE' })}>Login 2</button>
      <button type="button" data-testid="logout" onClick={() => logout()}>Logout</button>
    </div>
  );
}

describe('Carrito al cerrar sesión o cambiar de usuario', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('vacía el carrito al cerrar sesión', () => {
    localStorage.setItem('miga_user', JSON.stringify({ id: 1, nombre: 'Ana', rol: 'CLIENTE' }));
    const { container, unmount } = render(
      <AuthProvider>
        <CartProvider>
          <CartProbe />
        </CartProvider>
      </AuthProvider>,
    );
    const count = () => container.querySelector('[data-testid="count"]').textContent;
    click(container.querySelector('[data-testid="add"]'));
    expect(count()).toBe('1');

    click(container.querySelector('[data-testid="logout"]'));
    expect(count()).toBe('0');
    expect(localStorage.getItem(CART_OWNER_KEY)).toBeNull();
    unmount();
  });

  it('vacía el carrito al cambiar de usuario', () => {
    localStorage.setItem('miga_user', JSON.stringify({ id: 1, nombre: 'Ana', rol: 'CLIENTE' }));
    const { container, unmount } = render(
      <AuthProvider>
        <CartProvider>
          <CartProbe />
        </CartProvider>
      </AuthProvider>,
    );
    const count = () => container.querySelector('[data-testid="count"]').textContent;
    click(container.querySelector('[data-testid="add"]'));
    expect(count()).toBe('1');

    click(container.querySelector('[data-testid="login2"]'));
    expect(count()).toBe('0');
    expect(localStorage.getItem(CART_OWNER_KEY)).toBe('2');
    unmount();
  });

  it('conserva el carrito de invitado cuando inicia sesión por primera vez', () => {
    const { container, unmount } = render(
      <AuthProvider>
        <CartProvider>
          <CartProbe />
        </CartProvider>
      </AuthProvider>,
    );
    const count = () => container.querySelector('[data-testid="count"]').textContent;
    click(container.querySelector('[data-testid="add"]'));
    expect(count()).toBe('1');

    click(container.querySelector('[data-testid="login1"]'));
    expect(count()).toBe('1');
    expect(JSON.parse(localStorage.getItem(CART_KEY)).items.length).toBe(1);
    unmount();
  });

  it('limpia un carrito guardado de otro usuario al montar', () => {
    localStorage.setItem('miga_user', JSON.stringify({ id: 2, nombre: 'Luis', rol: 'CLIENTE' }));
    localStorage.setItem(CART_OWNER_KEY, '1');
    localStorage.setItem(CART_KEY, JSON.stringify({ items: [{ key: '10:', productoId: 10, nombre: 'Tarta', precioUnitario: 25000, cantidad: 1, tope: 5 }] }));

    const { container, unmount } = render(
      <AuthProvider>
        <CartProvider>
          <CartProbe />
        </CartProvider>
      </AuthProvider>,
    );
    expect(container.querySelector('[data-testid="count"]').textContent).toBe('0');
    unmount();
  });
});

describe('Seguimiento de pedidos', () => {
  it('marca los pasos completados y el paso actual', () => {
    const { container, unmount } = render(<SeguimientoBarra estado="EN_PREPARACION" />);
    const pasos = container.querySelectorAll('.order-track li');
    expect(pasos.length).toBe(3);
    expect(pasos[0].classList.contains('done')).toBeTrue();
    expect(pasos[1].classList.contains('done')).toBeTrue();
    expect(pasos[1].getAttribute('aria-current')).toBe('step');
    expect(pasos[2].classList.contains('done')).toBeFalse();
    unmount();
  });

  it('muestra el motivo cuando el pedido fue rechazado', () => {
    const { container, unmount } = render(<SeguimientoBarra estado="RECHAZADA" motivoRechazo="Tarjeta rechazada" />);
    expect(container.textContent).toContain('Pedido rechazado: Tarjeta rechazada');
    expect(container.querySelector('.order-track')).toBeNull();
    unmount();
  });
});

describe('Gestión de tortas en admin', () => {
  it('muestra botones de editar y eliminar para admin y ejecuta onEliminar', () => {
    const spy = jasmine.createSpy('onEliminar');
    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TablaProductos productos={[TORTA]} esAdmin onEliminar={spy} />
      </MemoryRouter>,
    );
    expect(container.querySelector('a[href="/admin/productos/10/editar"]')).not.toBeNull();
    const btnEliminar = container.querySelector('button.danger');
    act(() => click(btnEliminar));
    expect(spy).toHaveBeenCalledOnceWith(TORTA);
    unmount();
  });
});

describe('Normalización de DTOs de backendMiga', () => {
  it('normaliza ProductoResponse plano con categoriaId y categoriaNombre', () => {
    const p = normalizarProducto({
      id: 5,
      codigo: 'TOR001',
      nombre: 'Torta Tres Leches',
      descripcion: 'Bizcocho húmedo',
      precio: 24990,
      stock: 10,
      porciones: 15,
      alergenos: 'Lácteos, huevo',
      categoriaId: 1,
      categoriaNombre: 'Tortas',
    });
    expect(p.categoria).toEqual({ id: 1, nombre: 'Tortas' });
    expect(p.resumen).toBe('Bizcocho húmedo');
    expect(p.sinGluten).toBeTrue();
  });

  it('normaliza BoletaResponse con DESPACHO y DetalleBoletaResponse plano', () => {
    const b = normalizarBoleta({
      id: 7,
      nombreCliente: 'Carla',
      apellidosCliente: 'Muñoz',
      correoCliente: 'cliente@gmail.com',
      tipoEntrega: 'DESPACHO',
      calle: 'Av. Providencia 123',
      indicaciones: 'Tocar timbre',
      total: 24990,
      estado: 'PAGADA',
      detalles: [
        { productoId: 5, productoCodigo: 'TOR001', productoNombre: 'Torta Tres Leches', cantidad: 1, precioUnitario: 24990, subtotal: 24990, mensajePersonalizado: 'Feliz día' },
      ],
    });
    expect(b.nombreCliente).toBe('Carla Muñoz');
    expect(b.correo).toBe('cliente@gmail.com');
    expect(b.direccion).toBe('Av. Providencia 123');
    expect(b.tipoEntrega).toBe('DOMICILIO');
    expect(b.detalles[0].producto.nombre).toBe('Torta Tres Leches');
    expect(b.detalles[0].mensaje).toBe('Feliz día');
  });

  it('convierte montos legacy menores a 500 a pesos chilenos (CLP)', () => {
    const p = normalizarProducto({ id: 1, precio: 32, precioOferta: 29, categoriaId: 1, categoriaNombre: 'Tortas' });
    expect(p.precio).toBe(32000);
    expect(p.precioOferta).toBe(29000);

    const b = normalizarBoleta({ id: 1, total: 174.1, tipoEntrega: 'DESPACHO', detalles: [] });
    expect(b.total).toBe(174100);
  });
});
