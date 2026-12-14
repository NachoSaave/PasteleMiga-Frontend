import { act, useState } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, click, escribir } from './helpers';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider, useCart } from '../context/CartContext';
import { ToastProvider } from '../context/ToastContext';
import { authApi, boletasApi, categoriasApi, contactoApi, onepayApi, productosApi } from '../api/services';
import { REFRESH_TOKEN_KEY, TOKEN_KEY } from '../api/client';
import Login from '../pages/Login';
import Registro from '../pages/Registro';
import Contacto from '../pages/Contacto';
import Checkout from '../pages/Checkout';
import { ResultadoOnepay } from '../pages/ResultadoCompra';
import Nosotros from '../pages/Nosotros';
import MisPedidos from '../pages/MisPedidos';
import ProtectedRoute from '../components/ProtectedRoute';
import { ProductoForm, ProductosLista } from '../admin/Productos';

function seleccionar(select, valor) {
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
  act(() => {
    setter.call(select, valor);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

async function submitForm(form) {
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    await Promise.resolve();
    await new Promise((r) => setTimeout(r, 0));
  });
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe('Formulario Login', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('muestra errores de validación si se envía vacío', async () => {
    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/login']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </MemoryRouter>,
    );
    await submitForm(container.querySelector('form'));
    expect(container.querySelectorAll('.error').length).toBeGreaterThan(0);
    unmount();
  });

  it('inicia sesión con cuenta demo, guarda JWT y redirige a /admin', async () => {
    spyOn(authApi, 'login').and.resolveTo({
      token: 'jwt-access-123',
      refreshToken: 'jwt-refresh-456',
      usuario: { id: 1, nombre: 'Ana', apellidos: 'Pérez', correo: 'admin@duoc.cl', rol: 'ADMIN' },
    });

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/login']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<div data-testid="admin-ok">Admin</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    const demoBtn = Array.from(container.querySelectorAll('.demo-accounts button')).find((b) =>
      b.textContent.includes('Administrador'),
    );
    click(demoBtn);
    await submitForm(container.querySelector('form'));

    expect(authApi.login).toHaveBeenCalledWith('admin@duoc.cl', 'admin123');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-access-123');
    expect(localStorage.getItem(REFRESH_TOKEN_KEY)).toBe('jwt-refresh-456');
    expect(container.querySelector('[data-testid="admin-ok"]')).not.toBeNull();
    unmount();
  });

  it('muestra el mensaje de error si el login falla', async () => {
    spyOn(authApi, 'login').and.rejectWith({ response: { data: { mensaje: 'Correo o contraseña incorrectos' } } });

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/login']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </MemoryRouter>,
    );

    escribir(container.querySelector('input[name="correo"]'), 'admin@duoc.cl');
    escribir(container.querySelector('input[name="password"]'), 'malaclave');
    await submitForm(container.querySelector('form'));

    expect(container.querySelector('[role="alert"]').textContent).toContain('Correo o contraseña incorrectos');
    unmount();
  });
});

describe('Formulario Registro', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('valida los campos requeridos cuando está vacío', async () => {
    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/registro']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <ToastProvider>
            <Registro />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    await submitForm(container.querySelector('form'));
    expect(container.querySelectorAll('.error').length).toBeGreaterThanOrEqual(4);
    unmount();
  });

  it('registra al usuario, guarda tokens y redirige al inicio', async () => {
    spyOn(authApi, 'registro').and.resolveTo({
      token: 'jwt-reg-1',
      refreshToken: 'jwt-reg-refresh',
      usuario: { id: 9, nombre: 'Carla', apellidos: 'Muñoz', correo: 'carla@gmail.com', rol: 'CLIENTE' },
    });

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/registro']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              <Route path="/registro" element={<Registro />} />
              <Route path="/" element={<div data-testid="home-ok">Inicio</div>} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    escribir(container.querySelector('input[name="run"]'), '123456785');
    escribir(container.querySelector('input[name="nombre"]'), 'Carla');
    escribir(container.querySelector('input[name="apellidos"]'), 'Muñoz');
    escribir(container.querySelector('input[name="correo"]'), 'carla@gmail.com');
    seleccionar(container.querySelector('select[name="region"]'), 'Región Metropolitana de Santiago');
    seleccionar(container.querySelector('select[name="comuna"]'), 'Santiago');
    escribir(container.querySelector('input[name="direccion"]'), 'Av. Providencia 1234');
    escribir(container.querySelector('input[name="password"]'), 'clave1');
    escribir(container.querySelector('input[name="confirmar"]'), 'clave1');
    await submitForm(container.querySelector('form'));

    expect(authApi.registro).toHaveBeenCalled();
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-reg-1');
    expect(container.querySelector('[data-testid="home-ok"]')).not.toBeNull();
    unmount();
  });
});

