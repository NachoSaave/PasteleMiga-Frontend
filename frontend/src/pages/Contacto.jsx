import { useState } from 'react';
import { contactoApi } from '../api/services';
import { mensajeError } from '../api/client';
import { useForm } from '../hooks/useForm';
import Breadcrumb from '../components/Breadcrumb';
import FormField from '../components/FormField';
import { ErrorMessage } from '../components/Feedback';
import { validarCorreo, validarTexto } from '../utils/validators';

export const REGLAS_CONTACTO = {
  nombre: (v) => validarTexto(v, { requerido: true, max: 100, etiqueta: 'El nombre' }),
  correo: (v) => validarCorreo(v, { requerido: false }),
  comentario: (v) => validarTexto(v, { requerido: true, max: 500, etiqueta: 'El comentario' }),
};

export default function Contacto() {
  const form = useForm({ nombre: '', correo: '', comentario: '' }, REGLAS_CONTACTO);
  const { valores, onChange, onBlur, errorDe, estadoDe } = form;
  const [enviado, setEnviado] = useState(false);
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setErrorApi('');
    if (!form.validarTodo()) return;
    setEnviando(true);
    try {
      await contactoApi.enviar({ ...valores, correo: valores.correo.trim() || null });
      setEnviado(true);
      form.reset();
    } catch (err) {
      setErrorApi(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  const campo = (name) => ({ name, value: valores[name], onChange, onBlur, error: errorDe(name), estado: estadoDe(name) });

  return (
    <section className="container-xl page-head pb-5 mb-4">
      <Breadcrumb items={[{ label: 'Contacto' }]} />
      <div className="row g-5">
        <div className="col-lg-5">
          <h1 className="h-page">Hola, hablemos.</h1>
          <p className="muted">¿Una duda, una alergia, una idea loca para una tarta? Escríbenos y te respondemos en menos de 24 h.</p>
          <div className="info-sage mt-4">
            <h3>Obrador Miga</h3>
            Av. Providencia 1234, Providencia
            <br />
            Martes a domingo · 8:00 a 20:00
            <br />
            hola@miga.cl
          </div>
        </div>
        <div className="col-lg-7">
          <div className="form-card">
            {enviado && (
              <div className="banner-ok mb-3" role="status">
                ¡Gracias! Recibimos tu mensaje y te escribiremos pronto.
              </div>
            )}
            <form onSubmit={enviar} noValidate>
              <FormField label="Nombre *" {...campo('nombre')} />
              <FormField label="Correo" type="email" {...campo('correo')} hint="Opcional. Solo @duoc.cl, @profesor.duoc.cl o @gmail.com" />
              <FormField label="Comentario *" as="textarea" {...campo('comentario')} hint={`${valores.comentario.length} / 500 caracteres`} />
              <ErrorMessage mensaje={errorApi} />
              <button type="submit" className="btn-miga mt-2" disabled={enviando}>
                {enviando ? 'Enviando…' : 'Enviar mensaje'} <span className="arrow">↗</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
