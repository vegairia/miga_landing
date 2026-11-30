/**
 * MIGA — Movimiento extra en móvil ("fiuum")
 * ------------------------------------------------------------------
 * 1. initStack(): en la Home, cada sección entra con un efecto distinto
 *    (deslizar encima, círculo, barrido, inclinación 3D o scroll normal),
 *    configurable en TRANSITIONS.
 * 2. initDepthCarousels(): en los carruseles horizontales (panettones,
 *    turrones) la tarjeta centrada está a tamaño completo y las de los
 *    lados se encogen y atenúan mientras deslizas.
 * Solo en pantallas ≤ 767 px y sin prefers-reduced-motion. Solo transform/opacity.
 */
import { qsa, reducedMotion } from '../core/utils.js';

const MQ = window.matchMedia('(max-width: 767px)');

/* ---------------- 1 · Transiciones entre secciones ---------------- */
/**
 * Efecto con el que ENTRA cada sección (clave = primera clase de la sección).
 * Tipos:
 *  'stack'  → la anterior se queda fija, se encoge y oscurece; esta se desliza por encima
 *  'circle' → la anterior se queda fija; esta aparece en un círculo que se abre desde abajo
 *  'wipe'   → la anterior se queda fija; esta entra con un barrido diagonal
 *  'tilt'   → scroll normal; esta entra ligeramente inclinada en 3D y se endereza
 *  'none'   → scroll normal (descanso entre efectos)
 * Cambia el orden aquí para alternar como prefieras.
 */
const TRANSITIONS = {
  'award-section': 'stack', // hero → Reconocimiento
  'about-teaser': 'none',
  showcase: 'none',
  turrones: 'none',
  'process-teaser': 'none',
  reel: 'none',
  connect: 'stack', // → Newsletter + Instagram
  visit: 'none',
};
// 'none' = scroll normal; el contenido entra con un fade suave (data-reveal).
const OVERLAP = new Set(['stack', 'circle', 'wipe']); // necesitan que la anterior se quede fija
const STACK_ON_DESKTOP = true; // false = las transiciones solo en móvil

