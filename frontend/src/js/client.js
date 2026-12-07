import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
export const TOKEN_KEY = 'miga_token';

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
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
