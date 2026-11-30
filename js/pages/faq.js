/** MIGA — FAQ de compra y envíos (contenido en data/content.js) */
import { FAQ } from '../../data/content.js';
import { qs, esc, pendingHTML } from '../core/utils.js';
import { accordionHTML } from '../components/accordion.js';

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');

export function init() {
  const root = qs('[data-faq]');
  const nav = qs('[data-faq-nav]');
  if (!root) return;
  root.innerHTML = FAQ.map(
    (g) => `<section class="faq__group" id="${slug(g.group)}" aria-labelledby="faq-${slug(g.group)}" data-reveal>
      <h2 id="faq-${slug(g.group)}">${esc(g.group)}</h2>
      ${accordionHTML(
        g.items.map((it) => ({
          title: esc(it.q),
          body: it.a ? `<p>${esc(it.a)}</p>` : `<p>${pendingHTML('Respuesta pendiente de definir')}</p>`,
        })),
        { variant: 'accordion__trigger--q' }
      )}
    </section>`
  ).join('');
  if (nav) nav.innerHTML = FAQ.map((g) => `<a class="link" href="#${slug(g.group)}">${esc(g.group)}</a>`).join('');
}
