// Pruebas unitarias de componentes React con Jasmine + Karma.
process.env.BABEL_ENV = 'test';

module.exports = function (config) {
  config.set({
    frameworks: ['jasmine', 'webpack'],
    files: [{ pattern: 'src/__tests__/**/*.spec.jsx', watched: false }],
    preprocessors: { 'src/__tests__/**/*.spec.jsx': ['webpack'] },
    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      resolve: {
        extensions: ['.js', '.jsx'],
      },
      module: {
        rules: [
          { test: /\.m?js$/, resolve: { fullySpecified: false } },
          { test: /\.jsx?$/, exclude: /node_modules/, use: 'babel-loader' },
          { test: /\.css$/, use: ['style-loader', 'css-loader'] },
        ],
      },
      plugins: [
        // import.meta.env no existe en webpack: lo definimos para api/client.js
        new (require('webpack').DefinePlugin)({ 'import.meta.env': JSON.stringify({ VITE_API_URL: 'http://localhost:8080/api/v1' }) }),
      ],
    },
    reporters: ['progress', 'kjhtml', 'coverage'],
    coverageReporter: {
      dir: 'coverage/',
      reporters: [{ type: 'html', subdir: 'html' }, { type: 'text-summary' }, { type: 'lcovonly', subdir: '.' }],
    },
    browsers: ['ChromeHeadless'],
    singleRun: false,
    client: { clearContext: false },
  });
};