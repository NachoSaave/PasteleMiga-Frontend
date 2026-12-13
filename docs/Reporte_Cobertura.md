# Reporte de Cobertura y Pruebas Unitarias — PasteleMiga

## 1. Pruebas Unitarias de Frontend (Karma + Jasmine)
Comando ejecutado: `npm test` (desde `frontend/`).

### Suites cubiertas (`src/__tests__/`)
- `pricing.spec.jsx`: Cálculo de precios por porciones, mensaje personalizado, envío gratis y códigos de descuento.
- `validators.spec.jsx`: Validación de RUN chileno, dominios de correo permitidos, contraseñas, longitudes y números.
- `components.spec.jsx`: Renderizado condicional de `ProductCard`, `ErrorMessage`, `FormField`, `FilterPills`, `QtyStepper` y filtros de `Catalogo`.
- `cartAndTracking.spec.jsx`: Vaciado automático de carrito al cerrar sesión o cambiar de usuario, barra de seguimiento de pedidos (`SeguimientoBarra`), acciones de tabla admin de tortas y normalización de DTOs del backend.
- `formsAndAuth.spec.jsx`: Validación, envío y navegación de los formularios `Login`, `Registro`, `Contacto`, `Checkout`, rutas protegidas (`ProtectedRoute`), vista `MisPedidos`, CRUD de tortas (`ProductoForm`, `ProductosLista`) y video embebido en `Nosotros`.

### Resultado de ejecución y cobertura (Istanbul / `karma-coverage`)
- **Statements**: `70.56%` (`604/856`)
- **Branches**: `64.9%` (`468/721`)
- **Functions**: `64.42%` (`192/298`)
- **Lines**: `72.86%` (`521/715`)
- Reporte HTML detallado generado en `frontend/coverage/html/index.html` y `frontend/coverage/lcov.info`.

## 2. Pruebas Unitarias de Backend (JUnit 5 + Mockito)
Comando ejecutado: `.\mvnw.cmd test -Dtest="*ServiceTest"` (desde `backendMiga/`).

### Suites cubiertas (`src/test/java/com/example/backendMiga/service/`)
- `JwtServiceTest` (2 tests): Generación y validación de access token / refresh token y rechazo de tokens alterados o inválidos.
- `AuthServiceTest` (3 tests): Login exitoso con emisión de JWT + refresh token, rechazo por clave inválida o cuenta inactiva, y renovación de token con `refresh`.
- `ProductoServiceTest` (3 tests): Creación de torta, validación de precio de oferta y borrado lógico (`activo = false`).
- `BoletaServiceTest` (2 tests): Descuento de stock al comprar y restauración de stock + bloqueo de cambios al rechazar una boleta.

### Resultado de ejecución
- **Tests ejecutados**: `10`, **Fallidos**: `0`, **Errores**: `0`, **Omitidos**: `0` (`BUILD SUCCESS`).
