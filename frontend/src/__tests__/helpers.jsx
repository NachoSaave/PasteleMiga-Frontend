import { act } from 'react';
import { createRoot } from 'react-dom/client';

// Permite usar act() fuera de un entorno de test de React (Jest).
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export function render(ui) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(ui));
  return {
    container,
    unmount: () => {
      act(() => root.unmount());
      container.remove();
    },
  };
}

export function click(el) {
  act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
}

/** Simula que el usuario escribe en un input controlado por React. */
export function escribir(input, valor) {
  const proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => {
    setter.call(input, valor);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
