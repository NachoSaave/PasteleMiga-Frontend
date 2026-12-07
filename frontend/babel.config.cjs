// Usado solo por Karma/webpack para las pruebas (Vite usa su propio pipeline).
module.exports = (api) => {
  const isTest = api.env('test');
  return {
    presets: [
      ['@babel/preset-env', { targets: { chrome: '100' } }],
      ['@babel/preset-react', { runtime: 'automatic' }],
    ],
    plugins: isTest ? [['istanbul', { exclude: ['src/__tests__/**'] }]] : [],
  };
};
