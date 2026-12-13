import { Link } from 'react-router-dom';
import { productosApi } from '../api/services';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';

const VALORES = ['Elaboración artesanal', 'Ingredientes de temporada', 'Horneado bajo pedido', 'Entrega con mucho mimo'];
const PASOS = [
  { t: 'Elige tu capricho', d: 'Explora el mostrador y encuentra eso que te hace sonreír.' },
  { t: 'Ponle fecha', d: 'Dinos cuándo y dónde. Nosotros nos encargamos del resto.' },
  { t: 'Disfruta el momento', d: 'Recíbelo recién hecho, listo para compartir. O no.' },
];

export default function Home() {
  const { data: productos } = useAsync(() => productosApi.listar(), []);
  const { agregar } = useCart();
  const toast = useToast();

  const destacados = (productos || []).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Pequeños caprichos. Grandes momentos.</span>
          <h1 className="display mt-3">
            La vida sabe
            <br />
            mejor con
            <br />
            algo dulce.
          </h1>
          <p className="lead-text">
            Pastelería de verdad, sin prisas ni atajos.
            <br />
            Horneamos tus momentos favoritos y los llevamos a tu puerta.
          </p>
          <div>
            <Link to="/catalogo" className="btn-miga">
              Explora el catálogo <span className="arrow">↗</span>
            </Link>
          </div>
          <p className="small-note mt-4">Hecho hoy. Disfrutado contigo.</p>
        </div>
        <div className="hero-media">
          <img src="/img/hero.jpg" alt="Tarta de fresas y nata sobre un pie de cerámica" />
          <div className="float-card top-right">
            <div className="eyebrow">Recién horneado</div>
            <div className="italic-serif" style={{ fontSize: '1.15rem', color: 'var(--miga-plum)' }}>
              Tu próxima debilidad
            </div>
          </div>
          <div className="float-card bottom-left">
            <div className="eyebrow">La favorita de la temporada</div>
            <div style={{ fontSize: '.8rem' }}>Fresas, nata y un poquito de felicidad.</div>
          </div>
        </div>
      </section>

      <section className="bg-sage">
        <div className="container-xl values">
          {VALORES.map((v, i) => (
            <div key={v}>
              <small>0{i + 1}</small>
              {v}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container-xl">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <span className="eyebrow">Del mostrador</span>
              <h2 className="h-section mt-2 mb-0">Lo que sale hoy del horno.</h2>
            </div>
            <Link to="/catalogo" className="btn-ghost">
              Ver todo el catálogo <span className="arrow">↗</span>
            </Link>
          </div>
          <div className="row g-4">
            {destacados.map((p) => (
              <div className="col-6 col-lg-3" key={p.id}>
                <ProductCard
                  producto={p}
                  onAgregar={(prod) => {
                    agregar(prod);
                    toast(`${prod.nombre} añadido al carrito`);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="split">
        <div className="media">
          <img src="/img/decorando.jpg" alt="Decorando una tarta rosa con cerezas" />
        </div>
        <div className="copy bg-blush">
          <span className="eyebrow">Tú pones el motivo. Nosotros, la tarta.</span>
          <h2 className="h-section mt-3">
            Hay momentos
            <br />
            que merecen su tarta.
          </h2>
          <p className="muted mt-2 mb-4" style={{ maxWidth: '26rem' }}>
            Un cumpleaños, un «sí, quiero» o un porque sí. Creamos una tarta tan especial como lo que celebras.
          </p>
          <div>
            <Link to="/crea-tu-pedido" className="btn-miga">
              Crea tu pedido <span className="arrow">↗</span>
            </Link>
          </div>
          <p className="small-note mt-3">Con al menos 72 h de antelación · Hecha solo para ti</p>
        </div>
      </section>

      <section className="section">
        <div className="container-xl">
          <div className="row g-5">
            <div className="col-lg-3">
              <h2 className="h-section mb-1" style={{ fontSize: '2.2rem' }}>
                Del horno a tu puerta.
              </h2>
              <p className="small-note">Lo difícil será elegir.</p>
            </div>
            {PASOS.map((p, i) => (
              <div className="col-md-4 col-lg-3 step" key={p.t}>
                <span className="step-num">0{i + 1}</span>
                <h4>{p.t}</h4>
                <p>{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-sage text-center">
        <div className="container-xl">
          <span className="eyebrow">Momentos que nos hacen felices</span>
          <p className="quote mt-3 mb-3">
            “Sabía a los cumpleaños de antes.
            <br />
            De esas tartas que no dejan ni las migas.”
          </p>
          <div className="stars">★★★★★</div>
          <p className="small-note mt-2">Lucía M. · Un cumpleaños muy especial</p>
        </div>
      </section>
    </>
  );
}
