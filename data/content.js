/**
 * MIGA — Contenido editorial reutilizable
 * ------------------------------------------------------------------
 * Navegación, pasos del proceso, galería, tarjetas técnicas y FAQ.
 * Las cifras técnicas solo se publican si `value` tiene contenido
 * confirmado (value: null → la tarjeta muestra únicamente el texto).
 */

/** LANDING (venta próximamente): cada enlace baja a una sección de la portada. */
export const NAV = [
  { label: 'Tienda', href: '/#tienda', key: 'shop' },
  { label: 'Panettones', href: '/#panettones', key: 'panettones' },
  { label: 'MIGA', href: '/#miga', key: 'about' },
  { label: 'Proceso', href: '/#proceso', key: 'process' },
  { label: 'Contacto', href: '/#visitanos', key: 'contact' },
];

export const FOOTER_NAV = {
  Tienda: [
    { label: 'Venta online', href: '/#tienda' },
    { label: 'Panettones', href: '/#panettones' },
  ],
  MIGA: [
    { label: 'Quiénes somos', href: '/#miga' },
    { label: 'Proceso', href: '/#proceso' },
    { label: 'Visítanos', href: '/#visitanos' },
    { label: 'Newsletter', href: '/#newsletter' },
  ],
};

/** Pasos del proceso. `image` = { src|null, label } */
export const PROCESS_STEPS = [
  { n: '01', title: 'Materia prima', text: 'Todo empieza antes del obrador: elegir bien la harina, la mantequilla, el chocolate y cada ingrediente que entra en la masa.', image: { src: '/assets/images/panettone-chocolate-corte-1200.jpg', srcset: '/assets/images/panettone-chocolate-corte-700.jpg 700w, /assets/images/panettone-chocolate-corte-1200.jpg 1122w', alt: 'Corte de panettone clásico y de chocolate: la materia prima a la vista', label: 'PROCESO 01 — MATERIA PRIMA' } },
  { n: '02', title: 'Amasado', text: 'Pesar con precisión, mezclar en el orden correcto y escuchar a la masa. Las primeras texturas deciden mucho de lo que vendrá.', image: { src: '/assets/images/panettone-chocolate-interior-1200.jpg', srcset: '/assets/images/panettone-chocolate-interior-700.jpg 700w, /assets/images/panettone-chocolate-interior-1200.jpg 1122w', alt: 'Miga de panettone: la textura que nace en el amasado', label: 'PROCESO 02 — AMASADO' } },
  { n: '03', title: 'Fermentación', text: 'El ingrediente que no se puede comprar: tiempo. Dejamos que la masa trabaje a su ritmo, sin atajos.', image: { src: '/assets/images/panettone-clasico-detalle-1200.jpg', srcset: '/assets/images/panettone-clasico-detalle-700.jpg 700w, /assets/images/panettone-clasico-detalle-1200.jpg 1122w', alt: 'Panettone abierto con su miga alveolada tras la fermentación', label: 'PROCESO 03 — FERMENTACIÓN' } },
  { n: '04', title: 'Formado', text: 'Un gesto manual y técnico. Cada pieza se forma a mano para que crezca como debe dentro de su molde.', image: { src: '/assets/images/panettone-clasico-1200.jpg', srcset: '/assets/images/panettone-clasico-700.jpg 700w, /assets/images/panettone-clasico-1200.jpg 1122w', alt: 'Panettone formado y horneado en su molde', label: 'PROCESO 04 — FORMADO' } },
  { n: '05', title: 'Horneado', text: 'Color, volumen y estructura. El horno confirma —o no— todo el trabajo anterior.', image: { src: '/assets/images/obrador-hornada-1200.jpg', srcset: '/assets/images/obrador-hornada-700.jpg 700w, /assets/images/obrador-hornada-1200.jpg 1122w', alt: 'Panettones recién salidos del horno', label: 'PROCESO 05 — HORNEADO' } },
  { n: '06', title: 'Producto', text: 'Reposo, empaquetado y revisión pieza a pieza antes de salir del obrador.', image: { src: '/assets/images/hero-panettone-miga-1200.jpg', srcset: '/assets/images/hero-panettone-miga-700.jpg 700w, /assets/images/hero-panettone-miga-1200.jpg 1122w', alt: 'Panettone MIGA terminado con su faja', label: 'PROCESO 06 — PRODUCTO' } },
];

/**
 * Carrusel "Del obrador" (Home). Añade, quita o reordena fotos aquí.
 *  src: ruta de la foto (null = placeholder de marca con `label`)
 *  ratio: '4/5' (vertical) · '1/1' (cuadrada) · '3/4' · '5/4' (horizontal suave)
 *  caption: pie de foto corto · tag: etiqueta pequeña opcional
 */
