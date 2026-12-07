import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import UsuarioForm from '../components/UsuarioForm';

export default function Registro() {
  const { registro } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const crear = async (datos) => {
    const u = await registro(datos);
    toast(`¡Bienvenida/o, ${u.nombre}!`);
    navigate('/');
  };

  return (
    <section className="container-xl py-5 my-2">
      <div className="auth-wrap wide">
        <div className="form-card">
          <span className="eyebrow">Crea tu cuenta</span>
          <h1 className="h-section mt-2">Únete a la familia Miga.</h1>
          <p className="muted mb-4" style={{ fontSize: '.86rem' }}>
            Guarda tus datos de entrega y sigue tus pedidos desde un solo lugar.
          </p>
          <UsuarioForm onSubmit={crear} submitLabel="Crear mi cuenta" />
          <p className="mt-4 mb-0" style={{ fontSize: '.86rem' }}>
            ¿Ya tienes cuenta? <Link to="/login" style={{ textDecoration: 'underline' }}>Inicia sesión</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
