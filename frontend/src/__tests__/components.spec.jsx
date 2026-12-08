import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, click, escribir } from './helpers';
import ProductCard from '../components/ProductCard';
import FilterPills from '../components/FilterPills';
import QtyStepper from '../components/QtyStepper';
import FormField from '../components/FormField';
import { ErrorMessage } from '../components/Feedback';
import { filtrarProductos, SIN_GLUTEN } from '../pages/Catalogo';

const PRODUCTOS = [
  { id: 1, nombre: 'Tarta de fresas y nata', resumen: 'Primavera', precio: 32990, stock: 5, categoria: { nombre: 'Tartas' } },
  { id: 2, nombre: 'Cookie de chocolate', resumen: 'Crujiente', precio: 3500, stock: 0, categoria: { nombre: 'Cookies' } },
  { id: 3, nombre: 'Croissant de mantequilla', resumen: 'Capas', precio: 2800, precioOferta: 2200, stock: 4, categoria: { nombre: 'Bollería' } },
  { id: 4, nombre: 'Tarta de cerezas', resumen: 'Rosa', precio: 38990, stock: 2, sinGluten: true, categoria: { nombre: 'Tartas' } },
];

describe('Renderizado', () => {
  it('una lista de ProductCard renderiza todos los productos', () => {
    const { container, unmount } = render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        {PRODUCTOS.map((p) => <ProductCard key={p.id} producto={p} />)}
      </MemoryRouter>,
    );
    expect(container.querySelectorAll('[data-testid="product-card"]').length).toBe(4);
    expect(container.textContent).toContain('Tarta de fresas y nata');
    unmount();
  });

  it('muestra "Agotado" en vez del botón cuando no hay stock (renderizado condicional)', () => {
    const { container, unmount } = render(<MemoryRouter><ProductCard producto={PRODUCTOS[1]} /></MemoryRouter>);
    expect(container.textContent).toContain('Agotado');
    expect(container.querySelector('.add-btn')).toBeNull();
    unmount();
  });

  it('muestra la etiqueta de oferta y el precio tachado', () => {
    const { container, unmount } = render(<MemoryRouter><ProductCard producto={PRODUCTOS[2]} /></MemoryRouter>);
    expect(container.querySelector('.badge-tag.sale')).not.toBeNull();
    expect(container.querySelector('del').textContent).toContain('$2.800');
    unmount();
  });

  it('el mensaje de error solo aparece cuando hay un error', () => {
    let r = render(<ErrorMessage mensaje="" />);
    expect(r.container.querySelector('[role="alert"]')).toBeNull();
    r.unmount();
    r = render(<ErrorMessage mensaje="Ups" />);
    expect(r.container.querySelector('[role="alert"]').textContent).toBe('Ups');
    r.unmount();
  });

  it('FormField muestra el error y marca aria-invalid', () => {
    const { container, unmount } = render(<FormField label="Correo" name="correo" error="Correo inválido" estado="invalid" readOnly value="x" />);
    expect(container.querySelector('input').getAttribute('aria-invalid')).toBe('true');
    expect(container.querySelector('.error').textContent).toBe('Correo inválido');
    unmount();
  });
});

describe('Propiedades (props) y eventos', () => {
  it('ProductCard llama a onAgregar con el producto al pulsar "+"', () => {
    const spy = jasmine.createSpy('onAgregar');
    const { container, unmount } = render(<MemoryRouter><ProductCard producto={PRODUCTOS[0]} onAgregar={spy} /></MemoryRouter>);
    click(container.querySelector('.add-btn'));
    expect(spy).toHaveBeenCalledOnceWith(PRODUCTOS[0]);
    unmount();
  });

  it('FilterPills recibe las opciones y avisa del filtro elegido', () => {
    const spy = jasmine.createSpy('onChange');
    const opciones = [{ valor: 'todos', label: 'Todos' }, { valor: 'Tartas', label: 'Tartas' }];
    const { container, unmount } = render(<FilterPills opciones={opciones} activo="todos" onChange={spy} />);
    const botones = container.querySelectorAll('button');
    expect(botones.length).toBe(2);
    expect(botones[0].classList.contains('active')).toBeTrue();
    click(botones[1]);
    expect(spy).toHaveBeenCalledWith('Tartas');
    unmount();
  });
});

describe('Estado (state)', () => {
  function Contador() {
    const [n, setN] = useState(1);
    return <QtyStepper value={n} min={1} max={3} onChange={setN} />;
  }

  it('QtyStepper cambia el estado y respeta mínimo y máximo', () => {
    const { container, unmount } = render(<Contador />);
    const [menos, mas] = container.querySelectorAll('button');
    const valor = () => container.querySelector('[data-testid="qty-value"]').textContent;
    expect(menos.disabled).toBeTrue();
    click(mas);
    click(mas);
    expect(valor()).toBe('3');
    expect(mas.disabled).toBeTrue();
    click(menos);
    expect(valor()).toBe('2');
    unmount();
  });

  it('el estado de un input cambia cuando el usuario escribe', () => {
    function Campo() {
      const [v, setV] = useState('');
      return (
        <>
          <FormField label="Nombre" name="nombre" value={v} onChange={(e) => setV(e.target.value)} />
          <span id="eco">{v}</span>
        </>
      );
    }
    const { container, unmount } = render(<Campo />);
    escribir(container.querySelector('input'), 'Lucía');
    expect(container.querySelector('#eco').textContent).toBe('Lucía');
    unmount();
  });
});

describe('Filtros del catálogo', () => {
  it('filtra por categoría, sin gluten y texto', () => {
    expect(filtrarProductos(PRODUCTOS, 'todos', '').length).toBe(4);
    expect(filtrarProductos(PRODUCTOS, 'Tartas', '').length).toBe(2);
    expect(filtrarProductos(PRODUCTOS, SIN_GLUTEN, '').map((p) => p.id)).toEqual([4]);
    expect(filtrarProductos(PRODUCTOS, 'todos', 'cookie').length).toBe(1);
  });
});
