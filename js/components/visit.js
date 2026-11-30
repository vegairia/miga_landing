/**
 * MIGA — Sección "Visítanos"
 * Todo desde SITE.contact y SITE.visit (data/site-config.js):
 *  - dirección (o "pendiente"), horario semanal con el día de hoy marcado,
 *  - estado en vivo "Abierto ahora / Cerrado" (hora de Madrid) cuando hay horario,
 *  - botón "Cómo llegar", email, teléfono e Instagram,
 *  - mapa: solo se carga al pulsar "Ver mapa" (privacidad) si hay mapEmbedUrl;
 *    si no, tarjeta ilustrada de marca.
 */
import { SITE, PENDING_LABEL } from '../../data/site-config.js';
import { qs, esc, pendingHTML, ICONS } from '../core/utils.js';

const c = SITE.contact;
const a = c.address;
const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // semana empezando en lunes

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Día de la semana y minutos actuales en Madrid. */
function nowInMadrid() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, min: Number(get('hour')) * 60 + Number(get('minute')) };
}

function statusText(hours) {
  const { day, min } = nowInMadrid();
  const today = hours?.[day];
  if (!Array.isArray(today)) return null; // sin datos → no se muestra
  const open = today.find(([o, cl]) => min >= toMin(o) && min < toMin(cl));
  if (open) return { open: true, text: `Abierto ahora · hasta las ${open[1]}` };
  const later = today.find(([o]) => toMin(o) > min);
  if (later) return { open: false, text: `Cerrado ahora · abrimos a las ${later[0]}` };
  // siguiente día con horario
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const slots = hours[d];
    if (Array.isArray(slots) && slots.length) return { open: false, text: `Cerrado ahora · abrimos ${i === 1 ? 'mañana' : `el ${DAYS[d].toLowerCase()}`} a las ${slots[0][0]}` };
  }
  return { open: false, text: 'Cerrado ahora' };
}

