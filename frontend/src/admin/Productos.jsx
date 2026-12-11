import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { categoriasApi, productosApi } from '../api/services';
import { mensajeError } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { useForm } from '../hooks/useForm';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FormField from '../components/FormField';
import { ErrorMessage, Loader } from '../components/Feedback';
import { formatPrecio } from '../utils/format';
import { validarNumero, validarTexto } from '../utils/validators';

const esCritico = (p) => p.stockCritico != null && p.stock <= p.stockCritico;

export function TablaProductos({ productos, esAdmin, onEliminar }) {
  return (
    <div className="admin-card p-0 overflow-auto">
      <table className="table-miga">
        <thead>
          <tr><th /><th>Código</th><th>Nombre</th><th>Categoría</th><th className="num">Precio</th><th className="num">Stock</th><th /></tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id}>
              <td style={{ width: 56 }}><img src={p.imagen || '/img/hero.jpg'} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 3 }} /></td>
              <td className="small-note">{p.codigo}</td>
              <td>
                <Link to={`/admin/productos/${p.id}`}>{p.nombre}</Link>
                {p.precioOferta != null && <span className="status RECHAZADA ms-2" style={{ background: 'var(--miga-plum)', color: '#fff' }}>Oferta</span>}
              </td>
              <td>{p.categoria?.nombre}</td>
              <td className="num">
                {formatPrecio(p.precioOferta ?? p.precio)}
                {p.precioOferta != null && <div className="small-note"><del>{formatPrecio(p.precio)}</del></div>}
              </td>
              <td className={`num ${esCritico(p) ? 'stock-alert' : ''}`} title={esCritico(p) ? 'Stock crítico' : ''}>
                {esCritico(p) && '⚠ '}{p.stock}
              </td>
              <td className="num" style={{ whiteSpace: 'nowrap' }}>
                <Link to={`/admin/productos/${p.id}`} className="btn-link-miga me-3">Ver</Link>
                {esAdmin && (
                  <>
                    <Link to={`/admin/productos/${p.id}/editar`} className="btn-link-miga me-3">Editar</Link>
                    <button type="button" className="btn-link-miga danger" onClick={() => onEliminar(p)}>Eliminar</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProductosLista() {
  const { esAdmin } = useAuth();
  const toast = useToast();
  const { data, loading, error, recargar } = useAsync(() => productosApi.listar(), []);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) return;
    setErr('');
    try {
      await productosApi.eliminar(p.id);
      toast('Producto eliminado');
      recargar();
    } catch (e) {
      setErr(mensajeError(e));
    }
  };

  const lista = (data || []).filter((p) => !q || `${p.nombre} ${p.codigo}`.toLowerCase().includes(q.toLowerCase()));
  const criticos = (data || []).filter(esCritico).length;

  return (
    <>
      <div className="admin-top">
        <h1>Productos</h1>
        <div className="d-flex gap-2 flex-wrap">
          <input className="search-input" placeholder="Buscar por nombre o código" value={q} onChange={(e) => setQ(e.target.value)} />
          {esAdmin && <Link to="/admin/productos/nuevo" className="btn-miga">+ Nuevo producto</Link>}
        </div>
      </div>
      {criticos > 0 && (
        <p className="banner-err">
          ⚠ {criticos} producto(s) en stock crítico. <Link to="/admin/productos/criticos" style={{ textDecoration: 'underline' }}>Revisar</Link>
        </p>
      )}
      <ErrorMessage mensaje={error || err} />
      {loading ? <Loader /> : <TablaProductos productos={lista} esAdmin={esAdmin} onEliminar={eliminar} />}
    </>
  );
}

export function ProductosCriticos() {
  const { esAdmin } = useAuth();
  const { data, loading, error } = useAsync(() => productosApi.criticos(), []);
  return (
    <>
      <div className="admin-top">
        <div>
          <h1>Stock crítico</h1>
          <p className="small-note mb-0">Productos cuyo stock es igual o inferior a su stock crítico.</p>
        </div>
      </div>
      <ErrorMessage mensaje={error} />
      {loading ? <Loader /> : data.length === 0 ? (
        <div className="admin-card text-center muted">Todo en orden: ningún producto en stock crítico.</div>
      ) : (
        <TablaProductos productos={data} esAdmin={esAdmin} onEliminar={() => {}} />
      )}
    </>
  );
}

