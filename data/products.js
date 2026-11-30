/**
 * MIGA — Catálogo de producto
 * ------------------------------------------------------------------
 * Añadir / quitar / activar productos SOLO desde este archivo.
 * Ningún componente tiene productos hardcodeados.
 *
 * Campos:
 *  id, slug          identificadores únicos (slug = URL /producto/<slug>)
 *  category          'panettone' | 'turron'
 *  name, subtitle    texto visible
 *  description       párrafo corto
 *  story             storytelling ampliado (array de párrafos) o null
 *  weight            texto ("500 g") o null
 *  price             número en euros (p. ej. 32.5) o null = pendiente
 *  currency          'EUR'
 *  sku               referencia o null (necesario para schema Product)
 *  images            [{ src, alt, label, ratio, width, height }]
 *                    src: null → se muestra placeholder de marca con `label`
 *  ingredients       texto o null = pendiente
 *  allergens         texto o null = pendiente
 *  conservation      texto o null = pendiente
 *  award             true si el reconocimiento de SITE.award aplica
 *  available         true = se puede comprar (si no es comingSoon)
 *  stock             unidades disponibles (número), 0 = agotado, null = no se muestra
 *  batchSize         tirada/lote total (opcional) → barra de stock que se vacía
 *  featured          aparece en la Home
 *  comingSoon        true → visible pero NO se puede añadir a la cesta
 *  active            false → no se muestra en ninguna parte
 *  tone              'light' | 'warm' | 'dark' (dirección de arte)
 *  order             orden de aparición
 */

/** Foto real: genera src + srcset (700 / 1200 px) desde /assets/images/<nombre>-700|1200.jpg */
const IMG = (name, alt, label, ratio = '4/5', w = 1122) => ({
  src: `/assets/images/${name}-1200.jpg`,
  srcset: `/assets/images/${name}-700.jpg 700w, /assets/images/${name}-1200.jpg ${w}w`,
  alt, label, ratio, width: 1200, height: ratio === '1/1' ? 1200 : 1500,
});

const PH = (label, ratio = '4/5') => ({ src: null, alt: '', label, ratio, width: 1200, height: ratio === '1/1' ? 1200 : ratio === '3/2' ? 800 : 1500 });

export const CATEGORIES = {
  panettone: {
    id: 'panettone',
    slug: 'panettones',
    name: 'Panettones',
    eyebrow: 'Colección de invierno',
    intro: 'Tres panettones de 500 g. Masa trabajada sin prisa, con técnica de obrador y producto pensado para compartir.',
  },
  turron: {
    id: 'turron',
    slug: 'turrones',
    name: 'Turrones',
    eyebrow: 'Próximamente',
    title: 'El invierno continúa.',
    intro: 'Nuestra colección de turrones artesanos está llegando.',
  },
};

