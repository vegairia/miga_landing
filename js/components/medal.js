/**
 * MIGA — Medalla colgante (premio) con cintas de tela
 * ------------------------------------------------------------------
 * - Dos cintas simuladas como tela (cadenas de puntos con integración
 *   Verlet + restricciones de distancia). Cuelgan de anclajes fijos por
 *   ENCIMA del borde superior, así que nunca se separan de la pantalla.
 * - Las cintas se curvan, se retuercen (ancho y luz variables según la
 *   curvatura) y arrastran el peso del disco.
 * - El disco cuelga de la anilla y gira libremente.
 * - Sombra de todo el conjunto (cintas + disco) que lo sigue: pegada y
 *   oscura en reposo; más desplazada, difusa y clara cuanto más se aleja.
 * - Cae desde arriba al cargar; se arrastra y se lanza; el scroll y el
 *   hover le dan un pequeño impulso; al pulsarla sin arrastrar navega al
 *   Panettone de Chocolate. Solo transform/atributos SVG en un rAF que se
 *   duerme en reposo. Reduced-motion: cuelga quieta.
 *
 * HTML:  <a class="medal hero__medal" data-medal href="/producto/?p=panettone-chocolate"></a>
 */
import { SITE } from '../../data/site-config.js';
import { esc, reducedMotion } from '../core/utils.js';

const A = SITE.award;
const NS = 'http://www.w3.org/2000/svg';

/* Colores de marca */
const RIBBONS = [
  { base: [200, 175, 144], stripe: 'rgba(243,231,209,.95)' }, // Miga + filete Harina
  { base: [139, 98, 68], stripe: 'rgba(62,43,34,.55)' }, // Corteza + filete Espresso
];

/* ---------- Disco (dibujado centrado en 0,0; anilla arriba) ---------- */
function discMarkup(R) {
  const m = String(A.rank).match(/^(\d+)(.*)$/) || [null, A.rank, ''];
  const ringText = `${A.title}${A.year ? ` · ${A.year}` : ''}`.toUpperCase();
  const k = R / 70; // diseño base a radio 70
  const rt = R - 11 * k;
  return `
    <circle cx="0" cy="${-R - 6 * k}" r="${7 * k}" fill="none" stroke="#8B6244" stroke-width="${3 * k}"/>
    <circle cx="0" cy="0" r="${R}" fill="url(#medal-bronze)"/>
    <circle cx="0" cy="0" r="${R - 3 * k}" fill="none" stroke="#8B6244" stroke-width="${0.8 * k}" opacity=".7"/>
    <path id="medal-ring-path" fill="none" d="M 0 ${rt} a ${rt} ${rt} 0 1 1 0 ${-rt * 2} a ${rt} ${rt} 0 1 1 0 ${rt * 2}"/>
    <text font-family="Fraunces, Georgia, serif" font-size="${8.4 * k}" font-weight="600" letter-spacing="${0.9 * k}" fill="#3E2B22">
      <textPath href="#medal-ring-path" startOffset="50%" text-anchor="middle">${esc(ringText)} ·</textPath>
    </text>
    <circle cx="0" cy="0" r="${R - 20 * k}" fill="#3E2B22"/>
    <circle cx="0" cy="0" r="${R - 23 * k}" fill="none" stroke="#C8AF90" stroke-width="${0.6 * k}" opacity=".6"/>
    <text x="${-4 * k}" y="${15 * k}" text-anchor="middle" font-family="Forum, 'Times New Roman', serif" font-size="${50 * k}" fill="#F3E7D1">${esc(m[1])}</text>
    <text x="${15 * k}" y="${-9 * k}" font-family="Forum, 'Times New Roman', serif" font-size="${14 * k}" fill="#C8AF90">${esc(m[2])}</text>
    <text x="0" y="${31 * k}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="${6.2 * k}" font-weight="500" letter-spacing="${2.2 * k}" fill="#C8AF90">PUESTO</text>
    <circle cx="0" cy="0" r="${R}" fill="url(#medal-shine)"/>`;
}

