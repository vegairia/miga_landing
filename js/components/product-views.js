/**
 * MIGA — Vistas de producto reutilizables (listados, turrones, relacionados)
 * Todo se alimenta de data/products.js.
 */
import { esc, priceHTML, productUrl, pad2, ICONS } from '../core/utils.js';
import { isPurchasable, isSoldOut } from '../../data/products.js';
import { mediaHTML } from './media.js';
import { awardInlineHTML } from './award.js';
import { buyButtonHTML, qtyHTML } from './cart-ui.js';
import { stockHTML } from './stock.js';

export const toneOf = (p) => ({ light: 'light', warm: 'warm', dark: 'dark' })[p.tone] || 'light';

export function statusTagHTML(p) {
  if (p.comingSoon) return '<span class="tag tag--soon tag--dot">Próximamente</span>';
  if (isSoldOut(p)) return '<span class="tag tag--soldout">Agotado</span>';
  return '';
}

/** Fila editorial para listados de tienda (alterna lado con `index`). */
export function productRowHTML(p, index = 0) {
  const flip = index % 2 === 1;
  return `<article class="product-row ${flip ? 'product-row--flip' : ''} product-row--${toneOf(p)}" data-reveal>
    <a class="product-row__media hover-zoom" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">
      ${mediaHTML(p.images?.[0], { tone: toneOf(p) })}
    </a>
    <div class="product-row__info" data-qty-scope>
      <p class="product-row__index num">${pad2(index + 1)}</p>
      ${p.award ? `<div class="product-row__award">${awardInlineHTML()}</div>` : ''}
      <h3 class="product-row__name"><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
      <p class="product-row__subtitle">${esc(p.subtitle)}</p>
      <p class="product-row__desc">${esc(p.description)}</p>
      <dl class="spec">
        <div><dt>Peso</dt><dd>${p.weight ? esc(p.weight) : '—'}</dd></div>
        <div><dt>Precio</dt><dd>${priceHTML(p.price)}</dd></div>
      </dl>
      ${stockHTML(p)}
      <div class="product-row__actions">
        ${statusTagHTML(p)}
        ${isPurchasable(p) ? buyButtonHTML(p) : ''}
        <a class="text-btn link" href="${productUrl(p)}">Ver producto</a>
      </div>
    </div>
  </article>`;
}

/** Tarjeta "próximamente" (turrones). No se puede añadir a la cesta. */
export function comingSoonCardHTML(p, index = 0) {
  return `<article class="soon-card" data-reveal style="--d:${index * 90}ms">
    ${mediaHTML(p.images?.[0], { tone: toneOf(p) === 'light' ? 'harina' : toneOf(p), ratio: p.images?.[0]?.ratio || '3/2' })}
    <div class="soon-card__body">
      <div class="soon-card__top"><span class="soon-card__n num">${pad2(index + 1)}</span>${statusTagHTML(p)}</div>
      <h3 class="soon-card__name">${esc(p.name)}</h3>
      <p class="soon-card__desc">${esc(p.description)}</p>
      ${
        p.comingSoon
          ? `<a class="text-btn link" href="/newsletter/">Avísame cuando esté</a>`
          : `<a class="text-btn link" href="${productUrl(p)}">Ver producto</a>`
      }
    </div>
  </article>`;
}

/** Tarjeta compacta para "También te puede gustar". */
export function relatedCardHTML(p, index = 0) {
  return `<article class="related-card hover-zoom" data-reveal style="--d:${index * 90}ms">
    <a href="${productUrl(p)}" class="related-card__link">
      ${mediaHTML(p.images?.[0], { tone: toneOf(p), ratio: '4/5' })}
      <div class="related-card__body">
        <h3 class="related-card__name">${esc(p.name)}</h3>
        ${p.weight ? `<p class="related-card__meta">${esc(p.weight)}</p>` : ''}
        ${p.comingSoon ? statusTagHTML(p) : priceHTML(p.price)}
        ${stockHTML(p, { compact: true })}
      </div>
    </a>
  </article>`;
}

export { qtyHTML, buyButtonHTML, ICONS };
