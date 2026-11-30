/**
 * MIGA — Configuración global del sitio
 * ------------------------------------------------------------------
 * ÚNICA fuente de verdad para datos de marca, contacto, envíos,
 * premio y newsletter. Ningún HTML repite estos valores: se inyectan
 * en tiempo de ejecución (header, footer, contacto, FAQ, checkout…).
 *
 * Convención: cualquier valor `null` se muestra al usuario como
 * PENDING_LABEL ("Pendiente de definir") o se oculta, según el contexto.
 * NO sustituyas `null` por datos inventados: rellena solo con datos reales.
 */

export const PENDING_LABEL = 'Pendiente de definir';

export const SITE = {
  brand: {
    name: 'MIGA',
    fullName: 'MIGA — Obrador & Café',
    descriptor: 'Obrador & Café',
    claim: 'Origen · Técnica · Café',
    established: 2026,
  },

  /** URL pública definitiva (para canonical / Open Graph). */
  siteUrl: 'https://estoesmiga.com', // PENDIENTE: confirmar dominio definitivo

  contact: {
    // Tomados de la web actual. Confirmar antes de publicar.
    email: 'info@estoesmiga.com',
    phone: null, // PENDIENTE
    instagram: { handle: '@estoesmiga', url: 'https://www.instagram.com/estoesmiga/' },
    address: {
      street: "Carrer de l'Obrador 24",
      city: 'El Prat de Llobregat',
      region: 'Barcelona',
      postalCode: null, // PENDIENTE (opcional)
      // Búsqueda de Google Maps a partir de la dirección (sustituir por el enlace exacto de la ficha si se prefiere)
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Carrer%20de%20l'Obrador%2024%2C%20El%20Prat%20de%20Llobregat",
      /**
       * URL de inserción del mapa. Por privacidad el mapa solo se carga
       * cuando la persona pulsa "Ver mapa".
       */
      mapEmbedUrl: "https://www.google.com/maps?q=Carrer%20de%20l'Obrador%2024%2C%20El%20Prat%20de%20Llobregat&output=embed",
    },
    /**
     * Horario semanal. Una entrada por día (0 = domingo … 6 = sábado).
     * Cada día: array de tramos ['HH:MM', 'HH:MM'];  [] = cerrado;  null = pendiente.
     * La sección "Visítanos" muestra "Abierto ahora / Cerrado" con la hora de Madrid.
     */
    hours: {
      0: [], // domingo — cerrado
      1: [], // lunes — cerrado
      2: [['08:00', '14:00'], ['17:00', '20:00']], // martes
      3: [['08:00', '14:00'], ['17:00', '20:00']], // miércoles
      4: [['08:00', '14:00'], ['17:00', '20:00']], // jueves
      5: [['08:00', '14:00'], ['17:00', '20:00']], // viernes
      6: [['08:00', '14:00'], ['17:00', '20:00']], // sábado
    },
    hoursNote: null, // p. ej. "Festivos: consultar en Instagram"
  },

  /** Sección "Visítanos" (Home). */
  visit: {
    eyebrow: 'Visítanos',
    title: 'Ven a por tu panettone (y quédate a por un café).',
    intro: 'El obrador y la barra de café de especialidad, en el mismo espacio.',
  },

  /**
   * Reconocimiento. Edita aquí la denominación oficial cuando se confirme.
   * `rank` y `title` se muestran siempre; `contest`, `organizer` y `year`
   * solo si tienen valor.
   */
  award: {
    rank: '3.er',
    rankNumeral: '03',
    title: 'Mejor Panettone de Chocolate de España',
    contest: 'Millor Panettone Artesà de Xocolata d’Espanya',
    organizer: 'Gremi de Pastisseria de Barcelona',
    year: 2026,
    productId: 'panettone-chocolate',
  },

  commerce: {
    currency: 'EUR',
    locale: 'es-ES',
    shippingEnabled: false, // Fase 1: envíos aún no configurados
    shippingMessage: 'La forma de entrega y sus gastos se eligen en la pasarela de pago, antes de pagar.',
    shippingZones: null, // PENDIENTE
    shippingCarrier: null, // PENDIENTE
    deliveryTime: null, // PENDIENTE
    orderDeadline: null, // PENDIENTE: fecha límite de pedidos de temporada
    /**
     * Mientras sea false, el checkout muestra "Pago online próximamente".
     * Se SOBRESCRIBE con el valor del servidor (miga-privado/config.php → payments_enabled)
     * al cargar la página (js/core/inventory.js). No hace falta tocarlo aquí.
     */
    onlinePaymentEnabled: false,
    maxQuantityPerItem: 10,
    /**
     * Stock: con `stock` numérico en products.js se muestra cuántas unidades
     * quedan. Por debajo de este umbral aparece el aviso de "últimas unidades".
     * IMPORTANTE: en esta fase el stock es estático (products.js). En la fase 2
     * debe venir del backend y descontarse con cada pedido confirmado.
     */
    lowStockThreshold: 5,
    showStockCount: true, // false = solo avisos de "últimas unidades", sin número exacto
    cartStorageKey: 'miga.cart.v1',
    /** Páginas legales enlazadas en la casilla de aceptación del checkout. */
    termsUrl: '/aviso-legal/',
    privacyUrl: '/privacidad/',
    lastOrderStorageKey: 'miga.lastOrder.v1',
  },

  newsletter: {
    title: 'Lo bueno necesita tiempo.',
    copy: 'Recibe lanzamientos, nuevas elaboraciones y novedades de MIGA.',
    /**
     * provider: 'none' | 'endpoint'
     *  - 'endpoint': POST JSON { email } a `endpoint` (Mailchimp/Brevo vía
     *    backend propio, formulario de SiteGround, etc.).
     *  - 'none': el formulario valida y avisa de que el alta online se
     *    activará en breve (no simula una suscripción).
     * NOTA: no se ha recibido el código de la web actual; si existía una
     * integración, configúrala aquí para conservarla.
     */
    provider: 'mailerlite',
    /** Formulario de MailerLite de la web anterior (cuenta 2312641). Las altas llegan a ese formulario/grupo. */
    mailerlite: { action: 'https://assets.mailerlite.com/jsonp/2312641/forms/186483952875209845/subscribe' },
    endpoint: null,
    consentText: 'Acepto recibir comunicaciones de MIGA. Puedes darte de baja cuando quieras.',
  },

  contactForm: {
    /** Si hay endpoint se envía por POST; si no, se abre el cliente de correo (mailto). */
    endpoint: null,
    reasons: ['Pedido', 'Producto', 'Prensa', 'Colaboración', 'Otro'],
    responseTime: null, // PENDIENTE: p. ej. "24–48 h"
  },

  legal: {
    companyName: 'Sergio Ayoze Valiente Piedrafita',
    taxId: '47617246R',
    registeredAddress: 'El Prat de Llobregat, Barcelona',
  },

  /** Muestra etiquetas "Pendiente de definir" visibles (útil en revisión). */
  showPendingLabels: true,
};
