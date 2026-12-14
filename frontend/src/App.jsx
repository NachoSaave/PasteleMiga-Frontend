import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

import Home from './pages/Home';
import Catalogo from './pages/Catalogo';
import Ofertas from './pages/Ofertas';
import ProductoDetalle from './pages/ProductoDetalle';
import CreaTuPedido from './pages/CreaTuPedido';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import { CompraExitosa, CompraFallida, ResultadoOnepay } from './pages/ResultadoCompra';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Perfil from './pages/Perfil';
import MisPedidos from './pages/MisPedidos';
import Nosotros from './pages/Nosotros';
import { Blog, BlogDetalle } from './pages/Blog';
import Contacto from './pages/Contacto';
import NotFound from './pages/NotFound';

import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import { OrdenDetalle, Ordenes } from './admin/Ordenes';
import { ProductoForm, ProductosCriticos, ProductosLista, ProductoVer } from './admin/Productos';
import Categorias from './admin/Categorias';
import { UsuarioEditor, UsuariosLista, UsuarioVer } from './admin/Usuarios';
import Mensajes from './admin/Mensajes';
import Reportes from './admin/Reportes';

const STAFF = ['ADMIN', 'VENDEDOR'];
const SOLO_ADMIN = ['ADMIN'];

function AdminHome() {
  const { usuario } = useAuth();
  return usuario.rol === 'ADMIN' ? <Dashboard /> : <Navigate to="/admin/ordenes" replace />;
}

function AdminPerfil() {
  return (
    <>
      <div className="admin-top"><h1>Mi perfil</h1></div>
      <Perfil enPanel />
    </>
  );
}

const soloAdmin = (el) => <ProtectedRoute roles={SOLO_ADMIN}>{el}</ProtectedRoute>;

export default function App() {
  const { usuario } = useAuth();
  return (
    <Routes>
      {/* Tienda pública */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="catalogo" element={<Catalogo />} />
        <Route path="ofertas" element={<Ofertas />} />
        <Route path="producto/:id" element={<ProductoDetalle />} />
        <Route path="crea-tu-pedido" element={<CreaTuPedido />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="compra/exitosa" element={<CompraExitosa />} />
        <Route path="compra/fallida" element={<CompraFallida />} />
        <Route path="compra/onepay" element={<ResultadoOnepay />} />
        <Route path="login" element={usuario ? <Navigate to="/" replace /> : <Login />} />
        <Route path="registro" element={usuario ? <Navigate to="/" replace /> : <Registro />} />
        <Route path="nosotros" element={<Nosotros />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogDetalle />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
        <Route path="mis-pedidos" element={<ProtectedRoute><MisPedidos /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Panel administrativo (ADMIN y VENDEDOR; cada ruta filtra por rol) */}
      <Route path="admin" element={<ProtectedRoute roles={STAFF}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminHome />} />
        <Route path="ordenes" element={<Ordenes />} />
        <Route path="ordenes/:id" element={<OrdenDetalle />} />
        <Route path="productos" element={<ProductosLista />} />
        <Route path="productos/criticos" element={<ProductosCriticos />} />
        <Route path="productos/nuevo" element={soloAdmin(<ProductoForm />)} />
        <Route path="productos/:id" element={<ProductoVer />} />
        <Route path="productos/:id/editar" element={soloAdmin(<ProductoForm />)} />
        <Route path="categorias" element={soloAdmin(<Categorias />)} />
        <Route path="usuarios" element={soloAdmin(<UsuariosLista />)} />
        <Route path="usuarios/nuevo" element={soloAdmin(<UsuarioEditor />)} />
        <Route path="usuarios/:id" element={soloAdmin(<UsuarioVer />)} />
        <Route path="usuarios/:id/editar" element={soloAdmin(<UsuarioEditor />)} />
        <Route path="mensajes" element={soloAdmin(<Mensajes />)} />
        <Route path="reportes" element={soloAdmin(<Reportes />)} />
        <Route path="perfil" element={soloAdmin(<AdminPerfil />)} />
      </Route>
    </Routes>
  );
}
