import { useState } from 'react';
import { Link } from 'react-router-dom';
import { validarCorreo } from '../utils/validators';

export default function Footer() {
  const [correo, setCorreo] = useState('');
  const [estado, setEstado] = useState({ tipo: '', msg: '' });

  const suscribir = (e) => {
    e.preventDefault();
    const err = validarCorreo(correo);
    if (err) return setEstado({ tipo: 'err', msg: err });
    setEstado({ tipo: 'ok', msg: '¡Apuntada/o! Pronto te llegará algo dulce.' });
    setCorreo('');
  };

  return (
    <footer className="site-footer">
      <div className="container-xl">
        <div className="row g-5">
          <div className="col-lg-6">
            <h2>Una carta con sabor a domingo.</h2>
            <p className="mb-0" style={{ fontSize: '.84rem' }}>
              Novedades, recetas y algún que otro capricho. Sin empalagar.
            </p>
            <form className="newsletter" onSubmit={suscribir} noValidate>
              <input
                type="email"
                placeholder="Tu correo electrónico"
                aria-label="Tu correo electrónico"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
              />
              <button type="submit">
                Me apunto <span className="arrow">↗</span>
              </button>
            </form>
            {estado.msg && (
              <p className="mt-2 mb-0" style={{ fontSize: '.76rem', color: estado.tipo === 'ok' ? '#dfe8d3' : '#f6c9c4' }}>
                {estado.msg}
              </p>
            )}
          </div>
          <div className="col-6 col-lg-3">
            <div className="col-title">La tienda</div>
            <ul>
              <li><Link to="/catalogo">Catálogo</Link></li>
              <li><Link to="/ofertas">Ofertas</Link></li>
              <li><Link to="/crea-tu-pedido">Crea tu pedido</Link></li>
              <li><Link to="/carrito">Carrito</Link></li>
            </ul>
          </div>
          <div className="col-6 col-lg-3">
            <div className="col-title">¿Te ayudamos?</div>
            <ul>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/blog">Blog y curiosidades</Link></li>
              <li><Link to="/contacto">Hola, hablemos</Link></li>
              <li><Link to="/mis-pedidos">Mis pedidos</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="word">miga.</span>
          <span>Hecho con las manos. Y con el corazón.</span>
          <span className="ms-lg-auto">© 2026 Miga</span>
          <span className="legal">
            <a href="#privacidad">Privacidad</a>
            <a href="#cookies">Cookies</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