export const CAROUSEL = [
  { src: '/assets/images/obrador-croissant-1200.jpg', srcset: '/assets/images/obrador-croissant-700.jpg 700w, /assets/images/obrador-croissant-1200.jpg 1122w', alt: 'Croissant de mantequilla', ratio: '4/5' },
  { src: '/assets/images/obrador-tarta-queso-1200.jpg', srcset: '/assets/images/obrador-tarta-queso-700.jpg 700w, /assets/images/obrador-tarta-queso-1200.jpg 1122w', alt: 'Tarta de queso', ratio: '4/5' },
  { src: '/assets/images/obrador-palmeras-1200.jpg', srcset: '/assets/images/obrador-palmeras-700.jpg 700w, /assets/images/obrador-palmeras-1200.jpg 1122w', alt: 'Palmeras de chocolate', ratio: '4/5' },
  { src: '/assets/images/obrador-suizos-1200.jpg', srcset: '/assets/images/obrador-suizos-700.jpg 700w, /assets/images/obrador-suizos-1200.jpg 1122w', alt: 'Suizos rellenos de nata', ratio: '4/5' },
  { src: '/assets/images/obrador-merengue-1200.jpg', srcset: '/assets/images/obrador-merengue-700.jpg 700w, /assets/images/obrador-merengue-1200.jpg 1122w', alt: 'Pastel de limón con merengue tostado', ratio: '4/5' },
  { src: '/assets/images/obrador-ensaimada-1200.jpg', srcset: '/assets/images/obrador-ensaimada-700.jpg 700w, /assets/images/obrador-ensaimada-1200.jpg 1122w', alt: 'Ensaimada con azúcar glas', ratio: '4/5' },
  { src: '/assets/images/obrador-flanes-1200.jpg', srcset: '/assets/images/obrador-flanes-700.jpg 700w, /assets/images/obrador-flanes-1200.jpg 1122w', alt: 'Flanes horneados', ratio: '4/5' },
  { src: '/assets/images/obrador-brownie-1200.jpg', srcset: '/assets/images/obrador-brownie-700.jpg 700w, /assets/images/obrador-brownie-1200.jpg 1122w', alt: 'Brownie de chocolate', ratio: '4/5' },
  { src: '/assets/images/obrador-croissant-2-1200.jpg', srcset: '/assets/images/obrador-croissant-2-700.jpg 700w, /assets/images/obrador-croissant-2-1200.jpg 1122w', alt: 'Croissant recién horneado', ratio: '4/5' },
  { src: '/assets/images/obrador-profiteroles-1200.jpg', srcset: '/assets/images/obrador-profiteroles-700.jpg 700w, /assets/images/obrador-profiteroles-1200.jpg 1122w', alt: 'Profiteroles de nata', ratio: '4/5' },
  { src: '/assets/images/obrador-tarta-manzana-1200.jpg', srcset: '/assets/images/obrador-tarta-manzana-700.jpg 700w, /assets/images/obrador-tarta-manzana-1200.jpg 1122w', alt: 'Tarta de manzana', ratio: '4/5' },
  { src: '/assets/images/obrador-bollo-nata-1200.jpg', srcset: '/assets/images/obrador-bollo-nata-700.jpg 700w, /assets/images/obrador-bollo-nata-1200.jpg 1122w', alt: 'Bollo relleno de nata', ratio: '4/5' },
  { src: '/assets/images/obrador-palmeras-2-1200.jpg', srcset: '/assets/images/obrador-palmeras-2-700.jpg 700w, /assets/images/obrador-palmeras-2-1200.jpg 1122w', alt: 'Palmeras de hojaldre con chocolate', ratio: '4/5' },
  { src: '/assets/images/obrador-tarta-queso-2-1200.jpg', srcset: '/assets/images/obrador-tarta-queso-2-700.jpg 700w, /assets/images/obrador-tarta-queso-2-1200.jpg 1122w', alt: 'Tarta de queso individual', ratio: '4/5' },
  { src: '/assets/images/obrador-brazos-1200.jpg', srcset: '/assets/images/obrador-brazos-700.jpg 700w, /assets/images/obrador-brazos-1200.jpg 1122w', alt: 'Brazos de nata en la vitrina', ratio: '4/5' },
];

/** Tarjetas técnicas configurables (valor null = no publicar cifra). */
export const TECH_FACTS = [
  { label: 'Fermentación', value: null, unit: 'h', text: 'Tiempo, no prisa.' },
  { label: 'Formato', value: '500', unit: 'g', text: 'Todos nuestros panettones.' },
  { label: 'Elaboración', value: null, unit: null, text: 'Hecho a mano en nuestro obrador.' },
];

/** FAQ de compra y envíos. answer: null → "Pendiente de definir". */
export const FAQ = [
  {
    group: 'Envíos',
    items: [
      { q: '¿Dónde enviáis?', a: null },
      { q: '¿Cuánto tarda mi pedido?', a: null },
      { q: '¿Cuánto cuesta el envío?', a: null },
      { q: '¿Puedo enviar un pedido como regalo?', a: null },
    ],
  },
  {
    group: 'Producto',
    items: [
      { q: '¿Cómo debo conservar el panettone?', a: null },
      { q: '¿Qué alérgenos contiene?', a: 'Consulta la ficha de cada producto. La información definitiva de alérgenos se publicará en cada ficha antes de abrir la venta; si tienes cualquier duda, escríbenos antes de comprar.' },
      { q: '¿Cuándo estarán disponibles los turrones?', a: 'Nuestra colección de turrones está en desarrollo. Suscríbete a la newsletter para enterarte en cuanto esté lista.' },
    ],
  },
  {
    group: 'Pedidos y pagos',
    items: [
      { q: '¿Cómo puedo pagar?', a: 'El pago online se activará próximamente mediante una pasarela de pago segura. MIGA nunca te pedirá los datos de tu tarjeta por email o teléfono.' },
      { q: '¿Qué ocurre si mi pedido llega dañado?', a: null },
      { q: '¿Puedo cancelar o modificar mi pedido?', a: null },
    ],
  },
];