export function ProductoVer() {
  const { id } = useParams();
  const { esAdmin } = useAuth();
  const { data: p, loading, error } = useAsync(() => productosApi.obtener(id), [id]);
  if (loading) return <Loader />;
  if (error) return <ErrorMessage mensaje={error} />;
  const filas = [
    ['Código', p.codigo], ['Categoría', p.categoria?.nombre], ['Precio', formatPrecio(p.precio)],
    ['Precio oferta', p.precioOferta != null ? formatPrecio(p.precioOferta) : '—'], ['Stock', p.stock],
    ['Stock crítico', p.stockCritico ?? '—'], ['Etiqueta', p.etiqueta || '—'],
    ['Personalizable', p.personalizable ? 'Sí' : 'No'], ['Sin gluten', p.sinGluten ? 'Sí' : 'No'],
  ];
  return (
    <>
      <div className="admin-top">
        <div>
          <Link to="/admin/productos" className="small-note">← Productos</Link>
          <h1>{p.nombre}</h1>
        </div>
        {esAdmin && <Link to={`/admin/productos/${p.id}/editar`} className="btn-miga">Editar producto</Link>}
      </div>
      {esCritico(p) && <p className="banner-err">⚠ Stock crítico: quedan {p.stock} unidades (mínimo {p.stockCritico}).</p>}
      <div className="row g-4">
        <div className="col-md-5"><img src={p.imagen || '/img/hero.jpg'} alt={p.nombre} className="detail-img" /></div>
        <div className="col-md-7">
          <div className="admin-card">
            <p className="muted">{p.resumen}</p>
            <p>{p.descripcion}</p>
            <table className="table-miga">
              <tbody>{filas.map(([k, v]) => <tr key={k}><th style={{ width: 160 }}>{k}</th><td>{v}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

const IMAGENES = ['/img/tarta-fresas.jpg', '/img/tarta-pistacho.jpg', '/img/cookie-chocolate.jpg', '/img/croissant.jpg', '/img/decorando.jpg', '/img/hero.jpg'];

export const REGLAS_PRODUCTO = {
  codigo: (v) => validarTexto(v, { requerido: true, min: 3, etiqueta: 'El código' }),
  nombre: (v) => validarTexto(v, { requerido: true, max: 100, etiqueta: 'El nombre' }),
  resumen: (v) => validarTexto(v, { max: 150 }),
  descripcion: (v) => validarTexto(v, { max: 500 }),
  precio: (v) => validarNumero(v, { requerido: true, min: 0, etiqueta: 'El precio' }),
  precioOferta: (v, t) => validarNumero(v, { min: 0 }) || (v !== '' && Number(v) >= Number(t.precio) ? 'Debe ser menor al precio normal' : ''),
  stock: (v) => validarNumero(v, { requerido: true, min: 0, entero: true, etiqueta: 'El stock' }),
  stockCritico: (v) => validarNumero(v, { min: 0, entero: true }),
  categoriaId: (v) => (!v ? 'La categoría es requerida' : ''),
};

const VACIO = { codigo: '', nombre: '', resumen: '', descripcion: '', precio: '', precioOferta: '', stock: '', stockCritico: '', porciones: '', alergenos: '', categoriaId: '', imagen: '', etiqueta: '', personalizable: false, sinGluten: false };

function ProductoFormInner({ inicial, categorias, id }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [errApi, setErrApi] = useState('');
  const [enviando, setEnviando] = useState(false);
  const form = useForm(inicial, REGLAS_PRODUCTO);
  const { valores: v, onChange, onBlur, errorDe, estadoDe } = form;
  const campo = (name) => ({ name, value: v[name] ?? '', onChange, onBlur, error: errorDe(name), estado: estadoDe(name) });
  const alertaCritico = v.stock !== '' && v.stockCritico !== '' && Number(v.stock) <= Number(v.stockCritico);

  const guardar = async (e) => {
    e.preventDefault();
    setErrApi('');
    if (!form.validarTodo()) return;
    setEnviando(true);
    const precioOferta = v.precioOferta === '' ? null : Number(v.precioOferta);
    const body = {
      codigo: v.codigo.trim(),
      nombre: v.nombre.trim(),
      descripcion: v.descripcion.trim() || null,
      precio: Number(v.precio),
      precioOferta,
      enOferta: precioOferta !== null,
      stock: Number(v.stock),
      stockCritico: v.stockCritico === '' ? null : Number(v.stockCritico),
      porciones: v.porciones === '' ? null : Number(v.porciones),
      personalizable: Boolean(v.personalizable),
      alergenos: v.alergenos.trim() || null,
      imagen: v.imagen.trim() || null,
      categoriaId: Number(v.categoriaId),
    };
    try {
      const p = id ? await productosApi.actualizar(id, body) : await productosApi.crear(body);
      toast(id ? 'Producto actualizado' : 'Producto creado');
      navigate(`/admin/productos/${p.id}`);
    } catch (err) {
      setErrApi(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="admin-card" onSubmit={guardar} noValidate>
      <div className="row g-3">
        <div className="col-md-4"><FormField label="Código *" {...campo('codigo')} hint="Mínimo 3 caracteres" /></div>
        <div className="col-md-8"><FormField label="Nombre *" maxLength={100} {...campo('nombre')} /></div>
        <div className="col-12"><FormField label="Frase corta" maxLength={150} {...campo('resumen')} hint="Aparece bajo el nombre en el catálogo" /></div>
        <div className="col-12"><FormField label="Descripción (opcional)" as="textarea" {...campo('descripcion')} hint={`${v.descripcion.length} / 500`} /></div>
        <div className="col-md-3"><FormField label="Precio (CLP) *" type="number" step="1" min="0" {...campo('precio')} hint="0 = producto gratis" /></div>
        <div className="col-md-3"><FormField label="Precio oferta (CLP)" type="number" step="1" min="0" {...campo('precioOferta')} hint="Vacío = sin oferta" /></div>
        <div className="col-md-3"><FormField label="Stock *" type="number" step="1" min="0" {...campo('stock')} /></div>
        <div className="col-md-3"><FormField label="Stock crítico" type="number" step="1" min="0" {...campo('stockCritico')} /></div>
        {alertaCritico && <div className="col-12"><p className="banner-err mb-0">⚠ El stock está en nivel crítico.</p></div>}
        <div className="col-md-6">
          <FormField label="Categoría *" as="select" {...campo('categoriaId')}>
            <option value="">Selecciona…</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </FormField>
        </div>
        <div className="col-md-3"><FormField label="Porciones" type="number" step="1" min="1" placeholder="12" {...campo('porciones')} /></div>
        <div className="col-md-3"><FormField label="Alérgenos" maxLength={300} placeholder="Gluten, lácteos, huevo" {...campo('alergenos')} /></div>
        <div className="col-md-8">
          <FormField label="Imagen (opcional)" list="imgs" placeholder="/img/... o URL" {...campo('imagen')} />
          <datalist id="imgs">{IMAGENES.map((i) => <option key={i} value={i} />)}</datalist>
        </div>
        <div className="col-md-4">{v.imagen && <img src={v.imagen} alt="Vista previa" style={{ height: 90, borderRadius: 3, objectFit: 'cover' }} />}</div>
        <div className="col-12 d-flex gap-4">
          <label className="check"><input type="checkbox" name="personalizable" checked={v.personalizable} onChange={onChange} /> Personalizable (aparece en "Crea tu pedido")</label>
          <label className="check"><input type="checkbox" name="sinGluten" checked={v.sinGluten} onChange={onChange} /> Sin gluten</label>
        </div>
      </div>
      <ErrorMessage mensaje={errApi} />
      <div className="d-flex gap-2 mt-3">
        <button type="submit" className="btn-miga" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar producto'}</button>
        <Link to="/admin/productos" className="btn-ghost">Cancelar</Link>
      </div>
    </form>
  );
}

export function ProductoForm() {
  const { id } = useParams();
  const { data, loading, error } = useAsync(
    () => Promise.all([categoriasApi.listar(), id ? productosApi.obtener(id) : Promise.resolve(null)]),
    [id],
  );
  const inicial = useMemo(() => {
    if (!data?.[1]) return VACIO;
    const p = data[1];
    const s = (x) => (x == null ? '' : String(x));
    return {
      ...VACIO,
      ...p,
      resumen: s(p.resumen),
      descripcion: s(p.descripcion),
      etiqueta: s(p.etiqueta),
      imagen: s(p.imagen),
      precio: s(p.precio),
      precioOferta: s(p.precioOferta),
      stock: s(p.stock),
      stockCritico: s(p.stockCritico),
      porciones: s(p.porciones),
      alergenos: s(p.alergenos),
      categoriaId: s(p.categoriaId ?? p.categoria?.id),
    };
  }, [data]);

  return (
    <>
      <div className="admin-top">
        <div>
          <Link to="/admin/productos" className="small-note">← Productos</Link>
          <h1>{id ? 'Editar producto' : 'Nuevo producto'}</h1>
        </div>
      </div>
      {loading ? <Loader /> : error ? <ErrorMessage mensaje={error} /> : <ProductoFormInner key={id || 'nuevo'} inicial={inicial} categorias={data[0]} id={id} />}
    </>
  );
}
