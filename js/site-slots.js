/**
 * MIGA — Inyección de datos globales en HTML
 * Cualquier elemento con data-site="<clave>" recibe el valor de site-config.
 * Valores null → "Pendiente de definir".
 *
 *   data-site="email" | "phone" | "instagram" | "city" | "address" | "hours"
 *            | "brand" | "fullName" | "claim" | "shipping" | "responseTime"
 *            | "company" | "taxId" | "registeredAddress"
 */
import { SITE } from '../data/site-config.js';
import { esc, qsa, pendingHTML } from './core/utils.js';

const c = SITE.contact;

const RESOLVERS = {
  brand: () => esc(SITE.brand.name),
  fullName: () => esc(SITE.brand.fullName),
  claim: () => esc(SITE.brand.claim),
  email: () => (c.email ? `<a class="link link--static" href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : pendingHTML()),
  phone: () => (c.phone ? `<a class="link link--static" href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a>` : pendingHTML()),
  instagram: () => (c.instagram ? `<a class="link link--static" href="${esc(c.instagram.url)}" target="_blank" rel="noopener">${esc(c.instagram.handle)}</a>` : pendingHTML()),
  city: () => esc([c.address.city, c.address.region].filter(Boolean).join(', ')),
  address: () => {
    const a = c.address;
    if (!a.street) return `${pendingHTML('Dirección pendiente de definir')}<br>${esc([a.city, a.region].filter(Boolean).join(', '))}`;
    const line = [a.street, [a.postalCode, a.city].filter(Boolean).join(' '), a.region].filter(Boolean).map(esc).join('<br>');
    return a.mapsUrl ? `${line}<br><a class="link link--static" href="${esc(a.mapsUrl)}" target="_blank" rel="noopener">Cómo llegar</a>` : line;
  },
  hours: () => {
    const H = c.hours || {};
    const names = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const order = [1, 2, 3, 4, 5, 6, 0];
    if (!order.some((d) => H[d] != null)) return pendingHTML('Horarios pendientes de definir');
    return `<table class="hours">${order
      .map((d) => {
        const v = H[d];
        const txt = v == null ? '—' : v.length ? v.map(([o, cl]) => `${o}–${cl}`).join(' · ') : 'Cerrado';
        return `<tr><th scope="row">${names[d]}</th><td>${esc(txt)}</td></tr>`;
      })
      .join('')}</table>`;
  },
  shipping: () => esc(SITE.commerce.shippingMessage),
  responseTime: () => (SITE.contactForm.responseTime ? esc(SITE.contactForm.responseTime) : pendingHTML()),
  company: () => (SITE.legal.companyName ? esc(SITE.legal.companyName) : pendingHTML()),
  taxId: () => (SITE.legal.taxId ? esc(SITE.legal.taxId) : pendingHTML()),
  registeredAddress: () => (SITE.legal.registeredAddress ? esc(SITE.legal.registeredAddress) : pendingHTML()),
};

export function fillSiteSlots(root = document) {
  qsa('[data-site]', root).forEach((el) => {
    const fn = RESOLVERS[el.dataset.site];
    if (fn) el.innerHTML = fn();
  });
  qsa('[data-site-mailto]', root).forEach((el) => c.email && el.setAttribute('href', `mailto:${c.email}`));
  qsa('[data-site-instagram]', root).forEach((el) => c.instagram && el.setAttribute('href', c.instagram.url));
  qsa('[data-site-instagram-handle]', root).forEach((el) => c.instagram && (el.textContent = c.instagram.handle));
}
