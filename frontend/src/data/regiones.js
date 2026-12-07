// Arreglo de regiones y comunas de Chile (selección de comunas principales por región).
export const REGIONES = [
  { nombre: 'Región de Arica y Parinacota', comunas: ['Arica', 'Camarones', 'Putre', 'General Lagos'] },
  { nombre: 'Región de Tarapacá', comunas: ['Iquique', 'Alto Hospicio', 'Pozo Almonte', 'Camiña', 'Colchane', 'Huara', 'Pica'] },
  { nombre: 'Región de Antofagasta', comunas: ['Antofagasta', 'Mejillones', 'Sierra Gorda', 'Taltal', 'Calama', 'Ollagüe', 'San Pedro de Atacama', 'Tocopilla', 'María Elena'] },
  { nombre: 'Región de Atacama', comunas: ['Copiapó', 'Caldera', 'Tierra Amarilla', 'Chañaral', 'Diego de Almagro', 'Vallenar', 'Alto del Carmen', 'Freirina', 'Huasco'] },
  { nombre: 'Región de Coquimbo', comunas: ['La Serena', 'Coquimbo', 'Andacollo', 'La Higuera', 'Paihuano', 'Vicuña', 'Illapel', 'Los Vilos', 'Salamanca', 'Ovalle', 'Combarbalá', 'Monte Patria'] },
  { nombre: 'Región de Valparaíso', comunas: ['Valparaíso', 'Viña del Mar', 'Concón', 'Quilpué', 'Villa Alemana', 'Casablanca', 'Quintero', 'Puchuncaví', 'San Antonio', 'Cartagena', 'Los Andes', 'San Felipe', 'Quillota', 'La Calera', 'Limache', 'Isla de Pascua'] },
  {
    nombre: 'Región Metropolitana de Santiago',
    comunas: ['Santiago', 'Cerrillos', 'Cerro Navia', 'Conchalí', 'El Bosque', 'Estación Central', 'Huechuraba', 'Independencia', 'La Cisterna', 'La Florida', 'La Granja', 'La Pintana', 'La Reina', 'Las Condes', 'Lo Barnechea', 'Lo Espejo', 'Lo Prado', 'Macul', 'Maipú', 'Ñuñoa', 'Pedro Aguirre Cerda', 'Peñalolén', 'Providencia', 'Pudahuel', 'Quilicura', 'Quinta Normal', 'Recoleta', 'Renca', 'San Joaquín', 'San Miguel', 'San Ramón', 'Vitacura', 'Puente Alto', 'Pirque', 'San José de Maipo', 'Colina', 'Lampa', 'Tiltil', 'San Bernardo', 'Buin', 'Calera de Tango', 'Paine', 'Melipilla', 'Talagante', 'Peñaflor', 'Padre Hurtado'],
  },
  { nombre: "Región del Libertador Gral. Bernardo O'Higgins", comunas: ['Rancagua', 'Machalí', 'Graneros', 'Rengo', 'Requínoa', 'San Fernando', 'Santa Cruz', 'Chimbarongo', 'Pichilemu', 'San Vicente'] },
  { nombre: 'Región del Maule', comunas: ['Talca', 'Constitución', 'Curicó', 'Molina', 'Linares', 'San Javier', 'Parral', 'Cauquenes', 'Maule', 'San Clemente'] },
  { nombre: 'Región de Ñuble', comunas: ['Chillán', 'Chillán Viejo', 'Bulnes', 'San Carlos', 'Quirihue', 'Coihueco', 'Yungay', 'El Carmen'] },
  { nombre: 'Región del Biobío', comunas: ['Concepción', 'Talcahuano', 'Hualpén', 'San Pedro de la Paz', 'Chiguayante', 'Coronel', 'Lota', 'Tomé', 'Penco', 'Los Ángeles', 'Lebu', 'Cañete', 'Arauco'] },
  { nombre: 'Región de La Araucanía', comunas: ['Temuco', 'Padre Las Casas', 'Villarrica', 'Pucón', 'Angol', 'Victoria', 'Lautaro', 'Nueva Imperial', 'Pitrufquén'] },
  { nombre: 'Región de Los Ríos', comunas: ['Valdivia', 'Corral', 'Lanco', 'Los Lagos', 'Máfil', 'Mariquina', 'Paillaco', 'Panguipulli', 'La Unión', 'Río Bueno'] },
  { nombre: 'Región de Los Lagos', comunas: ['Puerto Montt', 'Puerto Varas', 'Frutillar', 'Llanquihue', 'Osorno', 'Castro', 'Ancud', 'Quellón', 'Chaitén', 'Calbuco'] },
  { nombre: 'Región de Aysén del Gral. Carlos Ibáñez del Campo', comunas: ['Coyhaique', 'Aysén', 'Cisnes', 'Chile Chico', 'Cochrane', 'Río Ibáñez'] },
  { nombre: 'Región de Magallanes y de la Antártica Chilena', comunas: ['Punta Arenas', 'Puerto Natales', 'Porvenir', 'Puerto Williams', 'Torres del Paine', 'Laguna Blanca'] },
];

export const comunasDe = (region) => REGIONES.find((r) => r.nombre === region)?.comunas ?? [];
