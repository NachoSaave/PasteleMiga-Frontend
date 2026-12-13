import { useCallback, useMemo, useState } from 'react';
import { validarFormulario } from '../utils/validators';

/**
 * Formulario con validación en tiempo real:
 * los errores aparecen en cuanto el campo se toca y se actualizan con cada tecla.
 */
export function useForm(inicial, reglas) {
  const [valores, setValores] = useState(inicial);
  const [tocados, setTocados] = useState({});

  const errores = useMemo(() => validarFormulario(valores, reglas), [valores, reglas]);

  const onChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setValores((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
    setTocados((t) => ({ ...t, [name]: true }));
  }, []);

  const setCampo = useCallback((name, value) => {
    setValores((v) => ({ ...v, [name]: value }));
    setTocados((t) => ({ ...t, [name]: true }));
  }, []);

  const onBlur = useCallback((e) => setTocados((t) => ({ ...t, [e.target.name]: true })), []);

  /** Marca todo como tocado y devuelve true si no hay errores. */
  const validarTodo = useCallback(() => {
    setTocados(Object.keys(reglas).reduce((acc, k) => ({ ...acc, [k]: true }), {}));
    return Object.keys(validarFormulario(valores, reglas)).length === 0;
  }, [valores, reglas]);

  const errorDe = (campo) => (tocados[campo] ? errores[campo] : '');
  const estadoDe = (campo) => (!tocados[campo] ? '' : errores[campo] ? 'invalid' : 'valid');

  return { valores, setValores, errores, tocados, onChange, onBlur, setCampo, validarTodo, errorDe, estadoDe, reset: () => { setValores(inicial); setTocados({}); } };
}