export const PRODUCTS = [
  {
    id: 'panettone-clasico',
    slug: 'panettone-clasico',
    category: 'panettone',
    name: 'Panettone Clásico',
    subtitle: 'Tradicional, con frutas',
    description: 'El panettone en su forma más reconocible: masa tierna y aromática con frutas, elaborada con el tiempo que pide.',
    story: [
      'El punto de partida de todo obrador que se toma en serio el panettone. Una receta tradicional en la que cada fase —amasado, reposo, fermentación y horneado— marca el resultado final.',
    ],
    weight: '500 g',
    price: null,
    currency: 'EUR',
    sku: null,
    images: [      IMG('panettone-clasico-corte', 'Panettone Clásico cortado: miga alveolada con pasas y fruta confitada', 'PANETTONE CLÁSICO — CORTE', '4/5'),

      IMG('panettone-clasico', 'Panettone Clásico MIGA cortado, con frutas', 'PANETTONE CLÁSICO — PRODUCT SHOT', '4/5', 1200),
      IMG('panettone-clasico-detalle', 'Panettone Clásico con una porción servida', 'PANETTONE CLÁSICO — DETALLE MIGA', '1/1', 1086),
    ],
    ingredients: null, // PENDIENTE: lista definitiva de frutas e ingredientes
    allergens: null,
    conservation: null,
    award: false,
    available: true,
    stock: 18, // ⚠ VALOR DE EJEMPLO — sustituir por el stock real
    batchSize: 40, // ⚠ EJEMPLO — tirada total
    featured: true,
    comingSoon: false,
    active: true,
    tone: 'light',
    order: 1,
  },
  {
    id: 'panettone-chocolate',
    slug: 'panettone-chocolate',
    category: 'panettone',
    name: 'Panettone de Chocolate',
    subtitle: 'Masa de chocolate con chocolate',
    description: 'Nuestra pieza insignia. Masa de chocolate con chocolate, reconocida entre los mejores panettones de chocolate de España.',
    story: [
      'Aquí el chocolate está en la propia masa y vuelve a aparecer en cada corte. Un equilibrio que exige precisión: intensidad sin perder la ligereza de la miga.',
      'Es el panettone con el que MIGA ha obtenido el reconocimiento como 3.er Mejor Panettone de Chocolate de España.',
    ],
    weight: '500 g',
    price: null,
    currency: 'EUR',
    sku: null,
    images: [
      IMG('panettone-tres-chocolates-corte', 'Panettone de Chocolate MIGA cortado: masa de chocolate con pepitas de chocolate', 'PANETTONE CHOCOLATE — CORTE', '4/5'),
      IMG('panettone-tres-chocolates', 'Panettone de Chocolate MIGA con porciones cortadas', 'PANETTONE CHOCOLATE — PRODUCT SHOT', '4/5', 1024),
      IMG('panettone-tres-chocolates-detalle', 'Interior del Panettone de Chocolate: miga de chocolate alveolada', 'PANETTONE CHOCOLATE — DETALLE', '1/1'),
    ],
    ingredients: null,
    allergens: null,
    conservation: null,
    award: true,
    available: true,
    stock: 4, // ⚠ VALOR DE EJEMPLO — sustituir por el stock real
    batchSize: 40, // ⚠ EJEMPLO
    featured: true,
    comingSoon: false,
    active: true,
    tone: 'warm',
    order: 2,
  },
  {
    id: 'panettone-tres-chocolates',
    slug: 'panettone-tres-chocolates',
    category: 'panettone',
    name: 'Panettone Tres Chocolates',
    subtitle: 'Masa tradicional con chocolate · negro, con leche y blanco',
    description: 'Masa clara de panettone tradicional con chocolate negro, chocolate con leche y chocolate blanco.',
    story: [
      'La masa clara del panettone tradicional, con todo su aroma y su estructura, recibe tres chocolates —negro, con leche y blanco— que acompañan sin tapar la masa.',
    ],
    weight: '500 g',
    price: null,
    currency: 'EUR',
    sku: null,
    images: [
      IMG('panettone-chocolate', 'Panettone Tres Chocolates MIGA', 'PANETTONE TRES CHOCOLATES — PRODUCT SHOT', '4/5', 1024),
      IMG('panettone-chocolate-corte', 'Corte del Panettone Tres Chocolates: masa tradicional con chocolate', 'PANETTONE TRES CHOCOLATES — CORTE', '1/1'),
      IMG('panettone-chocolate-regalo', 'Panettone Tres Chocolates envuelto para regalo junto a una porción', 'PANETTONE TRES CHOCOLATES — PACKAGING', '1/1'),
    ],
    ingredients: null,
    allergens: null,
    conservation: null,
    award: false,
    available: true,
    stock: 1, // ⚠ VALOR DE EJEMPLO — sustituir por el stock real
    batchSize: 30, // ⚠ EJEMPLO
    featured: true,
    comingSoon: false,
    active: true,
    tone: 'dark',
    order: 3,
  },

  // --- TURRONES (placeholders: variedades por decidir) ---------------
  {
    id: 'turron-clasico',
    slug: 'turron-clasico',
    category: 'turron',
    name: 'Turrón Clásico',
    subtitle: 'Próximamente',
    description: 'Variedad en desarrollo. Publicaremos receta, formato y disponibilidad cuando esté lista.',
    story: null,
    weight: null,
    price: null,
    currency: 'EUR',
    sku: null,
    images: [PH('TURRÓN CLÁSICO — PRODUCT SHOT', '3/2')],
    ingredients: null,
    allergens: null,
    conservation: null,
    award: false,
    available: false,
    stock: null,
    featured: true,
    comingSoon: true,
    active: true,
    tone: 'light',
    order: 10,
  },
  {
    id: 'turron-chocolate',
    slug: 'turron-chocolate',
    category: 'turron',
    name: 'Turrón de Chocolate',
    subtitle: 'Próximamente',
    description: 'Variedad en desarrollo. Publicaremos receta, formato y disponibilidad cuando esté lista.',
    story: null,
    weight: null,
    price: null,
    currency: 'EUR',
    sku: null,
    images: [PH('TURRÓN CHOCOLATE — PRODUCT SHOT', '3/2')],
    ingredients: null,
    allergens: null,
    conservation: null,
    award: false,
    available: false,
    stock: null,
    featured: true,
    comingSoon: true,
    active: true,
    tone: 'dark',
    order: 11,
  },
  {
    id: 'turron-proximamente',
    slug: 'turron-nueva-elaboracion',
    category: 'turron',
    name: 'Nueva elaboración',
    subtitle: 'En el obrador',
    description: 'Estamos trabajando en más variedades. Suscríbete a la newsletter para conocerlas antes que nadie.',
    story: null,
    weight: null,
    price: null,
    currency: 'EUR',
    sku: null,
    images: [PH('TURRÓN — EN DESARROLLO', '3/2')],
    ingredients: null,
    allergens: null,
    conservation: null,
    award: false,
    available: false,
    stock: null,
    featured: true,
    comingSoon: true,
    active: true,
    tone: 'warm',
    order: 12,
  },
];

