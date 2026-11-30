/** MIGA — Acordeón accesible (botón real + aria-expanded; animación height+opacity vía CSS grid) */
import { qsa } from '../core/utils.js';

let uid = 0;
export function accordionHTML(items, { variant = '', level = 3 } = {}) {
  return `<div class="accordion" data-accordion>${items
    .map(({ title, body, open = false }) => {
      const id = `acc-${++uid}`;
      return `<div class="accordion__item">
      <h${level} style="font:inherit"><button class="accordion__trigger ${variant}" type="button" aria-expanded="${open}" aria-controls="${id}" id="${id}-t">
        <span>${title}</span><span class="accordion__icon" aria-hidden="true"></span></button></h${level}>
      <div class="accordion__panel ${open ? 'is-open' : ''}" id="${id}" role="region" aria-labelledby="${id}-t" ${open ? '' : 'inert'}><div><div class="accordion__body">${body}</div></div></div>
    </div>`;
    })
    .join('')}</div>`;
}

let bound = false;
export function initAccordions() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.accordion__trigger');
    if (!t) return;
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
    panel.toggleAttribute('inert', !open);
  });
}

export const closeAll = (root) => qsa('.accordion__trigger[aria-expanded="true"]', root).forEach((t) => t.click());
