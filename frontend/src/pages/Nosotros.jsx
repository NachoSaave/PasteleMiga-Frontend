import { Link } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb';

const EQUIPO = [
  { nombre: 'Ana Torres', rol: 'Fundadora y pastelera', txt: 'Aprendió a hornear con su abuela y nunca quiso hacerlo de otra forma.' },
  { nombre: 'Bruno Pérez', rol: 'Maestro panadero', txt: 'El responsable de que cada croissant tenga sus 27 capas.' },
  { nombre: 'Equipo de desarrollo', rol: 'Desarrollo Fullstack II · Duoc UC', txt: 'Tienda online construida con React, Vite y Spring Boot.' },
];

export default function Nosotros() {
  return (
    <>
      <section className="container-xl page-head">
        <Breadcrumb items={[{ label: 'Nosotros' }]} />
        <div className="row g-5 align-items-center">
          <div className="col-lg-6">
            <span className="eyebrow">Nuestra historia</span>
            <h1 className="h-page mt-2">Horneamos como en casa. Porque empezó en una.</h1>
            <p className="muted mt-3">
              Miga nació en una cocina pequeña, con un horno que calentaba más por un lado que por el otro y muchas ganas de hacer las cosas bien.
              Hoy tenemos obrador propio, pero seguimos con la misma regla: nada sale de aquí si no nos lo comeríamos nosotros.
            </p>
            <p className="muted">
              Trabajamos con ingredientes de temporada, mantequilla de verdad y fermentaciones lentas. Horneamos bajo pedido para que todo llegue
              recién hecho y sin desperdiciar nada.
            </p>
            <Link to="/catalogo" className="btn-miga mt-2">Conoce el mostrador <span className="arrow">↗</span></Link>
          </div>
          <div className="col-lg-6">
            <img src="/img/decorando.jpg" alt="Pastelera decorando una tarta" className="detail-img" />
          </div>
        </div>
      </section>
      <section className="section bg-sage mt-5">
        <div className="container-xl">
          <h2 className="h-section mb-4">Las manos detrás de Miga.</h2>
          <div className="row g-4">
            {EQUIPO.map((p, i) => (
              <div className="col-md-4 step" key={p.nombre}>
                <span className="step-num">0{i + 1}</span>
                <h4>{p.nombre}</h4>
                <p className="mb-1"><strong style={{ fontWeight: 500 }}>{p.rol}</strong></p>
                <p>{p.txt}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-xl">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <span className="eyebrow">Así trabajamos</span>
              <h2 className="h-section mt-2">Del horno a tu mesa, paso a paso.</h2>
              <p className="muted mb-0">
                Cada torta se hornea y decora de forma artesanal el mismo día de su entrega para conservar su textura y sabor.
              </p>
            </div>
            <div className="col-lg-7">
              <figure className="mb-0">
                <div className="video-wrap">
                  <iframe
                    src="https://www.youtube.com/embed/wD-g_Gyn2I4"
                    title="Proceso artesanal de decoración de tortas en PasteleMiga"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <figcaption className="small-note mt-2">Un vistazo a nuestro trabajo diario en pastelería artesanal.</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
