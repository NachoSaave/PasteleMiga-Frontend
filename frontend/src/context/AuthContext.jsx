import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { REFRESH_TOKEN_KEY, TOKEN_KEY } from '../api/client';
import { authApi } from '../api/services';

const USER_KEY = 'miga_user';
const CART_KEY = 'miga_cart';
const CART_OWNER_KEY = 'miga_cart_user';
const AuthContext = createContext(null);

function leerUsuario() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuario);

  const guardarSesion = useCallback((res) => {
    const u = res?.usuario ?? res;
    if (res?.token) localStorage.setItem(TOKEN_KEY, res.token);
    else localStorage.removeItem(TOKEN_KEY);
    if (res?.refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
    else localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUsuario(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(CART_OWNER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUsuario(null);
    window.dispatchEvent(new Event('miga:carrito-vaciar'));
  }, []);

  const login = useCallback(async (correo, password) => guardarSesion(await authApi.login(correo, password)), [guardarSesion]);
  const loginGoogle = useCallback(
    async (credential) => guardarSesion(await authApi.google(credential)),
    [guardarSesion],
  );
  const registro = useCallback(async (datos) => guardarSesion(await authApi.registro(datos)), [guardarSesion]);

  const refrescar = useCallback((u) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUsuario(u);
  }, []);

  // Si la API responde 401 y no se pudo renovar el token, cerramos la sesión local.
  useEffect(() => {
    const onLogout = () => {
      localStorage.removeItem(CART_KEY);
      localStorage.removeItem(CART_OWNER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setUsuario(null);
      window.dispatchEvent(new Event('miga:carrito-vaciar'));
    };
    window.addEventListener('miga:logout', onLogout);
    return () => window.removeEventListener('miga:logout', onLogout);
  }, []);

  // Al iniciar con un token guardado, sincronizamos el usuario real desde el backend
  // para evitar manipulaciones de rol en localStorage.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    authApi.me().then((u) => {
      if (u) {
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        setUsuario(u);
      }
    }).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      usuario,
      autenticado: !!usuario,
      esAdmin: usuario?.rol === 'ADMIN',
      esStaff: usuario?.rol === 'ADMIN' || usuario?.rol === 'VENDEDOR',
      login,
      registro,
      loginGoogle,
      logout,
      refrescar,
    }),
    [usuario, login, loginGoogle, registro, logout, refrescar],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
