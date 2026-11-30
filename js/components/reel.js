/**
 * MIGA — Carrusel "Del obrador"
 * ------------------------------------------------------------------
 * Fotos desde data/content.js (CAROUSEL).
 *  - Avanza solo, despacio y en bucle infinito (las fotos se duplican
 *    para que no haya "salto" al final).
 *  - Se para con el ratón encima, al tocarlo, con el foco dentro o si
 *    la sección no está en pantalla. Con reduced-motion no se mueve solo.
 *  - Flechas, arrastre con ratón y scroll táctil nativo.
 */
import { CAROUSEL } from '../../data/content.js';
import { qs, qsa, esc, pad2, reducedMotion } from '../core/utils.js';
import { mediaHTML } from './media.js';

const TONES = ['warm', 'light', 'dark', 'nata', 'harina', 'deep', 'warm'];
const SPEED = 38; // px por segundo

export function initReel() {
  const track = qs('[data-reel]');
  if (!track) return;
  const section = track.closest('section');
  const n = CAROUSEL.length;
  if (!n) {
    section.hidden = true;
    return;
  }

  const itemHTML = (it, i, clone) =>
    `<figure class="reel__item" style="--ar:${esc(it.ratio || '4/5')}" data-index="${i}" ${clone ? 'aria-hidden="true"' : `aria-label="${i + 1} de ${n}"`}>
      ${mediaHTML({ ...it, alt: clone ? '' : it.alt || it.caption }, { tone: TONES[i % TONES.length], ratio: it.ratio || '4/5', loading: 'eager', sizes: '(min-width: 1024px) 26vw, 70vw' })}
      ${it.caption || it.tag ? `<figcaption class="reel__caption">${it.tag ? `<span class="label">${esc(it.tag)}</span>` : ''}<span>${esc(it.caption || '')}</span></figcaption>` : ''}
    </figure>`;
  // Set original + copia (para el bucle infinito)
  track.innerHTML = CAROUSEL.map((it, i) => itemHTML(it, i, false)).join('') + CAROUSEL.map((it, i) => itemHTML(it, i, true)).join('');

  const items = qsa('.reel__item', track);
  const cur = qs('[data-reel-current]', section);
  const tot = qs('[data-reel-total]', section);
  const bar = qs('[data-reel-bar]', section);
  const prev = qs('[data-reel-prev]', section);
  const next = qs('[data-reel-next]', section);
  tot.textContent = pad2(n);

  // Ancho de un set = distancia entre el 1.º original y el 1.º duplicado
  const setWidth = () => items[n].offsetLeft - items[0].offsetLeft;
  const wrap = () => {
    const w = setWidth();
    if (w <= 0) return;
    if (track.scrollLeft >= w) track.scrollLeft -= w;
    else if (track.scrollLeft < 0) track.scrollLeft += w;
  };

  const update = () => {
    const w = setWidth() || 1;
    const p = (track.scrollLeft % w) / w;
    bar.style.transform = `scaleX(${Math.max(0.04, p).toFixed(3)})`;
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const left = track.getBoundingClientRect().left + pad;
    let idx = 0;
    let best = Infinity;
    items.forEach((el) => {
      const d = Math.abs(el.getBoundingClientRect().left - left);
      if (d < best) {
        best = d;
        idx = Number(el.dataset.index);
      }
    });
    cur.textContent = pad2(idx + 1);
  };

  /* ---------- Autoplay ---------- */
  let visible = false;
  let hover = false;
  let focusIn = false;
  let dragging = false;
  let holdUntil = 0; // pausa breve tras usar flechas / tocar
  let pos = 0;
  let last = 0;
  let raf = null;
  const auto = !reducedMotion();

  const shouldRun = () => auto && visible && !hover && !focusIn && !dragging && performance.now() > holdUntil;

  function tick(t) {
    raf = null;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    if (shouldRun()) {
      if (Math.abs(pos - track.scrollLeft) > 2) pos = track.scrollLeft; // el usuario ha movido el carrusel
      pos += SPEED * dt;
      const w = setWidth();
      if (w > 0 && pos >= w) pos -= w;
      track.scrollLeft = pos;
    }
    if (visible && auto) raf = requestAnimationFrame(tick);
  }
  const run = () => {
    if (raf === null && visible && auto) {
      last = 0;
      pos = track.scrollLeft;
      raf = requestAnimationFrame(tick);
    }
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) run();
      },
      { threshold: 0.2 }
    ).observe(track);
  }
  track.classList.toggle('is-auto', auto);

  track.addEventListener('mouseenter', () => (hover = true));
  track.addEventListener('mouseleave', () => (hover = false));
  section.addEventListener('focusin', () => (focusIn = true));
  section.addEventListener('focusout', (e) => !section.contains(e.relatedTarget) && (focusIn = false));
  track.addEventListener('touchstart', () => (holdUntil = performance.now() + 4000), { passive: true });
  track.addEventListener('wheel', () => (holdUntil = performance.now() + 2500), { passive: true });

  /* ---------- Flechas ---------- */
  const step = () => (items[1]?.offsetLeft - items[0]?.offsetLeft) || track.clientWidth * 0.4;
  const page = (dir) => {
    holdUntil = performance.now() + 3500;
    const w = setWidth();
    if (dir < 0 && track.scrollLeft < step()) track.scrollLeft += w; // permite ir "hacia atrás" en bucle
    track.scrollBy({ left: dir * step(), behavior: 'smooth' });
  };
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));

  let ticking = false;
  track.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        wrap();
        update();
      });
    },
    { passive: true }
  );
  window.addEventListener('resize', update, { passive: true });

  /* ---------- Arrastre con ratón ---------- */
  let startX = 0;
  let startScroll = 0;
  let dragged = 0;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true;
    dragged = 0;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    track.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    dragged = Math.abs(dx);
    track.scrollLeft = startScroll - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    holdUntil = performance.now() + 1500;
    track.classList.remove('is-dragging');
  });
  track.addEventListener('click', (e) => dragged > 6 && e.preventDefault(), true);
  track.addEventListener('dragstart', (e) => e.preventDefault());

  update();
}