describe('Formulario Contacto', () => {
  it('valida campos obligatorios antes de enviar', async () => {
    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Contacto />
      </MemoryRouter>,
    );
    await submitForm(container.querySelector('form'));
    expect(container.querySelectorAll('.error').length).toBeGreaterThanOrEqual(2);
    unmount();
  });

  it('envía el mensaje y muestra confirmación', async () => {
    spyOn(contactoApi, 'enviar').and.resolveTo({ id: 1, nombre: 'Lucía', comentario: 'Hola' });
    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Contacto />
      </MemoryRouter>,
    );

    escribir(container.querySelector('input[name="nombre"]'), 'Lucía');
    escribir(container.querySelector('input[name="correo"]'), 'lucia@gmail.com');
    escribir(container.querySelector('textarea[name="comentario"]'), '¿Hacen tortas sin gluten?');
    await submitForm(container.querySelector('form'));

    expect(contactoApi.enviar).toHaveBeenCalled();
    expect(container.querySelector('[role="status"]').textContent).toContain('Recibimos tu mensaje');
    unmount();
  });

  it('muestra error si falla el envío de contacto', async () => {
    spyOn(contactoApi, 'enviar').and.rejectWith({ response: { data: { mensaje: 'Error de servidor' } } });
    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Contacto />
      </MemoryRouter>,
    );

    escribir(container.querySelector('input[name="nombre"]'), 'Lucía');
    escribir(container.querySelector('textarea[name="comentario"]'), 'Consulta');
    await submitForm(container.querySelector('form'));

    expect(container.querySelector('[role="alert"]').textContent).toContain('Error de servidor');
    unmount();
  });
});

