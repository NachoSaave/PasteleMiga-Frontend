import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
export const TOKEN_KEY = 'miga_token';
export const REFRESH_TOKEN_KEY = 'miga_refresh_token';

const api = axios.create({ baseURL: API_URL, timeout: 15000 });
let refreshPromise = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url || '';
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !url.includes('/auth/login') &&
      !url.includes('/auth/refresh') &&
      refreshToken
    ) {
      original._retry = true;
      try {
        refreshPromise =
          refreshPromise ||
          axios
            .post(`${API_URL}/auth/refresh`, { refreshToken })
            .then((res) => res.data)
            .finally(() => {
              refreshPromise = null;
            });
        const data = await refreshPromise;
        if (data?.token) {
          localStorage.setItem(TOKEN_KEY, data.token);
          if (data.refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
          if (data.usuario) localStorage.setItem('miga_user', JSON.stringify(data.usuario));
          original.headers = original.headers || {};
          original.headers.Authorization = `Bearer ${data.token}`;
          return api(original);
        }
      } catch {
        // Si el refresh falla, cerramos sesión más abajo.
      }
    }

    if (status === 401 && (localStorage.getItem(TOKEN_KEY) || localStorage.getItem(REFRESH_TOKEN_KEY))) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      window.dispatchEvent(new Event('miga:logout'));
    }
    return Promise.reject(error);
  },
);

/** Extrae un mensaje legible de un error de axios. */
export function mensajeError(error, porDefecto = 'Algo no salió como esperábamos. Inténtalo de nuevo.') {
  if (!error?.response) return 'No pudimos conectar con el servidor. ¿Está encendida la API?';
  const data = error.response.data;
  if (data?.errores && Object.keys(data.errores).length) return Object.values(data.errores)[0];
  return data?.mensaje || porDefecto;
}

export default api;