/* ------------------------------------------------------------------ */
/* Helpers de consulta — usar siempre estos en lugar de filtrar a mano */

const sorted = (list) => [...list].sort((a, b) => a.order - b.order);

export const getActiveProducts = () => sorted(PRODUCTS.filter((p) => p.active));
export const getProductsByCategory = (cat) => getActiveProducts().filter((p) => p.category === cat);
export const getFeatured = (cat) => getActiveProducts().filter((p) => p.featured && (!cat || p.category === cat));
export const getProductBySlug = (slug) => getActiveProducts().find((p) => p.slug === slug) || null;
export const getProductById = (id) => PRODUCTS.find((p) => p.id === id) || null;

/** Un producto se puede añadir a la cesta solo si está activo, disponible, no es "próximamente" y no está agotado. */
export const isPurchasable = (p) =>
  !!p && p.active && p.available && !p.comingSoon && (p.stock === null || p.stock > 0);

export const isSoldOut = (p) => !!p && !p.comingSoon && (p.available === false || p.stock === 0);

/** Máximo de unidades que se pueden tener en la cesta de un producto. */
export const maxUnits = (p, cap = Infinity) => (p && typeof p.stock === 'number' ? Math.min(cap, p.stock) : cap);

/**
 * Estado de stock para la UI.
 *  level: 'none' (sin dato) | 'ok' | 'low' | 'last' | 'out'
 */
export function stockState(p, threshold = 5) {
  if (!p || p.comingSoon || typeof p.stock !== 'number') return { level: 'none', units: null };
  if (p.stock <= 0 || p.available === false) return { level: 'out', units: 0 };
  if (p.stock === 1) return { level: 'last', units: 1 };
  if (p.stock <= threshold) return { level: 'low', units: p.stock };
  return { level: 'ok', units: p.stock };
}

/** Relacionados: primero comprables (misma categoría antes), y si faltan, se completan con "próximamente". */
export const getRelated = (product, n = 3) => {
  const others = getActiveProducts().filter((p) => p.id !== product.id);
  const rank = (p) => (p.comingSoon ? 2 : 0) + (p.category === product.category ? 0 : 1);
  return others.sort((a, b) => rank(a) - rank(b) || a.order - b.order).slice(0, n);
};
