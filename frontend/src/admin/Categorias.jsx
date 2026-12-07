import { useState } from 'react';
import { categoriasApi, productosApi } from '../api/services';
import { mensajeError } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { useToast } from '../context/ToastContext';
import FormField from '../components/FormField';
import { ErrorMessage, Loader } from '../components/Feedback';
import { validarTexto } from '../utils/validators';

/** Lista + formulario (nuevo / editar) de categorías en una sola vista. */
export default function Categorias() {
  const toast = useToast();
  const { data, loading, error, recargar } = useAsync(() => Promise.all([categoriasApi.listar(), productosApi.listar()]), []);
  const [editando, setEditando] = useState(null); // null = nueva
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tocado, setTocado] = useState(false);
  const [err, setErr] = useState('');

  const errNombre = validarTexto(nombre, { requerido: true, max: 60, etiqueta: 'El nombre' });

  const limpiar = () => { setEditando(null); setNombre(''); setDescripcion(''); setTocado(false); setErr(''); };
  const editar = (c) => { setEditando(c); setNombre(c.nombre); setDescripcion(c.descripcion || ''); setTocado(false); setErr(''); };

  const guardar = async (e) => {
    e.preventDefault();
    setTocado(true);
    if (errNombre) return;
    try {
      if (editando) await categoriasApi.actualizar(editando.id, { nombre, descripcion });
      else await categoriasApi.crear({ nombre, descripcion });
      toast(editando ? 'Categoría actualizada' : 'Categoría creada');
      limpiar();
      recargar();
    } catch (e2) {
      setErr(mensajeError(e2));
    }
  };

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    try {
      await categoriasApi.eliminar(c.id);
      toast('Categoría eliminada');
      recargar();
    } catch (e2) {
      setErr(mensajeError(e2));
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorMessage mensaje={error} />;
  const [categorias, productos] = data;
  const conteo = (id) => productos.filter((p) => p.categoria?.id === id).length;

  return (
    <>
      <div className="admin-top"><h1>Categorías</h1></div>
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="admin-card p-0 overflow-auto">
            <table className="table-miga">
              <thead><tr><th>Nombre</th><th>Descripción</th><th className="num">Productos</th><th /></tr></thead>
              <tbody>
                {categorias.map((c) => (
                  <tr key={c.id}>
                    <td>{c.nombre}</td>
                    <td className="small-note">{c.descripcion}</td>
                    <td className="num">{conteo(c.id)}</td>
                    <td className="num" style={{ whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn-link-miga me-3" onClick={() => editar(c)}>Editar</button>
                      <button type="button" className="btn-link-miga danger" onClick={() => eliminar(c)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="col-lg-5">
          <form className="admin-card" onSubmit={guardar} noValidate>
            <h2 style={{ fontSize: '1.6rem' }}>{editando ? `Editar "${editando.nombre}"` : 'Nueva categoría'}</h2>
            <FormField label="Nombre *" name="nombre" value={nombre} maxLength={60}
              onChange={(e) => { setNombre(e.target.value); setTocado(true); }}
              error={tocado ? errNombre : ''} estado={tocado ? (errNombre ? 'invalid' : 'valid') : ''} />
            <FormField label="Descripción" name="descripcion" as="textarea" value={descripcion} maxLength={255} onChange={(e) => setDescripcion(e.target.value)} />
            <ErrorMessage mensaje={err} />
            <div className="d-flex gap-2 mt-2">
              <button type="submit" className="btn-miga">{editando ? 'Guardar cambios' : 'Crear categoría'}</button>
              {editando && <button type="button" className="btn-ghost" onClick={limpiar}>Cancelar</button>}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
