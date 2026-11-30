/**
 * MIGA — Motion
 * ------------------------------------------------------------------
 * "Masa que respira": movimientos lentos, suaves, solo transform/opacity.
 * Sin dependencias: IntersectionObserver + un único bucle rAF para los
 * efectos ligados al scroll (sin scroll hijacking, scroll nativo intacto).
 *
 * Si en el futuro se necesita una secuencia compleja con scrub, se puede
 * añadir GSAP + ScrollTrigger aquí sin tocar el resto del código: todos
 * los efectos se declaran con atributos data-*.
 *
 *   data-reveal            fade + subida suave (opciones: ="clip" | ="scale" | ="fade" | ="lines")
 *   style="--d:120ms"      retardo de stagger
 *   data-draw              línea que se dibuja de 0 a 100 %
 *   data-parallax="0.08"   desplazamiento vertical proporcional (muy limitado)
 *   data-hero-scroll       el hero escala/desplaza ligeramente en el primer scroll
 */
import { qsa, qs, reducedMotion } from './core/utils.js';

/**
 * Titulares palabra a palabra: envuelve cada palabra de los h2 con
 * data-reveal en <span class="w"><span class="w__i">…</span></span>.
 * Se omiten titulares con elementos internos (salvo <em>/<br>).
 */
export function splitWords(root = document) {
  if (reducedMotion()) return;
  qsa('main h2[data-reveal]:not([data-split])', root).forEach((h) => {
    if ([...h.querySelectorAll('*')].some((el) => !['EM', 'BR'].includes(el.tagName))) return;
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(document.createTextNode(' '));
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.className = 'w__i';
            inner.style.setProperty('--i', i++);
            inner.textContent = part;
            w.append(inner);
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName === 'EM') wrap(n);
      });
    };
    wrap(h);
    h.setAttribute('data-split', '');
  });
}

let io;
export function observeReveals(root = document) {
  const els = qsa('[data-reveal]:not(.is-in), [data-draw]:not(.is-in)', root);
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );
  }
  els.forEach((el) => io.observe(el));
}

/* ---------- Scroll-linked (parallax muy limitado + hero) ---------- */
const scrollItems = [];
let rafId = null;

function frame() {
  rafId = null;
  const vh = window.innerHeight;
  for (const item of scrollItems) {
    const r = item.el.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) continue;
    item.update(r, vh);
  }
}
const requestFrame = () => {
  if (rafId === null) rafId = requestAnimationFrame(frame);
};

export function initScrollEffects(root = document) {
  if (reducedMotion()) return;

  qsa('[data-parallax]', root).forEach((el) => {
    const k = Math.max(-0.15, Math.min(0.15, parseFloat(el.dataset.parallax) || 0.06));
    scrollItems.push({
      el,
      update(r, vh) {
        const center = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${(-center * k).toFixed(1)}px, 0)`;
      },
    });
  });

  const hero = qs('[data-hero-scroll]', root);
  if (hero) {
    const visual = qs('[data-hero-depth="visual"]', hero);
    const content = qs('[data-hero-depth="content"]', hero);
    const award = qs('[data-hero-depth="award"]', hero);
    scrollItems.push({
      el: hero,
      update(r) {
        const p = Math.min(1, Math.max(0, -r.top / r.height)); // 0 → 1 durante el primer viewport
        hero.style.setProperty('--hero-p', p.toFixed(3));
        if (visual) visual.style.transform = `translate3d(0, ${(p * 60).toFixed(1)}px, 0) scale(${(1 + p * 0.03).toFixed(4)})`;
        if (content) content.style.transform = `translate3d(0, ${(p * -30).toFixed(1)}px, 0)`;
        if (award) award.style.transform = `translate3d(0, ${(p * -48).toFixed(1)}px, 0)`;
        if (content) content.style.opacity = (1 - p * 0.9).toFixed(3);
      },
    });
  }

  if (scrollItems.length) {
    window.addEventListener('scroll', requestFrame, { passive: true });
    window.addEventListener('resize', requestFrame, { passive: true });
    requestFrame();
  }
}

/** Entrada del hero: la secuencia se orquesta en CSS (animations.css) al añadir .is-ready. */
export function playIntro() {
  const go = () => document.documentElement.classList.add('is-ready');
  if (reducedMotion()) return go();
  const fonts = document.fonts?.ready || Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 900))]).then(() => requestAnimationFrame(go));
}

/**
 * Activa el elemento cuyo bloque cruza el centro del viewport.
 * Usado por el showcase de productos y el scrollytelling del proceso.
 */
export function observeSteps(steps, onActive, { rootMargin = '-45% 0px -45% 0px' } = {}) {
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) onActive(steps.indexOf(e.target));
      });
    },
    { rootMargin, threshold: 0 }
  );
  steps.forEach((s) => obs.observe(s));
  return obs;
}
