/**
 * MIGA — Ficha de producto (plantilla única: /producto/<slug>)
 * Toda la información sale de data/products.js. Lo no confirmado se
 * muestra como "Pendiente de definir".
 */
import { SITE } from '../data/site-config.js';
import { CATEGORIES, getProductBySlug, getRelated, isPurchasable, isSoldOut, maxUnits } from '../data/products.js';
import { stockHTML } from './components/stock.js';
import { PROCESS_STEPS } from '../data/content.js';
import { qs, esc, priceHTML, valueOrPending, slugFromLocation, setMeta, productUrl, pendingHTML } from './core/utils.js';
import { mediaHTML } from './components/media.js';
import { awardPlaqueHTML, awardFullText } from './components/award.js';
import { accordionHTML } from './components/accordion.js';
import { buyButtonHTML, qtyHTML } from './components/cart-ui.js';
import { relatedCardHTML, toneOf, statusTagHTML } from './components/product-views.js';

export function init() {
  const root = qs('[data-product]');
  const slug = slugFromLocation();
  const p = slug && getProductBySlug(slug);

  if (!p) return renderMissing(root);

  const cat = CATEGORIES[p.category];
  const tone = toneOf(p);
  document.body.dataset.productTone = p.tone;

  setMeta({
    title: `${p.name}${p.weight ? ` · ${p.weight}` : ''} — ${SITE.brand.fullName}`,
    description: `${p.description}${p.award ? ` ${awardFullText()}.` : ''}`,
  });
  const canonical = qs('link[rel="canonical"]');
  if (canonical) canonical.href = `${SITE.siteUrl}${productUrl(p)}`;
  qs('meta[property="og:url"]')?.setAttribute('content', `${SITE.siteUrl}${productUrl(p)}`);

  // Con stock numérico se usa el indicador de stock (unidades + avisos); sin él, un texto simple.
  const availability =
    stockHTML(p) ||
    (p.comingSoon
      ? '<p class="pdp__availability pdp__availability--off">Próximamente</p>'
      : isSoldOut(p)
        ? '<p class="pdp__availability pdp__availability--off">Agotado temporalmente</p>'
        : '<p class="pdp__availability">Disponible para pedido</p>');

  const info = [
    { title: 'Ingredientes', body: p.ingredients ? `<p>${esc(p.ingredients)}</p>` : `<p>${pendingHTML()}</p>` },
    { title: 'Alérgenos', body: p.allergens ? `<p>${esc(p.allergens)}</p>` : `<p>${pendingHTML()}</p><p>Si tienes alguna alergia o intolerancia, escríbenos antes de comprar.</p>` },
    { title: 'Conservación', body: p.conservation ? `<p>${esc(p.conservation)}</p>` : `<p>${pendingHTML()}</p>` },
    { title: 'Envíos', body: `<p>${esc(SITE.commerce.shippingMessage)}</p><p><a class="link link--static" href="/faq/">Preguntas frecuentes de compra y envíos</a></p>` },
  ];

  const gallery = p.images.map((img, i) => mediaHTML({ ...img, alt: img.alt || `${p.name}` }, { tone: i === 0 ? tone : i === 1 ? 'warm' : 'light', eager: i === 0, ratio: i === 0 ? '4/5' : '1/1', hover: true })).join('');

  root.innerHTML = `
  <section class="pdp section--flush-top ${p.tone === 'dark' ? '' : ''}" data-header-tone="light">
    <div class="container pdp__grid">
      <div class="pdp__gallery" aria-label="Galería de ${esc(p.name)}">${gallery}</div>

      <div class="pdp__panel" data-qty-scope id="pdp-panel">
        <nav aria-label="Ruta"><ol class="breadcrumb" role="list">
          <li><a href="/">Inicio</a></li><li><a href="/tienda/">Tienda</a></li>
          <li><a href="/${esc(cat.slug)}/">${esc(cat.name)}</a></li><li aria-current="page">${esc(p.name)}</li>
        </ol></nav>
        <p class="eyebrow">${esc(cat.name)}${p.weight ? ` · ${esc(p.weight)}` : ''}</p>
        <h1 class="pdp__title">${esc(p.name)}</h1>
        <p class="pdp__subtitle">${esc(p.subtitle)}</p>
        ${p.award ? awardPlaqueHTML() : ''}
        <p class="pdp__desc">${esc(p.description)}</p>
        <dl class="spec">
          <div><dt>Peso</dt><dd>${valueOrPending(p.weight)}</dd></div>
          <div><dt>Precio</dt><dd>${priceHTML(p.price)}</dd></div>
        </dl>
        ${availability}
        ${
          isPurchasable(p)
            ? `<div class="pdp__buy" id="pdp-buy">${qtyHTML({ label: `Cantidad de ${p.name}`, max: maxUnits(p, SITE.commerce.maxQuantityPerItem) })}${buyButtonHTML(p)}</div>`
            : `<div class="cluster">${statusTagHTML(p)}<a class="btn btn--ghost" href="/newsletter/"><span class="btn__label">Avísame</span></a></div>`
        }
        <p class="pdp__note">${p.price === null ? 'Precio pendiente de confirmar. ' : ''}${esc(SITE.commerce.onlinePaymentEnabled ? '' : 'El pago online se activará próximamente: puedes preparar tu cesta.')}</p>
        <div class="pdp__accordion">${accordionHTML(info, { level: 2 })}</div>
      </div>
    </div>
  </section>

  ${
    p.story
      ? `<section class="section ${p.tone === 'dark' ? 'theme-dark' : 'theme-harina'}" data-header-tone="${p.tone === 'dark' ? 'dark' : 'light'}" aria-labelledby="story-title">
    <div class="container pdp__story">
      <figure class="pdp__story-media" data-reveal="clip">
        ${mediaHTML(p.images[1] || p.images[0], { tone: p.tone === 'dark' ? 'deep' : 'warm', ratio: '4/5' })}
        <figcaption class="label" style="margin-top:1rem">${esc(p.name)} · En corte</figcaption>
      </figure>
      <div class="pdp__story-text">
        <p class="section-index" data-reveal><b>01</b> La pieza</p>
        <h2 id="story-title" data-reveal>${esc(p.subtitle)}</h2>
        <hr class="rule rule--draw" data-draw>
        ${p.story.map((t, i) => `<p class="${i === 0 ? 'lead' : 'muted'}" data-reveal style="--d:${i * 100}ms">${esc(t)}</p>`).join('')}
      </div>
    </div>
  </section>`
      : ''
  }

  <section class="section theme-azucar" data-header-tone="light" aria-labelledby="pdp-process">
    <div class="container">
      <div class="section-head">
        <p class="section-index section-head__index" data-reveal><b>02</b> Proceso</p>
        <h2 class="section-head__title" id="pdp-process" data-reveal>Seis fases, ningún atajo.</h2>
        <p class="section-head__intro" data-reveal><a class="text-btn link link--static" href="/proceso/">Ver el proceso completo</a></p>
      </div>
      <ol class="pdp__process" role="list">${PROCESS_STEPS.map((s, i) => `<li data-reveal style="--d:${i * 70}ms"><span class="num">${esc(s.n)}</span><span>${esc(s.title)}</span></li>`).join('')}</ol>
    </div>
  </section>

  <section class="section theme-nata" data-header-tone="light" aria-labelledby="related-title">
    <div class="container">
      <div class="section-head">
        <p class="section-index section-head__index" data-reveal><b>03</b> Seguir descubriendo</p>
        <h2 class="section-head__title" id="related-title" data-reveal>También del obrador</h2>
      </div>
      <div class="related-grid">${getRelated(p).map(relatedCardHTML).join('')}</div>
    </div>
  </section>

  ${
    isPurchasable(p)
      ? `<div class="buy-bar" data-buy-bar data-qty-scope aria-hidden="true">
    <div class="buy-bar__info"><p class="buy-bar__name">${esc(p.name)}</p>${priceHTML(p.price)}</div>
    ${buyButtonHTML(p, { label: 'Añadir' })}
  </div>`
      : ''
  }`;

  injectSchema(p);
  initBuyBar();
}

