import { Link, Navigate, useParams } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb';
import { BLOGS, blogPorSlug } from '../data/blogs';
import { formatFecha } from '../utils/format';

export function Blog() {
  return (
    <section className="container-xl page-head pb-5 mb-4">
      <Breadcrumb items={[{ label: 'Blog' }]} />
      <h1 className="h-page">Historias recién horneadas.</h1>
      <p className="muted mb-5">Noticias del obrador, datos curiosos y algún que otro secreto de la casa.</p>
      <div className="row g-5">
        {BLOGS.map((b) => (
          <article className="col-md-6 col-lg-4 blog-card" key={b.slug}>
            <Link to={`/blog/${b.slug}`}>
              <img src={b.imagen} alt="" loading="lazy" />
            </Link>
            <span className="small-note d-block mt-3">{formatFecha(b.fecha)}</span>
            <h3><Link to={`/blog/${b.slug}`}>{b.titulo}</Link></h3>
            <p>{b.resumen}</p>
            <Link to={`/blog/${b.slug}`} style={{ fontSize: '.84rem', textDecoration: 'underline' }}>Leer más</Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BlogDetalle() {
  const { slug } = useParams();
  const b = blogPorSlug(slug);
  if (!b) return <Navigate to="/blog" replace />;
  return (
    <article className="container-xl page-head pb-5 mb-4" style={{ maxWidth: 900 }}>
      <Breadcrumb items={[{ label: 'Blog', to: '/blog' }, { label: b.titulo }]} />
      <span className="small-note">{formatFecha(b.fecha)}</span>
      <h1 className="h-page mt-2 mb-4">{b.titulo}</h1>
      <img src={b.imagen} alt="" className="detail-img mb-5" style={{ aspectRatio: '16 / 8' }} />
      <div className="prose">
        {b.contenido.map((p) => (
          <p key={p.slice(0, 20)}>{p}</p>
        ))}
      </div>
      <Link to="/blog" className="btn-ghost mt-3">← Volver al blog</Link>
    </article>
  );
}
