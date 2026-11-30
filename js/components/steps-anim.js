/**
 * MIGA — Fases del proceso como línea del tiempo (Home)
 * ------------------------------------------------------------------
 * Una línea continua se va estirando de punto en punto (01 → 06).
 * Al llegar a cada fase: el punto se enciende, su número sube y entra
 * el texto de esa fase (número grande + título + descripción).
 * Al terminar la última, la línea se recoge y vuelve a empezar.
 *
 * Avanza solo mientras la sección está en pantalla; se pausa con el
 * ratón encima o con el foco dentro; cada punto se puede pulsar.
 * Con reduced-motion no avanza sola. Contenido: PROCESS_STEPS (data/content.js).
 */
import { PROCESS_STEPS } from '../../data/content.js';
import { qs, qsa, esc, reducedMotion } from '../core/utils.js';

const TRAVEL_MS = 2600; // lo que tarda la línea de un punto al siguiente
const HOLD_LAST_MS = 2600; // pausa en la última fase antes de reiniciar
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initStepsAnim() {
  const root = qs('[data-steps-anim]');
  if (!root || !PROCESS_STEPS.length) return;
  const n = PROCESS_STEPS.length;
  const at = (i) => (n > 1 ? (i / (n - 1)) * 100 : 0); // posición % de cada punto

  root.innerHTML = `
    <div class="tl" role="tablist" aria-label="Fases del proceso">
      <div class="tl__track" aria-hidden="true"><span class="tl__fill"></span><span class="tl__head"></span></div>
      ${PROCESS_STEPS.map(
        (s, i) => `<button class="tl__node" type="button" role="tab" id="tl-tab-${i}" aria-controls="tl-panel" aria-selected="${i === 0}" data-i="${i}" style="--x:${at(i)}%">
          <span class="tl__dot" aria-hidden="true"></span>
          <span class="tl__n num">${esc(s.n)}</span>
          <span class="tl__t">${esc(s.title)}</span>
        </button>`
      ).join('')}
    </div>
    <div class="steps-anim__stage" id="tl-panel" role="tabpanel" aria-live="polite">
      ${PROCESS_STEPS.map(
        (s, i) => `<article class="steps-anim__slide ${i === 0 ? 'is-active' : ''}" data-slide="${i}" ${i === 0 ? '' : 'aria-hidden="true"'}>
          <span class="steps-anim__big num" aria-hidden="true">${esc(s.n)}</span>
          <div class="steps-anim__copy">
            <p class="steps-anim__of label num">Fase ${esc(s.n)} / ${String(n).padStart(2, '0')}</p>
            <h3 class="steps-anim__title">${esc(s.title)}</h3>
            <p class="steps-anim__text">${esc(s.text)}</p>
          </div>
        </article>`
      ).join('')}
    </div>`;

  const tl = qs('.tl', root);
  const fill = qs('.tl__fill', root);
  const head = qs('.tl__head', root);
  const nodes = qsa('.tl__node', root);
  const slides = qsa('.steps-anim__slide', root);
  const auto = !reducedMotion();

  let current = 0;
  let elapsed = 0;
  let last = 0;
  let raf = null;
  let visible = false;
  let paused = false;
  let resetting = false;

  const setLine = (pct, animate = false) => {
    tl.classList.toggle('is-jump', animate);
    fill.style.transform = `scaleX(${(pct / 100).toFixed(4)})`;
    head.style.left = `${pct.toFixed(2)}%`;
  };

  function go(i, { jump = false } = {}) {
    current = Math.max(0, Math.min(n - 1, i));
    elapsed = 0;
    nodes.forEach((nd, k) => {
      nd.classList.toggle('is-reached', k <= current);
      nd.classList.toggle('is-active', k === current);
      nd.setAttribute('aria-selected', String(k === current));
      nd.tabIndex = k === current ? 0 : -1;
    });
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === current);
      s.toggleAttribute('aria-hidden', k !== current);
    });
    setLine(at(current), jump);
  }

  function tick(t) {
    raf = null;
    const dt = last ? t - last : 0;
    last = t;
    if (!paused && !resetting) {
      elapsed += dt;
      if (current < n - 1) {
        const p = Math.min(1, elapsed / TRAVEL_MS);
        setLine(at(current) + (at(current + 1) - at(current)) * ease(p));
        if (p >= 1) go(current + 1);
      } else if (elapsed >= HOLD_LAST_MS) {
        // la línea se recoge y vuelve a empezar
        resetting = true;
        tl.classList.add('is-rewind');
        nodes.forEach((nd) => nd.classList.remove('is-reached', 'is-active'));
        setLine(0, true);
        setTimeout(() => {
          tl.classList.remove('is-rewind');
          resetting = false;
          go(0);
        }, 900);
      }
    }
    if (visible && auto) raf = requestAnimationFrame(tick);
  }
  const run = () => {
    if (raf === null && visible && auto) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) run();
      },
      { threshold: 0.35 }
    ).observe(root);
  }

  root.addEventListener('mouseenter', () => (paused = true));
  root.addEventListener('mouseleave', () => (paused = false));
  root.addEventListener('focusin', () => (paused = true));
  root.addEventListener('focusout', (e) => !root.contains(e.relatedTarget) && (paused = false));

  root.addEventListener('click', (e) => {
    const nd = e.target.closest('.tl__node');
    if (nd) go(Number(nd.dataset.i), { jump: true });
  });
  root.addEventListener('keydown', (e) => {
    if (!e.target.closest('.tl__node')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(current + (e.key === 'ArrowRight' ? 1 : -1), { jump: true });
      nodes[current].focus();
    }
  });

  go(0);
}
