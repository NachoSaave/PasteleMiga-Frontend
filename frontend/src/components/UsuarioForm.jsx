import { useMemo, useState } from 'react';
import FormField from './FormField';
import { ErrorMessage } from './Feedback';
import { useForm } from '../hooks/useForm';
import { REGIONES, comunasDe } from '../data/regiones';
import { mensajeError } from '../api/client';
import {
  normalizarRun, validarCorreo, validarFechaPasada, validarPassword, validarRun, validarTexto,
} from '../utils/validators';

export const USUARIO_VACIO = {
  run: '', nombre: '', apellidos: '', correo: '', fechaNacimiento: '', rol: 'CLIENTE',
  region: '', comuna: '', direccion: '', password: '', confirmar: '',
};

/**
 * Formulario de usuario reutilizado en: registro público, mantenedor del admin y "mi perfil".
 * - mostrarRol: solo el administrador puede elegir el tipo de usuario.
 * - passwordOpcional: al editar, la contraseña se puede dejar vacía para no cambiarla.
 */
export default function UsuarioForm({ inicial = USUARIO_VACIO, onSubmit, submitLabel = 'Guardar', mostrarRol = false, passwordOpcional = false, pedirConfirmacion = true }) {
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  const reglas = useMemo(
    () => ({
      run: validarRun,
      nombre: (v) => validarTexto(v, { requerido: true, max: 50, etiqueta: 'El nombre' }),
      apellidos: (v) => validarTexto(v, { requerido: true, max: 100, etiqueta: 'Los apellidos' }),
      correo: (v) => validarCorreo(v),
      fechaNacimiento: validarFechaPasada,
      region: (v) => (!v ? 'Elige una región' : ''),
      comuna: (v) => (!v ? 'Elige una comuna' : ''),
      direccion: (v) => validarTexto(v, { requerido: true, max: 300, etiqueta: 'La dirección' }),
      password: (v) => validarPassword(v, { requerido: !passwordOpcional }),
      confirmar: (v, todos) => (pedirConfirmacion && (todos.password || !passwordOpcional) && v !== todos.password ? 'Las contraseñas no coinciden' : ''),
    }),
    [passwordOpcional, pedirConfirmacion],
  );

  const form = useForm({ ...USUARIO_VACIO, ...inicial, password: '', confirmar: '' }, reglas);
  const { valores: v, onChange, onBlur, errorDe, estadoDe, setCampo } = form;
  const campo = (name) => ({ name, value: v[name] ?? '', onChange, onBlur, error: errorDe(name), estado: estadoDe(name) });

  const enviar = async (e) => {
    e.preventDefault();
    setErrorApi('');
    if (!form.validarTodo()) return;
    setEnviando(true);
    try {
      await onSubmit({
        run: normalizarRun(v.run),
        nombre: v.nombre.trim(),
        apellidos: v.apellidos.trim(),
        correo: v.correo.trim().toLowerCase(),
        fechaNacimiento: v.fechaNacimiento || null,
        rol: v.rol,
        region: v.region,
        comuna: v.comuna,
        direccion: v.direccion.trim(),
        password: v.password || null,
      });
    } catch (err) {
      setErrorApi(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} noValidate>
      <div className="row g-3">
        <div className="col-md-6">
          <FormField label="RUN *" placeholder="19011022K" maxLength={12} {...campo('run')} hint="Sin puntos ni guion" />
        </div>
        <div className="col-md-6">
          <FormField label="Fecha de nacimiento (opcional)" type="date" {...campo('fechaNacimiento')} />
        </div>
        <div className="col-md-6">
          <FormField label="Nombre *" autoComplete="given-name" {...campo('nombre')} />
        </div>
        <div className="col-md-6">
          <FormField label="Apellidos *" autoComplete="family-name" {...campo('apellidos')} />
        </div>
        <div className={mostrarRol ? 'col-md-6' : 'col-12'}>
          <FormField label="Correo *" type="email" autoComplete="email" {...campo('correo')} hint="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com" />
        </div>
        {mostrarRol && (
          <div className="col-md-6">
            <FormField label="Tipo de usuario *" as="select" {...campo('rol')}>
              <option value="ADMIN">Administrador</option>
              <option value="VENDEDOR">Vendedor</option>
              <option value="CLIENTE">Cliente</option>
            </FormField>
          </div>
        )}
        <div className="col-md-6">
          <FormField label="Región *" as="select" {...campo('region')} onChange={(e) => { onChange(e); setCampo('comuna', ''); }}>
            <option value="">Selecciona una región…</option>
            {REGIONES.map((r) => (
              <option key={r.nombre}>{r.nombre}</option>
            ))}
          </FormField>
        </div>
        <div className="col-md-6">
          <FormField label="Comuna *" as="select" {...campo('comuna')} disabled={!v.region}>
            <option value="">{v.region ? 'Selecciona una comuna…' : 'Primero elige la región'}</option>
            {comunasDe(v.region).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </FormField>
        </div>
        <div className="col-12">
          <FormField label="Dirección *" autoComplete="street-address" maxLength={300} {...campo('direccion')} />
        </div>
        <div className="col-md-6">
          <FormField
            label={passwordOpcional ? 'Nueva contraseña (opcional)' : 'Contraseña *'}
            type="password"
            autoComplete="new-password"
            {...campo('password')}
            hint="Entre 4 y 10 caracteres"
          />
        </div>
        {pedirConfirmacion && (
          <div className="col-md-6">
            <FormField label="Repite la contraseña" type="password" autoComplete="new-password" {...campo('confirmar')} />
          </div>
        )}
      </div>
      <div className="mt-2">
        <ErrorMessage mensaje={errorApi} />
      </div>
      <button type="submit" className="btn-miga mt-3" disabled={enviando}>
        {enviando ? 'Guardando…' : submitLabel}
      </button>
    </form>
  );
}