export function initVisit() {
  const root = qs('[data-visit]');
  if (!root) return;
  const V = SITE.visit || {};
  const set = (sel, html) => {
    const el = qs(sel, root);
    if (el && html != null) el.innerHTML = html;
  };
  set('[data-visit-eyebrow]', esc(V.eyebrow));
  set('[data-visit-title]', esc(V.title));
  set('[data-visit-intro]', esc(V.intro));
  set('[data-visit-city]', esc(a.city));
  set(
    '[data-visit-street]',
    a.street ? `${esc(a.street)}${a.postalCode ? `<br>${esc(a.postalCode)} ${esc(a.city)}` : ''}` : pendingHTML('Dirección pendiente de definir')
  );

  // --- Horario semanal
  const hours = c.hours || {};
  const { day: today } = nowInMadrid();
  const anyDefined = ORDER.some((d) => hours[d] != null);
  qs('[data-visit-hours]', root).innerHTML = `<tbody>${ORDER.map((d) => {
    const v = hours[d];
    const val = v == null ? '<span class="visit__dash">—</span>' : v.length ? v.map(([o, cl]) => `${esc(o)}–${esc(cl)}`).join('<span class="visit__sep"> · </span>') : '<span class="soft">Cerrado</span>';
    return `<tr class="${d === today ? 'is-today' : ''}"><th scope="row">${DAYS[d]}${d === today ? '<span class="visit__today">Hoy</span>' : ''}</th><td class="num">${val}</td></tr>`;
  }).join('')}</tbody>`;

  // Versión agrupada (móvil): días consecutivos con el mismo horario → "Martes – Sábado"
  const fmt = (v) => (v == null ? '—' : v.length ? v.map(([o, cl]) => `${o}–${cl}`).join(' · ') : 'Cerrado');
  const groups = [];
  ORDER.forEach((d) => {
    const txt = fmt(hours[d]);
    const g = groups[groups.length - 1];
    if (g && g.txt === txt) g.days.push(d);
    else groups.push({ txt, days: [d] });
  });
  // Une el último grupo con el primero si comparten horario (p. ej. Domingo + Lunes)
  if (groups.length > 2 && groups[0].txt === groups[groups.length - 1].txt) {
    const last = groups.pop();
    groups[0].days = [...last.days, ...groups[0].days];
  }
  const short = (d) => DAYS[d].slice(0, 3).replace('Mié', 'Mié').replace('Sáb', 'Sáb');
  const label = (ds) => (ds.length === 1 ? DAYS[ds[0]] : ds.length === 2 ? `${short(ds[0])} y ${short(ds[1])}` : `${short(ds[0])} – ${short(ds[ds.length - 1])}`);
  const compact = document.createElement('table');
  compact.className = 'visit__table visit__table--compact';
  compact.innerHTML = `<tbody>${groups
    .map((g) => `<tr class="${g.days.includes(today) ? 'is-today' : ''}"><th scope="row">${esc(label(g.days))}${g.days.includes(today) ? '<span class="visit__today">Hoy</span>' : ''}</th><td class="num">${esc(g.txt)}</td></tr>`)
    .join('')}</tbody>`;
  qs('[data-visit-hours]', root).after(compact);
  const note = qs('[data-visit-note]', root);
  if (!anyDefined) {
    note.hidden = false;
    note.innerHTML = pendingHTML('Horario pendiente de definir');
  } else if (c.hoursNote) {
    note.hidden = false;
    note.textContent = c.hoursNote;
  }

  const st = statusText(hours);
  const stEl = qs('[data-visit-status]', root);
  if (st) {
    stEl.hidden = false;
    stEl.classList.toggle('is-open', st.open);
    stEl.innerHTML = `<span class="visit__pulse" aria-hidden="true"></span>${esc(st.text)}`;
  }

  // --- Acciones
  const actions = [];
  actions.push(
    a.mapsUrl
      ? `<a class="btn" href="${esc(a.mapsUrl)}" target="_blank" rel="noopener"><span class="btn__label">Cómo llegar</span>${ICONS.arrow}</a>`
      : `<span class="btn" aria-disabled="true" title="${esc(PENDING_LABEL)}"><span class="btn__label">Cómo llegar · próximamente</span></span>`
  );
  const links = [
    c.email && `<a class="link link--static" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`,
    c.phone && `<a class="link link--static" href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a>`,
    c.instagram && `<a class="link link--static" href="${esc(c.instagram.url)}" target="_blank" rel="noopener">${esc(c.instagram.handle)}</a>`,
  ].filter(Boolean);
  qs('[data-visit-actions]', root).innerHTML = `${actions.join('')}<p class="visit__links">${links.join('<span aria-hidden="true"> · </span>')}</p>`;

  // --- Mapa
  const map = qs('[data-visit-map]', root);
  map.innerHTML = `
    <div class="visit__mapcard">
      ${mapArt()}
      <span class="visit__pin" aria-hidden="true"><img src="/assets/brand/isotipo.png" alt="" width="480" height="288"></span>
      <div class="visit__mapfoot">
        <span class="label">${esc(a.city)}${a.region ? ` · ${esc(a.region)}` : ''}</span>
        ${
          a.mapEmbedUrl
            ? '<button class="text-btn link link--static" type="button" data-map-load>Ver mapa</button>'
            : '<span class="pending">Mapa al confirmar la dirección</span>'
        }
      </div>
    </div>`;
  qs('[data-map-load]', map)?.addEventListener('click', () => {
    qs('.visit__mapcard', map).innerHTML = `<iframe class="visit__iframe" src="${esc(a.mapEmbedUrl)}" title="Mapa: ${esc(SITE.brand.fullName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  });
}

/** Ilustración abstracta tipo plano (decorativa, no es un mapa real). */
function mapArt() {
  return `<svg class="visit__art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-linecap="round">
      <path d="M-20 120 C 80 100, 160 150, 260 120 S 380 80, 430 110" stroke-width="10" opacity=".16"/>
      <path d="M-20 330 C 90 300, 170 360, 280 320 S 390 290, 430 300" stroke-width="7" opacity=".12"/>
      <path d="M150 -20 C 170 90, 130 200, 175 300 S 210 450, 190 530" stroke-width="12" opacity=".16"/>
      <path d="M300 -20 L 270 180 L 320 330 L 300 530" stroke-width="5" opacity=".1"/>
      <path d="M40 -20 L 70 160 L 30 300 L 60 530" stroke-width="4" opacity=".1"/>
      <path d="M-20 220 L 430 240" stroke-width="3" opacity=".09"/>
      <path d="M-20 430 L 430 410" stroke-width="3" opacity=".09"/>
      <circle cx="200" cy="245" r="92" stroke-width="1" opacity=".22" stroke-dasharray="2 6"/>
      <circle cx="200" cy="245" r="150" stroke-width="1" opacity=".12" stroke-dasharray="2 8"/>
    </g>
  </svg>`;
}
