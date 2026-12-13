import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';
import { mensajeError } from '../api/client';
import Brand from '../components/Brand';
import FormField from '../components/FormField';
import { ErrorMessage } from '../components/Feedback';
import { validarCorreo, validarPassword } from '../utils/validators';
import GoogleButton from '../components/GoogleButton';

const REGLAS = { correo: (v) => validarCorreo(v), password: (v) => validarPassword(v) };
const DEMO = [
  { rol: 'Administrador', correo: 'admin@duoc.cl', password: 'admin123' },
  { rol: 'Vendedor', correo: 'vendedor@duoc.cl', password: 'vende123' },
  { rol: 'Cliente', correo: 'cliente@gmail.com', password: 'cliente1' },
];

export default function Login() {
  const { login, loginGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);
  const form = useForm({ correo: '', password: '' }, REGLAS);
  const { valores, onChange, onBlur, errorDe, estadoDe } = form;

  const entrar = async (e) => {
    e.preventDefault();
    setErrorApi('');
    if (!form.validarTodo()) return;
    setEnviando(true);
    try {
      const u = await login(valores.correo.trim(), valores.password);
      const destino = location.state?.desde || (u.rol === 'CLIENTE' ? '/' : '/admin');
      navigate(destino, { replace: true });
    } catch (err) {
      setErrorApi(mensajeError(err, 'Correo o contraseña incorrectos'));
    } finally {
      setEnviando(false);
    }
  };

  const entrarConGoogle = async (credential) => {
  setErrorApi('');
  setEnviando(true);
  try {
    const u = await loginGoogle(credential);
    const destino = location.state?.desde || (u.rol === 'CLIENTE' ? '/' : '/admin');
    navigate(destino, { replace: true });
  } catch (err) {
    setErrorApi(mensajeError(err, 'No pudimos iniciar sesión con Google'));
  } finally {
    setEnviando(false);
  }
};

  return (
    <section className="container-xl py-5 my-3">
      <div className="auth-wrap">
        <div className="text-center mb-4">
          <Brand />
        </div>
        <div className="form-card">
          <h1 className="h-section text-center mb-1">Qué bueno verte.</h1>
          <p className="muted text-center mb-4" style={{ fontSize: '.86rem' }}>
            Inicia sesión para pedir más rápido y seguir tus pedidos.
          </p>
          <form onSubmit={entrar} noValidate>
            <FormField label="Correo" name="correo" type="email" autoComplete="email" value={valores.correo} onChange={onChange} onBlur={onBlur} error={errorDe('correo')} estado={estadoDe('correo')} />
            <FormField label="Contraseña" name="password" type="password" autoComplete="current-password" value={valores.password} onChange={onChange} onBlur={onBlur} error={errorDe('password')} estado={estadoDe('password')} />
            <ErrorMessage mensaje={errorApi} />
            <button type="submit" className="btn-miga block mt-3" disabled={enviando}>
              {enviando ? 'Entrando…' : 'Iniciar sesión'}
            </button>
          </form>
          <div className="auth-divider"><span>o</span></div>
          <GoogleButton onCredential={entrarConGoogle} onError={setErrorApi} />
          <p className="text-center mt-4 mb-0" style={{ fontSize: '.86rem' }}>
            ¿Aún no tienes cuenta? <Link to="/registro" style={{ textDecoration: 'underline' }}>Regístrate</Link>
          </p>
        </div>
        <div className="demo-accounts mt-3">
          Cuentas de prueba:{' '}
          {DEMO.map((d, i) => (
            <span key={d.correo}>
              {i > 0 && ' · '}
              <button type="button" onClick={() => { form.setCampo('correo', d.correo); form.setCampo('password', d.password); }}>
                {d.rol}
              </button>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
