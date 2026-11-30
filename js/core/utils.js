/** MIGA — utilidades compartidas */
import { SITE, PENDING_LABEL } from '../../data/site-config.js';

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const isPending = (v) => v === null || v === undefined || v === '';

/** Etiqueta visual para datos aún no definidos. */
export const pendingHTML = (label = PENDING_LABEL) => `<span class="pending">${esc(label)}</span>`;

/** Devuelve el valor escapado o la etiqueta "Pendiente de definir". */
export const valueOrPending = (v, label) => (isPending(v) ? pendingHTML(label) : esc(v));

const moneyFmt = new Intl.NumberFormat(SITE.commerce.locale, { style: 'currency', currency: SITE.commerce.currency });
export const formatMoney = (n) => moneyFmt.format(n);

/** HTML de precio; si es null muestra "Precio pendiente de definir". */
export const priceHTML = (price, cls = '') =>
  isPending(price)
    ? `<span class="price price--pending ${cls}">Precio ${PENDING_LABEL.toLowerCase()}</span>`
    : `<span class="price num ${cls}">${formatMoney(price)}</span>`;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** URL de ficha. Funciona en cualquier hosting estático (carpeta /producto/ + ?p=slug). */
export const productUrl = (p) => `/producto/?p=${encodeURIComponent(p.slug)}`;

/** Slug del producto desde /producto/<slug> o ?p=<slug> */
export function slugFromLocation() {
  const m = location.pathname.match(/\/producto\/([^/?#]+)/);
  if (m && m[1] !== 'index.html') return decodeURIComponent(m[1]);
  return new URLSearchParams(location.search).get('p');
}

export const pad2 = (n) => String(n).padStart(2, '0');

export const ICONS = {
  arrow: '<svg class="btn__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1 8h13M9.5 3.5 14 8l-4.5 4.5" stroke="currentColor" stroke-width="1.1"/></svg>',
  check: '<svg class="check" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8.5 6.2 12 13.5 4.5" stroke="currentColor" stroke-width="1.3"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8.5h14l-1 12H6l-1-12Z" stroke="currentColor" stroke-width="1.15"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" stroke="currentColor" stroke-width="1.15"/></svg>',
  close: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14" stroke="currentColor" stroke-width="1.1"/></svg>',
  minus: '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1 6h10" stroke="currentColor" stroke-width="1.1"/></svg>',
  plus: '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1 6h10M6 1v10" stroke="currentColor" stroke-width="1.1"/></svg>',
  info: '<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="8" stroke="currentColor" stroke-width="1"/><path d="M9 8v5M9 5.2v.1" stroke="currentColor" stroke-width="1.2"/></svg>',
};

/** Actualiza <title>, meta description y OG en páginas dinámicas. */
export function setMeta({ title, description, image }) {
  if (title) {
    document.title = title;
    qs('meta[property="og:title"]')?.setAttribute('content', title);
  }
  if (description) {
    qs('meta[name="description"]')?.setAttribute('content', description);
    qs('meta[property="og:description"]')?.setAttribute('content', description);
  }
  if (image) qs('meta[property="og:image"]')?.setAttribute('content', image);
}
