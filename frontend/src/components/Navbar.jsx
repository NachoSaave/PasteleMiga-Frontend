import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Brand from './Brand';

const LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/ofertas', label: 'Ofertas' },
  { to: '/crea-tu-pedido', label: 'Crea tu pedido' },
  { to: '/blog', label: 'Blog' },
];

export default function Navbar() {
  const { resumen } = useCart();
  const { usuario, esStaff, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [menuUser, setMenuUser] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    setAbierto(false);
    setMenuUser(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuUser(false);
    window.addEventListener('scroll', onScroll);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick);
    };
  }, []);

  const salir = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
      <nav className="container-xl inner position-relative" aria-label="Navegación principal">
        <Brand />
        <ul className={`nav-links ${abierto ? 'open' : ''}`}>
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="nav-right">
          {usuario ? (
            <div className="user-menu" ref={menuRef}>
              <button type="button" onClick={() => setMenuUser((v) => !v)} aria-expanded={menuUser}>
                Hola, {usuario.nombre} ▾
              </button>
              {menuUser && (
                <div className="dropdown">
                  {esStaff && <Link to="/admin">Panel de administración</Link>}
                  <Link to="/mis-pedidos">Mis pedidos</Link>
                  <Link to="/perfil">Mi perfil</Link>
                  <button type="button" onClick={salir}>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/login">Ingresar</NavLink>
          )}
          <NavLink to="/carrito" aria-label={`Carrito con ${resumen.unidades} unidades`}>
            Carrito ({resumen.unidades})
          </NavLink>
          <button type="button" className="nav-toggle" onClick={() => setAbierto((v) => !v)} aria-label="Abrir menú">
            ☰
          </button>
        </div>
      </nav>
    </header>
  );
}
