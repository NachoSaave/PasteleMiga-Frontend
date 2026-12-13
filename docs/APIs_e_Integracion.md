# Documentación de APIs e Integración — PasteleMiga

## 1. Arquitectura de integración
- **Base URL Backend**: `http://localhost:8080/api/v1` (configurable en frontend vía `VITE_API_URL`).
- **Swagger UI**: `http://localhost:8080/swagger-ui.html` · Especificación OpenAPI JSON: `http://localhost:8080/v3/api-docs`.
- **Autenticación**: Bearer JWT (`Authorization: Bearer <token>`). El interceptor de Axios (`src/api/client.js`) adjunta el token en cada petición y, ante una respuesta `401`, intenta renovarlo automáticamente llamando a `POST /api/v1/auth/refresh` con `miga_refresh_token`.

## 2. Endpoints principales

### Autenticación (`/api/v1/auth`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/login` | Público | Autentica correo/clave y devuelve `token`, `refreshToken` y `usuario` |
| POST | `/registro` | Público | Crea usuario `CLIENTE` y devuelve tokens JWT + `usuario` |
| POST | `/google` | Público | Valida ID token de Google y devuelve tokens JWT + `usuario` |
| POST | `/refresh` | Público | Renueva `token` y `refreshToken` usando un `refreshToken` válido |
| GET | `/me` | Autenticado | Obtiene el perfil del usuario autenticado |
| PUT | `/me` | Autenticado | Actualiza datos personales conservando el rol del usuario |

### Productos / Tortas (`/api/v1/productos`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/` | Público | Lista productos activos (opcional `?buscar=`) |
| GET | `/ofertas` | Público | Lista productos activos en oferta |
| GET | `/categoria/{categoriaId}` | Público | Lista productos activos por categoría |
| GET | `/{id}` | Público | Obtiene detalle de un producto |
| GET | `/admin` | `ADMIN`, `VENDEDOR` | Lista todos los productos (incluidos desactivados) |
| GET | `/stock-critico` | `ADMIN`, `VENDEDOR` | Lista productos activos bajo o igual a su stock crítico |
| POST | `/` | `ADMIN` | Crea un nuevo producto / torta |
| PUT | `/{id}` | `ADMIN` | Modifica un producto existente |
| PATCH | `/{id}/reactivar` | `ADMIN` | Reactiva un producto desactivado |
| DELETE | `/{id}` | `ADMIN` | Borrado lógico (`activo = false`) |

### Categorías (`/api/v1/categorias`)
- `GET /`, `GET /{id}`: Público.
- `POST /`, `PUT /{id}`, `DELETE /{id}`: `ADMIN`.

### Boletas y seguimiento (`/api/v1/boletas`)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/` | Público / Autenticado | Procesa checkout, descuenta stock y crea boleta `PAGADA` |
| GET | `/mis-compras` | Autenticado | Lista las boletas del usuario autenticado por JWT |
| GET | `/` | `ADMIN`, `VENDEDOR` | Lista todas las boletas ordenadas por fecha descendente |
| GET | `/{id}` | `ADMIN`, `VENDEDOR` o dueño | Obtiene el detalle de una boleta |
| PUT | `/{id}/estado` | `ADMIN` | Cambia estado (`PAGADA`, `EN_PREPARACION`, `ENTREGADA`, `RECHAZADA`) |

### Usuarios (`/api/v1/usuarios`) — Solo `ADMIN`
- `GET /`, `GET /{id}`, `GET /{id}/boletas`, `POST /`, `PUT /{id}`, `DELETE /{id}`, `PATCH /{id}/reactivar`.

### Contacto (`/api/v1/contacto`)
- `POST /`: Público.
- `GET /`, `PATCH /{id}/leido`: Solo `ADMIN`.
