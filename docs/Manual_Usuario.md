# Manual de Usuario — PasteleMiga

## 1. Requisitos previos y ejecución
### Backend (`backendMiga`)
1. Configurar las variables de entorno usando `.env.example` como guía (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `GOOGLE_CLIENT_ID`, `JWT_SECRET`).
2. Ejecutar `./mvnw.cmd spring-boot:run` (puerto por defecto `8080`).
3. Documentación interactiva Swagger disponible en `http://localhost:8080/swagger-ui.html`.

### Frontend (`frontend`)
1. Copiar `frontend/.env.example` a `frontend/.env` y ajustar `VITE_API_URL` y `VITE_GOOGLE_CLIENT_ID`.
2. Ejecutar `npm install` y luego `npm run dev` (disponible en `http://localhost:5173`).

### Cuentas de prueba precargadas
- **Administrador**: `admin@duoc.cl` / `admin123`
- **Vendedor**: `vendedor@duoc.cl` / `vende123`
- **Cliente**: `cliente@gmail.com` / `cliente1`

## 2. Uso de la tienda (Cliente / Invitado)
1. **Explorar tortas**: En **Catálogo** u **Ofertas** se pueden filtrar productos por categoría, buscar por nombre y agregar al carrito con `+` o desde el detalle del producto.
2. **Personalizar una torta**: En **Crea tu pedido** se elige sabor, cantidad de porciones, acabado, mensaje personalizado y fecha de entrega.
3. **Carrito y cambio de sesión**: En **Carrito** se ajustan cantidades, modalidad de entrega (domicilio o retiro en tienda) y código de descuento (`MIGA10`, `DULCE15`). Al cerrar sesión o iniciar sesión con otro usuario, el carrito se vacía automáticamente.
4. **Checkout**: Al confirmar la compra, si hay sesión iniciada los datos personales se autocompletan. Las tarjetas terminadas en `0000` simulan rechazo de pago.
5. **Seguimiento de pedidos**: En el menú de usuario → **Mis pedidos**, el cliente visualiza cada compra con una barra de progreso (`Pagada` → `En preparación` → `Entregada`) que se actualiza automáticamente.

## 3. Panel de administración (`/admin`)
1. Al ingresar con una cuenta `ADMIN`, se muestra el **Dashboard** con KPIs, gráfico de ventas de los últimos 7 días, alertas de stock crítico y últimas órdenes.
2. **Gestión de tortas (`/admin/productos`)**:
   - **Agregar**: Botón **+ Nuevo producto**, completar código, nombre, precio, precio oferta (opcional), stock, stock crítico, categoría, imagen y opciones de personalización.
   - **Modificar**: Clic en **Editar** en cualquier fila de la tabla para actualizar precios, stock o detalles.
   - **Eliminar**: Clic en **Eliminar** (realiza borrado lógico para ocultar el producto de la tienda sin perder historial de boletas).
3. **Órdenes (`/admin/ordenes`)**: El administrador puede revisar cada boleta y actualizar su estado (`PAGADA`, `EN_PREPARACION`, `ENTREGADA` o `RECHAZADA`).
