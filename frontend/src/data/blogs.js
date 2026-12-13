export const BLOGS = [
  {
    slug: 'por-que-reposamos-la-masa',
    titulo: 'Por qué dejamos reposar la masa tres días',
    fecha: '2026-11-18',
    imagen: '/img/croissant.jpg',
    resumen: 'El secreto de un croissant con mil capas no es la prisa: es el frío, la mantequilla y la paciencia.',
    contenido: [
      'En el obrador tenemos una regla que no negociamos: la masa de croissant necesita tres días. El primero la amasamos y la dejamos dormir en frío para que el gluten se relaje y los sabores se desarrollen.',
      'El segundo día llega la mantequilla. La laminamos con tres pliegues simples, siempre con la masa y la mantequilla a la misma temperatura. Si una está más blanda que la otra, las capas se rompen y el croissant pierde su alveolado.',
      'El tercer día formamos, fermentamos despacio y horneamos de madrugada. Por eso nuestro croissant llega crujiente por fuera y tierno por dentro: no hay atajos, solo tiempo.',
      'Dato curioso: un croissant bien laminado tiene 27 capas de mantequilla. Las puedes contar si lo partes con cuidado (aunque lo normal es que no llegues a hacerlo).',
    ],
  },
  {
    slug: 'fresas-de-temporada',
    titulo: 'Fresas de temporada: cómo elegimos las nuestras',
    fecha: '2026-11-02',
    imagen: '/img/tarta-fresas.jpg',
    resumen: 'Huelen antes de verse. Así escogemos las fresas que coronan nuestra tarta más querida.',
    contenido: [
      'Nuestra tarta de fresas y nata solo es tan buena como sus fresas. Por eso trabajamos con dos productores pequeños que cosechan el mismo día en que las recibimos.',
      'Buscamos fresas medianas, brillantes y con el cáliz bien verde. Las grandes suelen ser más acuosas; las pequeñas, más dulces pero difíciles de colocar. Y siempre, siempre, las olemos: si una fresa no huele a fresa, no sabe a fresa.',
      'Las lavamos justo antes de montar la tarta, nunca antes, y las secamos una a una. Así la nata no se humedece y la tarta aguanta perfecta hasta que llega a tu mesa.',
      'Fuera de temporada preferimos no hacerla con fresas: en invierno la coronamos con frutos rojos congelados en su punto o te proponemos nuestra tarta de pistacho.',
    ],
  },
  {
    slug: 'tartas-que-cuentan-historias',
    titulo: 'Tartas que cuentan historias',
    fecha: '2026-10-15',
    imagen: '/img/decorando.jpg',
    resumen: 'Detrás de cada encargo hay un motivo. Te contamos algunos de nuestros favoritos.',
    contenido: [
      'Una tarta rosa con cerezas para unos abuelos que cumplían cincuenta años de casados. Otra de pistacho para una chica que aprobó la oposición. Cada pedido personalizado llega con una historia.',
      'Por eso en "Crea tu pedido" te dejamos escribir un mensaje: lo hacemos a mano, con manga y chocolate blanco, y nunca dos letras quedan iguales.',
    ],
  },
];

export const blogPorSlug = (slug) => BLOGS.find((b) => b.slug === slug);
