import { useCallback, useEffect, useState } from 'react';
import { mensajeError } from '../api/client';

/** Carga datos de la API con estados de carga y error. */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cargar = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return fn()
      .then((data) => setState({ data, loading: false, error: '' }))
      .catch((e) => setState({ data: null, loading: false, error: mensajeError(e) }));
  }, deps);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { ...state, recargar: cargar };
}
