import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import UsuarioForm from '../components/UsuarioForm';
import Breadcrumb from '../components/Breadcrumb';
import { ROLES } from '../utils/format';

/** Perfil del usuario autenticado. Se usa en la tienda y en el panel (admin). */
export default function Perfil({ enPanel = false }) {
  const { usuario, refrescar } = useAuth();
  const toast = useToast();

  const guardar = async (datos) => {
    const u = await authApi.actualizarPerfil(datos, usuario.id);
    refrescar(u);
    toast('Perfil actualizado');
  };

  const contenido = (
    <div className="form-card">
      <p className="small-note">Tipo de usuario: {ROLES[usuario.rol]}</p>
      <UsuarioForm inicial={{ ...usuario, fechaNacimiento: usuario.fechaNacimiento || '' }} onSubmit={guardar} submitLabel="Guardar cambios" passwordOpcional />
    </div>
  );

  if (enPanel) return contenido;
  return (
    <section className="container-xl page-head pb-5 mb-4" style={{ maxWidth: 860 }}>
      <Breadcrumb items={[{ label: 'Mi perfil' }]} />
      <h1 className="h-page mb-4">Mi perfil.</h1>
      {contenido}
    </section>
  );
}
