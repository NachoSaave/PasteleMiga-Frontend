import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Brand from '../components/Brand';
import { ROLES } from '../utils/format';

/** Menú por rol: el vendedor solo ve productos y órdenes (pauta: "todos los demás accesos no deben aparecer"). */
export const MENU = [
  { grupo: 'General', items: [{ to: '/admin', label: 'Dashboard', end: true, roles: ['ADMIN'] }] },
  { grupo: 'Ventas', items: [{ to: '/admin/ordenes', label: 'Órdenes / Boletas', roles: ['ADMIN', 'VENDEDOR'] }] },
  {
    grupo: 'Catálogo',
    items: [
      { to: '/admin/productos', label: 'Productos', end: true, roles: ['ADMIN', 'VENDEDOR'] },
      { to: '/admin/productos/criticos', label: 'Stock crítico', roles: ['ADMIN', 'VENDEDOR'] },
      { to: '/admin/categorias', label: 'Categorías', roles: ['ADMIN'] },
    ],
  },
  {
    grupo: 'Personas',
    items: [
      { to: '/admin/usuarios', label: 'Usuarios', roles: ['ADMIN'] },
      { to: '/admin/mensajes', label: 'Mensajes', roles: ['ADMIN'] },
    ],
  },
  {
    grupo: 'Análisis',
    items: [
      { to: '/admin/reportes', label: 'Reportes', roles: ['ADMIN'] },
      { to: '/admin/perfil', label: 'Mi perfil', roles: ['ADMIN'] },
    ],
  },
];

export const menuParaRol = (rol) =>
  MENU.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(rol)) })).filter((g) => g.items.length);

export default function AdminLayout() {
  const { usuario, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setAbierto(false);
  }, [pathname]);

  return (
    <div className="admin-shell">
      <aside className={`admin-side ${abierto ? 'open' : ''}`}>
        <Brand to={usuario.rol === 'ADMIN' ? '/admin' : '/admin/ordenes'} />
        {menuParaRol(usuario.rol).map((g) => (
          <div key={g.grupo}>
            <div className="group">{g.grupo}</div>
            {g.items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end}>
                {i.label}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="group">Sesión</div>
        <Link to="/">Ver la tienda ↗</Link>
        <a href="#salir" onClick={(e) => { e.preventDefault(); logout(); navigate('/'); }}>
          Cerrar sesión
        </a>
      </aside>
      <div className="admin-main">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <button type="button" className="btn-ghost admin-mobile-toggle" onClick={() => setAbierto((v) => !v)}>☰ Menú</button>
          <span className="small-note ms-auto">
            {usuario.nombre} {usuario.apellidos} · {ROLES[usuario.rol]}
          </span>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