/** Barra de compra inferior (móvil) visible cuando el CTA principal sale de pantalla. */
function initBuyBar() {
  const bar = qs('[data-buy-bar]');
  const target = qs('#pdp-buy');
  if (!bar || !target || !('IntersectionObserver' in window)) return;
  const mq = window.matchMedia('(max-width: 1023px)');
  new IntersectionObserver(([e]) => {
    const show = mq.matches && !e.isIntersecting && e.boundingClientRect.top < 0;
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', String(!show));
    bar.querySelectorAll('button, a').forEach((el) => (show ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1')));
  }).observe(target);
}

/**
 * Schema.org Product: solo se publican campos confirmados.
 * `offers` aparece únicamente cuando hay precio (y disponibilidad real).
 */
function injectSchema(p) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    brand: { '@type': 'Brand', name: SITE.brand.name },
    category: CATEGORIES[p.category]?.name,
  };
  const imgs = p.images.filter((i) => i.src).map((i) => new URL(i.src, SITE.siteUrl).href);
  if (imgs.length) data.image = imgs;
  if (p.sku) data.sku = p.sku;
  const grams = p.weight && /^(\d+)\s*g$/i.exec(p.weight.trim());
  if (grams) data.weight = { '@type': 'QuantitativeValue', value: Number(grams[1]), unitCode: 'GRM' };
  if (p.award) data.award = awardFullText();
  if (p.price !== null) {
    data.offers = {
      '@type': 'Offer',
      price: p.price.toFixed(2),
      priceCurrency: p.currency,
      url: `${SITE.siteUrl}${productUrl(p)}`,
      availability: isPurchasable(p) ? 'https://schema.org/InStock' : p.comingSoon ? 'https://schema.org/PreOrder' : 'https://schema.org/OutOfStock',
    };
  }
  const s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(data);
  document.head.append(s);
}

function renderMissing(root) {
  document.title = `Producto no encontrado — ${SITE.brand.fullName}`;
  root.innerHTML = `<section class="pdp-missing section theme-harina" data-header-tone="light">
    <div class="empty-state">
      <span class="empty-state__pattern" aria-hidden="true"></span>
      <p class="eyebrow">Producto</p>
      <h1 class="h2">Este producto no está en el obrador.</h1>
      <p>Puede que ya no esté disponible o que el enlace no sea correcto.</p>
      <a class="btn" href="/tienda/"><span class="btn__label">Ir a la tienda</span></a>
    </div>
  </section>`;
}
