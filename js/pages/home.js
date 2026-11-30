/** MIGA — Home */
/* LANDING: sin enlaces a fichas, sin compra ni stock (venta online próximamente) */
import { getProductsByCategory, CATEGORIES } from '../../data/products.js';
import { PROCESS_STEPS } from '../../data/content.js';
import { qs, qsa, esc, pad2 } from '../core/utils.js';
import { initMedal } from '../components/medal.js';
import { initReel } from '../components/reel.js';
import { initVisit } from '../components/visit.js';
import { initStepsAnim } from '../components/steps-anim.js';
import { mediaHTML } from '../components/media.js';
import { awardInlineHTML } from '../components/award.js';
import { comingSoonCardHTML, toneOf } from '../components/product-views.js';
import { observeSteps } from '../animations.js';

export function init() {
  renderShowcase();
  initStepsAnim();
  renderTurrones();
  initReel();
  initVisit();
  initMedal();
}

/* ---------- 02 · Showcase sticky de panettones ------------------- */
function renderShowcase() {
  const root = qs('[data-showcase]');
  if (!root) return;
  const items = getProductsByCategory('panettone').filter((p) => p.featured);
  const total = pad2(items.length);

  const stage = `<div class="showcase__stage" aria-hidden="true">
    <div class="showcase__frame">
      ${items
        .map(
          (p, i) => `<div class="showcase__img ${i === 0 ? 'is-active' : ''}" data-i="${i}">${mediaHTML(p.images?.[0], { tone: toneOf(p) })}</div>`
        )
        .join('')}
      <span class="showcase__bignum num" data-showcase-num>01</span>
      <div class="emblem emblem--spin showcase__emblem"><img src="/assets/brand/emblema-origen-espresso.png" alt="" width="720" height="720" loading="lazy"></div>
    </div>
    <div class="showcase__progress"><span class="num" data-showcase-count>01</span><span class="showcase__bar"><span data-showcase-bar></span></span><span class="num">${total}</span></div>
  </div>`;

  const panels = items
    .map(
      (p, i) => `<article class="showcase__panel" data-tone="${esc(p.tone)}" data-i="${i}" data-qty-scope aria-labelledby="sc-${esc(p.id)}">
      <div class="showcase__panel-media" aria-hidden="true">${mediaHTML(p.images?.[0], { tone: toneOf(p) })}</div>
      <div class="showcase__panel-body">
        <p class="showcase__n label num">${pad2(i + 1)} / ${total}</p>
        ${p.award ? `<div class="showcase__award">${awardInlineHTML()}</div>` : ''}
        <h3 class="showcase__name" id="sc-${esc(p.id)}">${esc(p.name)}</h3>
        <p class="showcase__subtitle">${esc(p.subtitle)}</p>
        <p class="showcase__desc">${esc(p.description)}</p>
        <dl class="spec">
          <div><dt>Peso</dt><dd>${p.weight ? esc(p.weight) : '—'}</dd></div>
          <div><dt>Venta online</dt><dd>Próximamente</dd></div>
        </dl>
        <div class="showcase__actions">
          <span class="tag tag--soon tag--dot">Próximamente</span>
          <a class="text-btn link" href="#newsletter">Avísame cuando salga</a>
        </div>
      </div>
    </article>`
    )
    .join('');

  root.innerHTML = `${stage}<div class="showcase__panels" data-showcase-panels>${panels}</div>`;

  const section = root.closest('[data-showcase-section]');
  const imgs = qsa('.showcase__img', root);
  const num = qs('[data-showcase-num]', root);
  const count = qs('[data-showcase-count]', root);
  const bar = qs('[data-showcase-bar]', root);
  const panelsEls = qsa('.showcase__panel', root);
  const desktop = window.matchMedia('(min-width: 1024px)');

  const setActive = (i) => {
    if (i < 0) return;
    const p = items[i];
    imgs.forEach((el, k) => el.classList.toggle('is-active', k === i));
    panelsEls.forEach((el, k) => el.classList.toggle('is-active', k === i));
    num.textContent = pad2(i + 1);
    count.textContent = pad2(i + 1);
    bar.style.transform = `scaleX(${(i + 1) / items.length})`;
    if (desktop.matches) {
      section.dataset.tone = p.tone;
      section.dataset.headerTone = p.tone === 'dark' ? 'dark' : 'light';
      document.dispatchEvent(new Event('miga:tone-change'));
    }
  };
  setActive(0);
  observeSteps(panelsEls, setActive, { rootMargin: '-45% 0px -45% 0px' });
  desktop.addEventListener('change', (mq) => {
    if (!mq.matches) {
      delete section.dataset.tone;
      section.dataset.headerTone = 'light';
    }
  });
}

/* ---------- 03 · Proceso (teaser) -------------------------------- */
function renderProcessTeaser() {
  const root = qs('[data-process-teaser]');
  if (!root) return;
  root.innerHTML = PROCESS_STEPS.map(
    (s, i) => `<li class="process-teaser__step" data-reveal style="--d:${i * 80}ms">
      <span class="process-teaser__n num">${esc(s.n)}</span>
      <h3 class="process-teaser__title">${esc(s.title)}</h3>
    </li>`
  ).join('');
}

/* ---------- 04 · Turrones ---------------------------------------- */
function renderTurrones() {
  const root = qs('[data-turrones]');
  if (!root) return;
  const cat = CATEGORIES.turron;
  qsa('[data-category-title="turron"]').forEach((el) => (el.textContent = cat.title));
  qsa('[data-category-intro="turron"]').forEach((el) => (el.textContent = cat.intro));
  const items = getProductsByCategory('turron').filter((p) => p.featured);
  root.closest('section').hidden = !items.length;
  root.innerHTML = items.map(comingSoonCardHTML).join('');
}

