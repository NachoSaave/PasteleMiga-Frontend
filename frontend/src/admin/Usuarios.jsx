import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { usuariosApi } from '../api/services';
import { mensajeError } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { useToast } from '../context/ToastContext';
import UsuarioForm from '../components/UsuarioForm';
import FilterPills from '../components/FilterPills';
import { ErrorMessage, Loader, StatusBadge } from '../components/Feedback';
import { ESTADOS, ROLES, formatFecha, formatFechaHora, formatPrecio } from '../utils/format';

export function UsuariosLista() {
  const toast = useToast();
  const { data, loading, error, recargar } = useAsync(() => usuariosApi.listar(), []);
  const [rol, setRol] = useState('todos');
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  const accion = async (u) => {
    setErr('');
    try {
      if (u.activo) {
        if (!window.confirm(`¿Desactivar a ${u.nombre} ${u.apellidos}? No podrá iniciar sesión.`)) return;
        await usuariosApi.eliminar(u.id);
        toast('Usuario desactivado');
      } else {
        await usuariosApi.reactivar(u.id);
        toast('Usuario reactivado');
      }
      recargar();
    } catch (e) {
      setErr(mensajeError(e));
    }
  };

  const lista = (data || []).filter(
    (u) => (rol === 'todos' || u.rol === rol) && (!q || `${u.nombre} ${u.apellidos} ${u.correo} ${u.run}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      <div className="admin-top">
        <h1>Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn-miga">+ Nuevo usuario</Link>
      </div>
      <div className="d-flex flex-wrap justify-content-between gap-3 mb-3">
        <FilterPills opciones={[{ valor: 'todos', label: 'Todos' }, ...Object.entries(ROLES).map(([valor, label]) => ({ valor, label }))]} activo={rol} onChange={setRol} />
        <input className="search-input" placeholder="Buscar por nombre, correo o RUN" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <ErrorMessage mensaje={error || err} />
      {loading ? <Loader /> : (
        <div className="admin-card p-0 overflow-auto">
          <table className="table-miga">
            <thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Comuna</th><th>Tipo</th><th /></tr></thead>
            <tbody>
              {lista.map((u) => (
                <tr key={u.id} style={{ opacity: u.activo ? 1 : 0.5 }}>
                  <td className="small-note">{u.run}</td>
                  <td><Link to={`/admin/usuarios/${u.id}`}>{u.nombre} {u.apellidos}</Link>{!u.activo && <span className="small-note"> (inactivo)</span>}</td>
                  <td>{u.correo}</td>
                  <td>{u.comuna}</td>
                  <td><StatusBadge valor={u.rol} texto={ROLES[u.rol]} /></td>
                  <td className="num" style={{ whiteSpace: 'nowrap' }}>
                    <Link to={`/admin/usuarios/${u.id}`} className="btn-link-miga me-3">Ver</Link>
                    <Link to={`/admin/usuarios/${u.id}/editar`} className="btn-link-miga me-3">Editar</Link>
                    <button type="button" className={`btn-link-miga ${u.activo ? 'danger' : ''}`} onClick={() => accion(u)}>
                      {u.activo ? 'Desactivar' : 'Reactivar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function UsuarioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error } = useAsync(() => (id ? usuariosApi.obtener(id) : Promise.resolve(null)), [id]);

  const guardar = async (datos) => {
    const u = id ? await usuariosApi.actualizar(id, datos) : await usuariosApi.crear(datos);
    toast(id ? 'Usuario actualizado' : 'Usuario creado');
    navigate(`/admin/usuarios/${u.id}`);
  };

  return (
    <>
      <div className="admin-top">
        <div>
          <Link to="/admin/usuarios" className="small-note">← Usuarios</Link>
          <h1>{id ? 'Editar usuario' : 'Nuevo usuario'}</h1>
        </div>
      </div>
      {loading ? <Loader /> : error ? <ErrorMessage mensaje={error} /> : (
        <div className="admin-card">
          <UsuarioForm
            key={id || 'nuevo'}
            inicial={data ? { ...data, fechaNacimiento: data.fechaNacimiento || '', region: data.region || '', comuna: data.comuna || '' } : undefined}
            onSubmit={guardar}
            mostrarRol
            passwordOpcional={!!id}
            submitLabel={id ? 'Guardar cambios' : 'Crear usuario'}
          />
        </div>
      )}
    </>
  );
}

export function UsuarioVer() {
  const { id } = useParams();
  const { data, loading, error } = useAsync(() => Promise.all([usuariosApi.obtener(id), usuariosApi.compras(id)]), [id]);
  if (loading) return <Loader />;
  if (error) return <ErrorMessage mensaje={error} />;
  const [u, compras] = data;
  const total = compras.filter((b) => b.estado !== 'RECHAZADA').reduce((s, b) => s + Number(b.total), 0);
  const filas = [['RUN', u.run], ['Correo', u.correo], ['Fecha de nacimiento', u.fechaNacimiento ? formatFecha(u.fechaNacimiento) : '—'], ['Dirección', `${u.direccion}, ${u.comuna || ''}`], ['Región', u.region || '—'], ['Estado', u.activo ? 'Activo' : 'Inactivo']];

  return (
    <>
      <div className="admin-top">
        <div>
          <Link to="/admin/usuarios" className="small-note">← Usuarios</Link>
          <h1>{u.nombre} {u.apellidos}</h1>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <StatusBadge valor={u.rol} texto={ROLES[u.rol]} />
          <Link to={`/admin/usuarios/${u.id}/editar`} className="btn-miga">Editar usuario</Link>
        </div>
      </div>
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="admin-card">
            <table className="table-miga"><tbody>{filas.map(([k, v]) => <tr key={k}><th style={{ width: 150 }}>{k}</th><td>{v}</td></tr>)}</tbody></table>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="admin-card">
            <div className="d-flex justify-content-between align-items-baseline">
              <h2 style={{ fontSize: '1.6rem' }}>Historial de compras</h2>
              <span className="small-note">{compras.length} órdenes · {formatPrecio(total)}</span>
            </div>
            {compras.length === 0 ? <p className="small-note">Este usuario aún no ha comprado.</p> : (
              <table className="table-miga">
                <thead><tr><th>Nº</th><th>Fecha</th><th>Estado</th><th className="num">Total</th></tr></thead>
                <tbody>
                  {compras.map((b) => (
                    <tr key={b.id}>
                      <td><Link to={`/admin/ordenes/${b.id}`}>#{String(b.id).padStart(5, '0')}</Link></td>
                      <td>{formatFechaHora(b.fecha)}</td>
                      <td><StatusBadge valor={b.estado} texto={ESTADOS[b.estado]} /></td>
                      <td className="num">{formatPrecio(b.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