export function initStack() {
  if (reducedMotion()) return;
  const sections = qsa('main > section');
  if (sections.length < 2) return;
  const fxOf = (s) => TRANSITIONS[s.classList[0]] || 'none';
  let active = false;
  let raf = null;
  let vh = window.innerHeight;
  let vw = window.innerWidth;
  const shades = new Map();

  const measure = () => {
    vh = window.innerHeight;
    vw = window.innerWidth;
    sections.forEach((s, i) => {
      const h = s.offsetHeight;
      const next = sections[i + 1];
      const holds = next && OVERLAP.has(fxOf(next));
      s.classList.toggle('stack-hold', !!holds);
      s.style.top = holds ? `${Math.min(0, vh - h)}px` : '';
      s.style.zIndex = String(i + 1);
      s._h = h;
      s._origin = h > vh ? h - vh / 2 : h / 2;
    });
  };

  const reset = (el) => {
    el.style.transform = el.style.clipPath = el.style.transformOrigin = '';
  };

  const frame = () => {
    raf = null;
    for (let i = 1; i < sections.length; i++) {
      const prev = sections[i - 1];
      const s = sections[i];
      const fx = fxOf(s);
      const top = s.getBoundingClientRect().top;
      const p = Math.max(0, Math.min(1, (vh - top) / vh)); // 0 = aún no entra · 1 = arriba del todo
      const shade = shades.get(prev);
      if (p === s._p && fx !== 'tilt') continue;
      s._p = p;

      if (fx === 'stack' || fx === 'circle' || fx === 'wipe') {
        // la anterior: encoge + oscurece (menos en circle/wipe)
        const k = fx === 'stack' ? 0.07 : 0.035;
        prev.style.transform = p > 0 ? `scale(${(1 - p * k).toFixed(4)})` : '';
        prev.style.transformOrigin = `50% ${prev._origin}px`;
        if (shade) shade.style.opacity = (p * (fx === 'stack' ? 0.55 : 0.4)).toFixed(3);
      }

      if (fx === 'circle') {
        if (p >= 1 || p <= 0) s.style.clipPath = p <= 0 ? 'circle(0px at 50% 0px)' : '';
        else {
          const visible = vh - top; // alto visible de la sección
          const r = Math.hypot(vw, vh) * 1.1 * Math.pow(p, 1.7); // empieza pequeño y se abre al final
          s.style.clipPath = `circle(${r.toFixed(0)}px at 50% ${visible.toFixed(0)}px)`;
        }
      } else if (fx === 'wipe') {
        if (p >= 1) s.style.clipPath = '';
        else {
          const ax = p * vw * 1.45;
          const bx = ax - vw * 0.45;
          const H = s._h;
          s.style.clipPath = `polygon(0 0, ${ax.toFixed(0)}px 0, ${bx.toFixed(0)}px ${H}px, 0 ${H}px)`;
        }
      } else if (fx === 'tilt') {
        const q = Math.max(0, Math.min(1, (vh - top) / (vh * 0.85)));
        if (q >= 1) reset(s);
        else {
          // la sección "se levanta": el borde superior viene de atrás (más estrecho) y se endereza
          s.style.transformOrigin = '50% 100%';
          s.style.transform = `perspective(900px) rotateX(${((1 - q) * 16).toFixed(2)}deg) scale(${(0.94 + q * 0.06).toFixed(4)})`;
        }
      }
    }
  };
  const onScroll = () => {
    if (active && raf === null) raf = requestAnimationFrame(frame);
  };

  const enable = () => {
    active = true;
    document.body.classList.add('is-stacked');
    sections.forEach((s) => {
      s.classList.add('stack-section', `fx-${fxOf(s)}`);
      if (!shades.has(s)) {
        const shade = document.createElement('span');
        shade.className = 'stack-shade';
        shade.setAttribute('aria-hidden', 'true');
        s.append(shade);
        shades.set(s, shade);
      }
    });
    measure();
    frame();
  };
  const disable = () => {
    active = false;
    document.body.classList.remove('is-stacked');
    sections.forEach((s) => {
      s.classList.remove('stack-section', 'stack-hold', `fx-${fxOf(s)}`);
      s.style.top = s.style.zIndex = '';
      reset(s);
      s._p = undefined;
      shades.get(s)?.remove();
      shades.delete(s);
    });
  };

  // Activo en móvil y en escritorio (en escritorio solo con las transiciones "stack")
  const apply = () => (STACK_ON_DESKTOP || MQ.matches ? enable() : disable());
  apply();
  MQ.addEventListener('change', () => {
    disable();
    apply();
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => active && (measure(), onScroll()), { passive: true });
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => active && (measure(), onScroll()));
    sections.forEach((s) => ro.observe(s));
  }
}
/* ---------------- 2 · Carruseles con profundidad ---------------- */
export function initDepthCarousels() {
  if (reducedMotion()) return;
  const tracks = qsa('.showcase__panels, .soon-grid');
  tracks.forEach((track) => {
    let raf = null;
    const update = () => {
      raf = null;
      const items = [...track.children];
      if (!MQ.matches) {
        items.forEach((el) => (el.style.transform = el.style.opacity = ''));
        return;
      }
      // Posición de "parada" de cada tarjeta (lo que el snap puede alcanzar).
      // La última no llega al borde izquierdo: su parada es el final del scroll.
      const max = track.scrollWidth - track.clientWidth;
      const stops = items.map((el) => Math.min(max, el.offsetLeft - items[0].offsetLeft));
      // Índice "fraccionario" actual: exactamente k cuando el carrusel está parado en la tarjeta k
      const x = track.scrollLeft;
      let pos = 0;
      for (let k = 0; k < stops.length - 1; k++) {
        const a0 = stops[k];
        const a1 = stops[k + 1];
        if (x >= a1) { pos = k + 1; continue; }
        pos = a1 > a0 ? k + (x - a0) / (a1 - a0) : k + 1;
        break;
      }
      items.forEach((el, i) => {
        let d = Math.max(-1, Math.min(1, i - pos));
        // zona muerta: la tarjeta seleccionada queda totalmente recta
        const a0 = Math.abs(d);
        const a = a0 < 0.06 ? 0 : (a0 - 0.06) / 0.94;
        d = Math.sign(d) * a;
        // Rectas siempre: la seleccionada a tamaño completo, el resto algo más pequeñas.
        // Sigue al dedo en cada frame (sin transición), así crece "pum" al llegar.
        const e = Math.min(1, a * 1.6);
        el.style.transform = e ? `scale(${(1 - e * 0.1).toFixed(4)})` : '';
      });
    };
    const req = () => raf === null && (raf = requestAnimationFrame(update));
    // En el scroll se actualiza al instante (son 3 tarjetas: coste mínimo), así el tamaño sigue al dedo sin retraso
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('scrollend', req, { passive: true });
    window.addEventListener('resize', req, { passive: true });
    MQ.addEventListener('change', req);
    track.classList.add('depth-track');
    req();
  });
}