export function initMedal() {
  const host = document.querySelector('[data-medal]');
  if (!host) return;
  host.setAttribute('aria-label', `${A.rank} ${A.title}${A.year ? ` ${A.year}` : ''}. Ver el Panettone de Chocolate`);
  host.setAttribute('draggable', 'false');

  const reduce = reducedMotion();
  let G; // geometría actual
  let P; // partículas
  let C; // restricciones
  let els; // nodos SVG
  let raf = null;
  let still = 0;
  let dragging = false;
  let dragMoved = 0;
  let pointer = null;
  let started = reduce;

  /* ---------- Geometría según el ancho de pantalla ---------- */
  function geometry() {
    const vw = window.innerWidth;
    const R = Math.round(Math.max(40, Math.min(76, vw * 0.045 + 10)));
    const top = -60; // anclajes por encima del borde superior
    const L = Math.max(170, R * 3.4); // largo de cinta
    return { R, top, L, N: 14, w: R * 0.44, spread: R * 0.62, ringGap: R + 6 * (R / 70), seg: L / 14 };
  }

  /* ---------- Construcción SVG ---------- */
  function build() {
    host.innerHTML = '';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'medal__svg');
    svg.setAttribute('width', '1');
    svg.setAttribute('height', '1');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = `
      <defs>
        <radialGradient id="medal-bronze" cx="38%" cy="32%" r="80%">
          <stop offset="0" stop-color="#E3CDAE"/><stop offset=".45" stop-color="#C8AF90"/><stop offset="1" stop-color="#8B6244"/>
        </radialGradient>
        <linearGradient id="medal-shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#F3E7D1" stop-opacity=".55"/><stop offset=".5" stop-color="#F3E7D1" stop-opacity="0"/>
        </linearGradient>
        <filter id="medal-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      <g class="medal__shadow" filter="url(#medal-blur)">
        <path class="medal__shadow-r0"/><path class="medal__shadow-r1"/><circle class="medal__shadow-disc"/>
      </g>
      <g class="medal__ribbons"></g>
      <g class="medal__disc">${discMarkup(G.R)}</g>`;
    host.append(svg);

    const ribbons = svg.querySelector('.medal__ribbons');
    const quads = RIBBONS.map(() => {
      const g = document.createElementNS(NS, 'g');
      const list = [];
      for (let j = 0; j < G.N; j++) {
        const p = document.createElementNS(NS, 'polygon');
        g.append(p);
        list.push(p);
      }
      const stripe = document.createElementNS(NS, 'polyline');
      stripe.setAttribute('fill', 'none');
      stripe.setAttribute('stroke-linejoin', 'round');
      g.append(stripe);
      ribbons.append(g);
      return { list, stripe };
    });
    els = {
      svg,
      quads,
      disc: svg.querySelector('.medal__disc'),
      shadow: svg.querySelector('.medal__shadow'),
      shadowR: [svg.querySelector('.medal__shadow-r0'), svg.querySelector('.medal__shadow-r1')],
      shadowDisc: svg.querySelector('.medal__shadow-disc'),
      blur: svg.querySelector('#medal-blur feGaussianBlur'),
    };
    els.shadowDisc.setAttribute('r', G.R);
  }

  /* ---------- Partículas y restricciones ---------- */
  const mk = (x, y, inv) => ({ x, y, px: x, py: y, inv });
  function setup(fromAbove) {
    P = { ribbons: [], R: null, D: null };
    C = [];
    const { N, seg, spread, top, L, ringGap } = G;
    // fromAbove: todo recogido junto a los anclajes (fuera de pantalla) → cae libre
    const k = fromAbove ? 1.2 / seg : 0.98;
    RIBBONS.forEach((_, i) => {
      const ax = i === 0 ? -spread : spread;
      const pts = [];
      for (let j = 0; j < N; j++) {
        const t = j / N;
        pts.push(mk(ax * (1 - t), top + j * seg * k, j === 0 ? 0 : 1));
      }
      P.ribbons.push(pts);
    });
    const ry = top + N * seg * k;
    P.R = mk(fromAbove ? 6 : 0, ry, 0.35); // anilla (pesada)
    P.D = mk(fromAbove ? 10 : 0, ry + ringGap, 0.12); // centro del disco (más pesado)
    // Cintas: restricción tipo "cuerda" (solo tira cuando se estira → la tela puede quedar floja y plegarse)
    P.ribbons.forEach((pts) => {
      for (let j = 0; j < N - 1; j++) C.push([pts[j], pts[j + 1], seg, true]);
      C.push([pts[N - 1], P.R, seg, true]);
    });
    C.push([P.R, P.D, ringGap, false]); // anilla–disco: rígido
    G.rest = { x: 0, y: top + Math.sqrt(Math.max(0, L * L - spread * spread)) + ringGap };
  }

  /* ---------- Integración ---------- */
  const GRAV = 1800; // px/s²
  const DT = 1 / 60;
  function integrate() {
    const all = [...P.ribbons.flat(), P.R, P.D];
    const g = GRAV * DT * DT;
    for (const p of all) {
      if (!p.inv) continue;
      const damp = p === P.D || p === P.R ? 0.992 : 0.975; // la tela frena más con el aire
      const vx = (p.x - p.px) * damp;
      const vy = (p.y - p.py) * damp;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + g;
    }
    if (dragging && pointer) {
      // arrastre: el disco sigue al puntero dentro del alcance de las cintas
      const reach = G.L + G.ringGap;
      let tx = pointer.x;
      let ty = pointer.y;
      const dx = tx;
      const dy = ty - G.top;
      const d = Math.hypot(dx, dy);
      if (d > reach * 0.995) {
        tx = (dx / d) * reach * 0.995;
        ty = G.top + (dy / d) * reach * 0.995;
      }
      P.D.x += (tx - P.D.x) * 0.5;
      P.D.y += (ty - P.D.y) * 0.5;
    }
    for (let it = 0; it < 16; it++) {
      for (const [a, b, len, rope] of C) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        if (rope && dist <= len) continue;
        const wa = a.inv;
        const wb = dragging && b === P.D ? 0 : b.inv;
        const sum = wa + wb;
        if (!sum) continue;
        const diff = (dist - len) / dist;
        a.x += dx * diff * (wa / sum);
        a.y += dy * diff * (wa / sum);
        b.x -= dx * diff * (wb / sum);
        b.y -= dy * diff * (wb / sum);
      }
    }
    return all;
  }

  /* ---------- Render ---------- */
  const rgb = (c, k) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')})`;
  function render() {
    const { w, R } = G;
    const discAngle = Math.atan2(P.D.x - P.R.x, P.D.y - P.R.y);
    const shadowPaths = [];

    P.ribbons.forEach((pts, i) => {
      const chain = [...pts, { x: P.R.x + (i === 0 ? -1 : 1) * w * 0.12, y: P.R.y }];
      const n = chain.length;
      const L = [];
      const Rr = [];
      const light = [];
      let twist = 0;
      let prevAng = null;
      for (let j = 0; j < n; j++) {
        const a = chain[Math.max(0, j - 1)];
        const b = chain[Math.min(n - 1, j + 1)];
        const tx = b.x - a.x;
        const ty = b.y - a.y;
        const len = Math.hypot(tx, ty) || 1;
        const ang = Math.atan2(ty, tx);
        if (prevAng !== null) {
          let da = ang - prevAng;
          if (da > Math.PI) da -= Math.PI * 2;
          if (da < -Math.PI) da += Math.PI * 2;
          twist += da * 2.4; // la curvatura "retuerce" la cinta
        }
        prevAng = ang;
        // se estrecha hacia la anilla y al retorcerse
        const taper = 1 - (j / (n - 1)) * 0.45;
        const half = (w / 2) * taper * (0.35 + 0.65 * Math.abs(Math.cos(twist)));
        const nx = -ty / len;
        const ny = tx / len;
        L.push([chain[j].x + nx * half, chain[j].y + ny * half]);
        Rr.push([chain[j].x - nx * half, chain[j].y - ny * half]);
        light.push(0.78 + 0.3 * Math.cos(twist) + nx * 0.08);
      }
      const q = els.quads[i];
      for (let j = 0; j < n - 1; j++) {
        q.list[j].setAttribute('points', `${L[j][0].toFixed(1)},${L[j][1].toFixed(1)} ${L[j + 1][0].toFixed(1)},${L[j + 1][1].toFixed(1)} ${Rr[j + 1][0].toFixed(1)},${Rr[j + 1][1].toFixed(1)} ${Rr[j][0].toFixed(1)},${Rr[j][1].toFixed(1)}`);
        q.list[j].setAttribute('fill', rgb(RIBBONS[i].base, (light[j] + light[j + 1]) / 2));
      }
      q.stripe.setAttribute('points', chain.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
      q.stripe.setAttribute('stroke', RIBBONS[i].stripe);
      q.stripe.setAttribute('stroke-width', (w * 0.1).toFixed(1));
      shadowPaths.push(`M${L.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L')} L${Rr.reverse().map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L')} Z`);
    });

    els.disc.setAttribute('transform', `translate(${P.D.x.toFixed(1)} ${P.D.y.toFixed(1)}) rotate(${(-discAngle * 180) / Math.PI})`);

    // Sombra: "elevación" = distancia al reposo (y un poco la velocidad)
    const lift = Math.min(1, Math.hypot(P.D.x - G.rest.x, P.D.y - G.rest.y) / (R * 4.5));
    const off = 5 + lift * 34;
    els.shadow.setAttribute('transform', `translate(${(off * 0.75).toFixed(1)} ${off.toFixed(1)})`);
    els.shadow.setAttribute('opacity', (0.5 - lift * 0.36).toFixed(3));
    els.blur.setAttribute('stdDeviation', (2.5 + lift * 11).toFixed(1));
    els.shadowR[0].setAttribute('d', shadowPaths[0]);
    els.shadowR[1].setAttribute('d', shadowPaths[1]);
    els.shadowDisc.setAttribute('cx', P.D.x.toFixed(1));
    els.shadowDisc.setAttribute('cy', P.D.y.toFixed(1));
  }

  /* ---------- Bucle ---------- */
  function frame() {
    raf = null;
    const all = integrate();
    render();
    const motion = Math.max(...all.map((p) => Math.abs(p.x - p.px) + Math.abs(p.y - p.py)));
    still = motion < 0.03 && !dragging ? still + 1 : 0;
    if (still > 40) return; // reposo: se duerme
    raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (reduce || !started) return;
    still = 0;
    if (raf === null) raf = requestAnimationFrame(frame);
  };
  const settleNow = () => {
    for (let i = 0; i < 600; i++) integrate();
    render();
  };

  /* ---------- Inicio ---------- */
  G = geometry();
  build();
  if (reduce) {
    setup(false);
    settleNow();
  } else {
    setup(true);
    render();
    host.style.opacity = '0';
    setTimeout(() => {
      started = true;
      host.style.transition = 'opacity 250ms ease-out';
      host.style.opacity = '1';
      wake();
    }, 850);
  }

  let rw = window.innerWidth;
  window.addEventListener(
    'resize',
    () => {
      if (Math.abs(window.innerWidth - rw) < 40) return;
      rw = window.innerWidth;
      G = geometry();
      build();
      setup(false);
      settleNow();
      bindDisc();
    },
    { passive: true }
  );

  /* ---------- Interacción ---------- */
  const local = (e) => {
    const r = els.svg.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  function bindDisc() {
    els.disc.style.pointerEvents = 'auto';
    els.disc.style.cursor = reduce ? 'pointer' : 'grab';
  }
  bindDisc();

  host.addEventListener('pointerdown', (e) => {
    if (reduce || e.button !== 0 || !e.target.closest('.medal__disc')) return;
    dragging = true;
    dragMoved = 0;
    pointer = local(e);
    try {
      host.setPointerCapture(e.pointerId);
    } catch {}
    host.classList.add('is-dragging');
    wake();
  });
  host.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dragMoved += Math.abs(e.movementX) + Math.abs(e.movementY);
    pointer = local(e);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    pointer = null;
    host.classList.remove('is-dragging');
    wake();
  };
  host.addEventListener('pointerup', release);
  host.addEventListener('pointercancel', release);
  host.addEventListener('click', (e) => {
    if (dragMoved > 8) e.preventDefault();
    dragMoved = 0;
  });
  host.addEventListener('dragstart', (e) => e.preventDefault());

  const nudge = (vx) => {
    if (reduce || !P) return;
    P.D.px -= vx;
    wake();
  };
  host.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse' && !dragging && e.target.closest('.medal__disc')) nudge(2.2);
  });
  host.addEventListener('focus', () => nudge(2));
  let lastScroll = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const d = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (window.scrollY > window.innerHeight * 1.2) return;
      nudge(Math.max(-3, Math.min(3, d * 0.06)));
    },
    { passive: true }
  );
}
