import { useEffect, useRef } from 'react';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleButton({ onCredential, onError, texto = 'signin_with' }) {
  const ref = useRef(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;

  useEffect(() => {
    if (!CLIENT_ID) {
      onError?.('Falta configurar VITE_GOOGLE_CLIENT_ID en el archivo .env');
      return undefined;
    }
    let cancelado = false;
    let intentos = 0;

    // El script de Google carga async: esperamos a que exista window.google
    const montar = () => {
      if (cancelado) return;
      const gis = window.google?.accounts?.id;
      if (!gis) {
        if (++intentos > 50) { onError?.('No se pudo cargar el inicio de sesión de Google'); return; }
        setTimeout(montar, 100);
        return;
      }
      gis.initialize({
        client_id: CLIENT_ID,
        callback: (resp) => onCredentialRef.current(resp.credential),
        ux_mode: 'popup',
      });
      gis.renderButton(ref.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: texto,
        locale: 'es',
        width: ref.current?.offsetWidth ? Math.min(ref.current.offsetWidth, 400) : 320,
      });
    };
    montar();
    return () => { cancelado = true; };
  }, [texto]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={ref} className="google-btn" />;
}