describe('Formulario Checkout', () => {
  const TORTA = { id: 1, nombre: 'Torta Tres Leches', precio: 24990, stock: 5 };

  function SeedCart({ children }) {
    const { agregar } = useCart();
    const [listo, setListo] = useState(false);
    return (
      <>
        <button
          type="button"
          data-testid="seed"
          onClick={() => {
            agregar(TORTA);
            setListo(true);
          }}
        >
          Seed
        </button>
        {listo && children}
      </>
    );
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('redirige a /carrito si el carrito está vacío', () => {
    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/checkout']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/carrito" element={<div data-testid="cart-redirect">Carrito</div>} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(container.querySelector('[data-testid="cart-redirect"]')).not.toBeNull();
    unmount();
  });

  it('muestra errores de validación si faltan fecha y pago', async () => {
    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/checkout']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <CartProvider>
            <SeedCart>
              <Checkout />
            </SeedCart>
          </CartProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    click(container.querySelector('[data-testid="seed"]'));
    await submitForm(container.querySelector('form'));
    expect(container.querySelectorAll('.error').length).toBeGreaterThan(0);
    unmount();
  });

  it('autocompleta datos de sesión, envía el pedido y redirige a /compra/exitosa', async () => {
    localStorage.setItem(
      'miga_user',
      JSON.stringify({
        id: 3,
        nombre: 'Carla',
        apellidos: 'Muñoz',
        correo: 'cliente@gmail.com',
        region: 'Región Metropolitana de Santiago',
        comuna: 'Santiago',
        direccion: 'Av. Providencia 123',
        rol: 'CLIENTE',
      }),
    );
    spyOn(boletasApi, 'checkout').and.resolveTo({
      status: 201,
      data: { id: 42, nombreCliente: 'Carla Muñoz', correo: 'cliente@gmail.com', total: 24990, detalles: [] },
    });

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/checkout']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <CartProvider>
            <SeedCart>
              <Routes>
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/compra/exitosa" element={<div data-testid="compra-ok">Exitosa</div>} />
              </Routes>
            </SeedCart>
          </CartProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    click(container.querySelector('[data-testid="seed"]'));
    expect(container.querySelector('input[name="nombre"]').value).toBe('Carla');

    const manana = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
    escribir(container.querySelector('input[name="fecha"]'), manana);
    escribir(container.querySelector('input[name="tarjeta"]'), '4242 4242 4242 4242');
    escribir(container.querySelector('input[name="titular"]'), 'Carla Muñoz');
    await submitForm(container.querySelector('form'));

    expect(boletasApi.checkout).toHaveBeenCalled();
    expect(container.querySelector('[data-testid="compra-ok"]')).not.toBeNull();
    unmount();
  });

  it('redirige a /compra/fallida cuando la tarjeta termina en 0000', async () => {
    localStorage.setItem(
      'miga_user',
      JSON.stringify({
        id: 3,
        nombre: 'Carla',
        apellidos: 'Muñoz',
        correo: 'cliente@gmail.com',
        region: 'Región Metropolitana de Santiago',
        comuna: 'Santiago',
        direccion: 'Av. Providencia 123',
        rol: 'CLIENTE',
      }),
    );

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/checkout']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <CartProvider>
            <SeedCart>
              <Routes>
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/compra/fallida" element={<div data-testid="compra-ko">Fallida</div>} />
              </Routes>
            </SeedCart>
          </CartProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    click(container.querySelector('[data-testid="seed"]'));
    const manana = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
    escribir(container.querySelector('input[name="fecha"]'), manana);
    escribir(container.querySelector('input[name="tarjeta"]'), '4242 4242 4242 0000');
    escribir(container.querySelector('input[name="titular"]'), 'Carla Muñoz');
    await submitForm(container.querySelector('form'));

    expect(container.querySelector('[data-testid="compra-ko"]')).not.toBeNull();
    unmount();
  });
});

describe('Pago con Onepay', () => {
  const TORTA = { id: 1, nombre: 'Torta Tres Leches', precio: 24990, stock: 5 };
  const USUARIO = {
    id: 3, nombre: 'Carla', apellidos: 'Muñoz', correo: 'cliente@gmail.com',
    region: 'Región Metropolitana de Santiago', comuna: 'Santiago', direccion: 'Av. Providencia 123', rol: 'CLIENTE',
  };

  function SeedCart({ children }) {
    const { agregar } = useCart();
    const [listo, setListo] = useState(false);
    return (
      <>
        <button type="button" data-testid="seed" onClick={() => { agregar(TORTA); setListo(true); }}>Seed</button>
        {listo && children}
      </>
    );
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('con Onepay no pide tarjeta y llama a /pagos/onepay/iniciar (no al checkout con tarjeta)', async () => {
    localStorage.setItem('miga_user', JSON.stringify(USUARIO));
    spyOn(boletasApi, 'checkout');
    // Rechazamos para que el test no navegue de verdad al formulario de Transbank.
    spyOn(onepayApi, 'iniciar').and.rejectWith({ response: { data: { mensaje: 'Onepay no disponible' } } });

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/checkout']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <CartProvider>
            <SeedCart>
              <Checkout />
            </SeedCart>
          </CartProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    click(container.querySelector('[data-testid="seed"]'));
    click(container.querySelector('[data-testid="pago-onepay"]'));
    expect(container.querySelector('input[name="tarjeta"]')).toBeNull();

    const manana = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
    escribir(container.querySelector('input[name="fecha"]'), manana);

    // Sin banco no se puede continuar
    await submitForm(container.querySelector('form'));
    expect(onepayApi.iniciar).not.toHaveBeenCalled();
    expect(container.textContent).toContain('Elige el banco');

    click(container.querySelector('[data-testid="banco-BCI"]'));
    await submitForm(container.querySelector('form'));

    expect(onepayApi.iniciar).toHaveBeenCalled();
    const enviado = onepayApi.iniciar.calls.mostRecent().args[0];
    expect(enviado.banco).toBe('BCI');
    expect(enviado.pedido.items[0].productoId).toBe(1);
    expect(boletasApi.checkout).not.toHaveBeenCalled();
    expect(container.textContent).toContain('Onepay no disponible');
    unmount();
  });

  async function renderResultado(boleta) {
    spyOn(onepayApi, 'resultado').and.resolveTo(boleta);
    let r;
    await act(async () => {
      r = render(
        <MemoryRouter initialEntries={['/compra/onepay?token=abc']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            <CartProvider>
              <Routes>
                <Route path="/compra/onepay" element={<ResultadoOnepay />} />
                <Route path="/compra/exitosa" element={<div data-testid="compra-ok">Exitosa</div>} />
                <Route path="/compra/fallida" element={<div data-testid="compra-ko">Fallida</div>} />
              </Routes>
            </CartProvider>
          </AuthProvider>
        </MemoryRouter>,
      );
    });
    await act(async () => { await Promise.resolve(); });
    return r;
  }

  it('al volver de Transbank con el pago aprobado muestra la compra exitosa', async () => {
    const { container, unmount } = await renderResultado({ id: 9, estado: 'PAGADA', metodoPago: 'ONEPAY', detalles: [] });
    expect(onepayApi.resultado).toHaveBeenCalledWith('abc');
    expect(container.querySelector('[data-testid="compra-ok"]')).not.toBeNull();
    unmount();
  });

  it('al volver de Transbank con el pago rechazado muestra la compra fallida', async () => {
    const { container, unmount } = await renderResultado({ id: 9, estado: 'RECHAZADA', motivoRechazo: 'Cancelaste', detalles: [] });
    expect(container.querySelector('[data-testid="compra-ko"]')).not.toBeNull();
    unmount();
  });
});

describe('Rutas protegidas, seguimiento, admin tortas y Nosotros', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('ProtectedRoute redirige a /login sin sesión y bloquea roles sin permiso', () => {
    const r1 = render(
      <MemoryRouter initialEntries={['/admin']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Routes>
            <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><div>Secret</div></ProtectedRoute>} />
            <Route path="/login" element={<div data-testid="login-redir">Login</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(r1.container.querySelector('[data-testid="login-redir"]')).not.toBeNull();
    r1.unmount();

    localStorage.setItem('miga_user', JSON.stringify({ id: 3, nombre: 'Cliente', rol: 'CLIENTE' }));
    const r2 = render(
      <MemoryRouter initialEntries={['/admin']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Routes>
            <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><div>Secret</div></ProtectedRoute>} />
            <Route path="/" element={<div data-testid="home-redir">Home</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(r2.container.querySelector('[data-testid="home-redir"]')).not.toBeNull();
    r2.unmount();
  });

  it('MisPedidos carga pedidos del usuario y muestra la barra de seguimiento', async () => {
    localStorage.setItem('miga_user', JSON.stringify({ id: 3, nombre: 'Carla', rol: 'CLIENTE' }));
    spyOn(boletasApi, 'mias').and.resolveTo([
      {
        id: 12,
        fecha: '2026-12-10T15:00:00',
        estado: 'EN_PREPARACION',
        tipoEntrega: 'DOMICILIO',
        direccion: 'Av. Italia 500',
        comuna: 'Providencia',
        fechaEntrega: '2026-12-12',
        total: 24990,
        detalles: [{ id: '1', cantidad: 1, producto: { nombre: 'Torta Tres Leches' } }],
      },
    ]);

    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <MisPedidos />
        </AuthProvider>
      </MemoryRouter>,
    );
    await flush();

    expect(container.querySelectorAll('[data-testid="pedido-card"]').length).toBe(1);
    expect(container.textContent).toContain('Torta Tres Leches');
    expect(container.querySelectorAll('.order-track li.done').length).toBe(2);
    unmount();
  });

  it('ProductoForm crea una nueva torta desde el admin', async () => {
    spyOn(categoriasApi, 'listar').and.resolveTo([{ id: 1, nombre: 'Tortas' }]);
    spyOn(productosApi, 'crear').and.resolveTo({ id: 99, nombre: 'Torta Lucuma' });

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/admin/productos/nuevo']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ToastProvider>
          <Routes>
            <Route path="/admin/productos/nuevo" element={<ProductoForm />} />
            <Route path="/admin/productos/:id" element={<div data-testid="prod-creado">Creado</div>} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );
    await flush();

    escribir(container.querySelector('input[name="codigo"]'), 'TOR099');
    escribir(container.querySelector('input[name="nombre"]'), 'Torta Lúcuma');
    escribir(container.querySelector('input[name="precio"]'), '25990');
    escribir(container.querySelector('input[name="stock"]'), '8');
    seleccionar(container.querySelector('select[name="categoriaId"]'), '1');
    await submitForm(container.querySelector('form'));

    expect(productosApi.crear).toHaveBeenCalled();
    expect(container.querySelector('[data-testid="prod-creado"]')).not.toBeNull();
    unmount();
  });

  it('ProductosLista lista las tortas y permite buscar', async () => {
    localStorage.setItem('miga_user', JSON.stringify({ id: 1, nombre: 'Ana', rol: 'ADMIN' }));
    spyOn(productosApi, 'listar').and.resolveTo([
      { id: 1, codigo: 'TOR001', nombre: 'Torta Tres Leches', precio: 24990, stock: 2, stockCritico: 3, categoria: { nombre: 'Tortas' } },
      { id: 2, codigo: 'GAL001', nombre: 'Galletas Avena', precio: 5990, stock: 20, stockCritico: 5, categoria: { nombre: 'Galletas' } },
    ]);

    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <ToastProvider>
            <ProductosLista />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    await flush();

    expect(container.textContent).toContain('Torta Tres Leches');
    escribir(container.querySelector('.search-input'), 'Leches');
    expect(container.textContent).toContain('Torta Tres Leches');
    expect(container.textContent).not.toContain('Galletas Avena');
    unmount();
  });

  it('Nosotros renderiza el video embebido con iframe y título accesible', () => {
    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Nosotros />
      </MemoryRouter>,
    );
    const iframe = container.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe.getAttribute('title')).toContain('PasteleMiga');
    unmount();
  });
});
