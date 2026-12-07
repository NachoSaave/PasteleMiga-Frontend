import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Rutas desde subcarpetas (../) -> usadas en src/admin/*.jsx
      '../components': path.resolve(__dirname, 'src/admin'),
      '../pages': path.resolve(__dirname, 'src/admin'),
      '../context': path.resolve(__dirname, 'src/admin'),
      '../utils': path.resolve(__dirname, 'src/js'),
      '../api': path.resolve(__dirname, 'src/js'),
      '../hooks': path.resolve(__dirname, 'src/js'),
      '../data': path.resolve(__dirname, 'src/js'),

      // Rutas desde la raíz de src/ (./) -> usadas en main.jsx y App.jsx
      './components': path.resolve(__dirname, 'src/admin'),
      './pages': path.resolve(__dirname, 'src/admin'),
      './context': path.resolve(__dirname, 'src/admin'),
      './utils': path.resolve(__dirname, 'src/js'),
      './api': path.resolve(__dirname, 'src/js'),
      './hooks': path.resolve(__dirname, 'src/js'),
      './data': path.resolve(__dirname, 'src/js'),
    },
  },
});