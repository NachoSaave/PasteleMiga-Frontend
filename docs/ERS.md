# Especificación de Requisitos de Software (ERS) — PasteleMiga

## 1. Propósito del sistema
Aplicación web fullstack para la pastelería artesanal **Miga** (`PasteleMiga`), compuesta por un frontend SPA en React + Vite y una API REST en Spring Boot + MySQL. Permite a los clientes explorar el catálogo de tortas y productos de pastelería, personalizar pedidos, comprar mediante carrito/checkout, hacer seguimiento en tiempo real de sus pedidos y, a los administradores/vendedores, gestionar órdenes, catálogo de tortas, categorías, usuarios y métricas.

## 2. Actores y roles
- **Invitado**: Navega catálogo, ofertas, blog, nosotros, contacto, agrega productos al carrito y realiza compras como invitado.
- **CLIENTE**: Todo lo del invitado más registro/login (correo o Google), autocompletado en checkout, historial y seguimiento de pedidos (`/mis-pedidos`) y edición de perfil (`/perfil`).
- **VENDEDOR**: Acceso al panel administrativo para consultar órdenes/boletas, productos y alertas de stock crítico.
- **ADMIN**: Acceso total al dashboard de métricas, CRUD de tortas/productos, categorías, usuarios, mensajes de contacto, reportes y cambio de estado de órdenes.

## 3. Requisitos funcionales principales
- **RF-01 Autenticación y autorización JWT**: Login con correo/contraseña, registro público (`CLIENTE`), Google Sign-In y renovación de sesión mediante `refreshToken`. Control de acceso por roles en backend (`SecurityConfig`) y rutas protegidas en frontend.
- **RF-02 Catálogo y ofertas**: Listado de productos activos, filtro por categoría o texto, productos en oferta y detalle de producto.
- **RF-03 Personalización de tortas**: Selección de sabor, porciones, acabado y mensaje personalizado con anticipación mínima de entrega.
- **RF-04 Carrito de compras con limpieza automática**: Agregar, ajustar cantidades respetando stock y límite por línea, eliminar ítems y vaciado automático al cerrar sesión o cambiar de usuario.
- **RF-05 Checkout y generación de boleta**: Validación de datos de entrega (despacho o retiro en tienda), cálculo y descuento transaccional de stock en backend.
- **RF-06 Seguimiento de pedidos**: Visualización de estado (`PAGADA` → `EN_PREPARACION` → `ENTREGADA`, o `RECHAZADA`) mediante barra de progreso en `/mis-pedidos`.
- **RF-07 Dashboard y reportes de administración**: KPIs de ventas, órdenes, ticket promedio, clientes, productos, stock crítico y ventas de los últimos 7 días.
- **RF-08 CRUD administrativo de tortas/productos**: Crear, visualizar, modificar, reactivar y eliminar (borrado lógico) productos desde `/admin/productos`.

## 4. Requisitos no funcionales
- **RNF-01 Seguridad**: Contraseñas cifradas con BCrypt, tokens JWT firmados con HMAC-SHA256 (`jjwt`), expiración y renovación con refresh token, y credenciales externalizadas en variables de entorno.
- **RNF-02 Documentación de API**: Endpoints documentados con OpenAPI 3 / Swagger UI (`springdoc-openapi-starter-webmvc-ui`).
- **RNF-03 Calidad y pruebas**: Pruebas unitarias en frontend (Karma + Jasmine) y pruebas de servicios en backend (JUnit 5 + Mockito).
- **RNF-04 Accesibilidad y semántica HTML**: Uso de etiquetas semánticas (`header`, `nav`, `main`, `section`, `article`, `footer`), atributos ARIA en formularios/seguimiento y video embebido accesible.
