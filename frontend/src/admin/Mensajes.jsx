import { contactoApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { ErrorMessage, Loader } from '../components/Feedback';
import { formatFechaHora } from '../utils/format';

export default function Mensajes() {
  const { data, loading, error, recargar } = useAsync(() => contactoApi.listar(), []);
  const leer = async (id) => {
    await contactoApi.marcarLeido(id);
    recargar();
  };
  return (
    <>
      <div className="admin-top"><h1>Mensajes de contacto</h1></div>
      {loading && <Loader />}
      <ErrorMessage mensaje={error} />
      {data && data.length === 0 && <div className="admin-card muted text-center">No hay mensajes.</div>}
      <div className="d-grid gap-3">
        {(data || []).map((m) => (
          <div className="admin-card" key={m.id} style={{ borderLeft: m.leido ? undefined : '3px solid var(--miga-plum)' }}>
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <strong style={{ fontWeight: 600 }}>{m.nombre} <span className="small-note">{m.correo}</span></strong>
              <span className="small-note">{formatFechaHora(m.fecha)}</span>
            </div>
            <p className="mt-2 mb-2">{m.comentario}</p>
            {!m.leido ? <button type="button" className="btn-link-miga" onClick={() => leer(m.id)}>Marcar como leído</button> : <span className="small-note">Leído</span>}
          </div>
        ))}
      </div>
    </>
  );
}
