/**
 * MIGA — Tienda y páginas de categoría
 * <body data-page="shop">                     → todas las categorías
 * <body data-page="category" data-category="panettone|turron">
 */
import { CATEGORIES, getProductsByCategory } from '../../data/products.js';
import { qs, esc } from '../core/utils.js';
import { productRowHTML, comingSoonCardHTML } from '../components/product-views.js';

function categoryBlockHTML(catId, { showHead = true } = {}) {
  const cat = CATEGORIES[catId];
  const items = getProductsByCategory(catId);
  if (!items.length) return '';
  const allSoon = items.every((p) => p.comingSoon);
  const list = allSoon
    ? `<div class="soon-grid">${items.map(comingSoonCardHTML).join('')}</div>`
    : `<div class="product-list">${items.map(productRowHTML).join('')}</div>`;
  return `<section class="category-block" id="${esc(cat.slug)}" aria-labelledby="cat-${esc(catId)}">
    ${
      showHead
        ? `<div class="category-block__head" data-reveal>
        <h2 id="cat-${esc(catId)}">${esc(cat.title || cat.name)}</h2>
        <a class="text-btn link" href="/${esc(cat.slug)}/">${esc(cat.name)} · ${items.length}</a>
      </div>
      <p class="category-block__intro" data-reveal>${esc(cat.intro)}</p>`
        : `<h2 class="visually-hidden" id="cat-${esc(catId)}">${esc(cat.name)}</h2>`
    }
    ${list}
  </section>`;
}

export function init(page) {
  const root = qs('[data-shop]');
  if (!root) return;
  if (page === 'category') {
    const catId = document.body.dataset.category;
    const cat = CATEGORIES[catId];
    const t = qs('[data-category-title]');
    const i = qs('[data-category-intro]');
    if (t && cat) t.textContent = cat.title || cat.name;
    if (i && cat) i.textContent = cat.intro;
    root.innerHTML = categoryBlockHTML(catId, { showHead: false }) || emptyHTML();
    return;
  }
  root.innerHTML = Object.keys(CATEGORIES).map((c) => categoryBlockHTML(c)).join('') || emptyHTML();
}

const emptyHTML = () => `<div class="empty-state"><span class="empty-state__pattern" aria-hidden="true"></span><h2>Muy pronto</h2><p>Estamos preparando la próxima hornada.</p></div>`;
