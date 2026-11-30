/**
 * MIGA — Reconocimiento (premio)
 * Todo el texto sale de SITE.award (data/site-config.js).
 * Slots en HTML:  <div data-award="plaque"></div>, data-award="inline",
 *                 data-award="title", data-award="rank", data-award="meta"
 */
import { SITE } from '../../data/site-config.js';
import { esc, qsa } from '../core/utils.js';

const A = SITE.award;

/** "3.er" → "3<sup>.er</sup>" para una composición tipográfica más fina */
export const rankHTML = () => {
  const m = String(A.rank).match(/^(\d+)(.*)$/);
  return m ? `${esc(m[1])}<sup>${esc(m[2])}</sup>` : esc(A.rank);
};

export const awardMeta = () => [A.contest, A.organizer, A.year].filter(Boolean).join(' · ');

export const awardFullText = () => `${A.rank} ${A.title}`;

export function awardPlaqueHTML({ eyebrow = 'Reconocimiento' } = {}) {
  const meta = awardMeta();
  return `<div class="award award--plaque" role="note" aria-label="${esc(awardFullText())}">
    <span class="award__rank" aria-hidden="true">${rankHTML()}</span>
    <span class="award__divider" aria-hidden="true"></span>
    <span aria-hidden="true">
      <span class="award__eyebrow">${esc(eyebrow)}</span>
      <span class="award__title">${esc(A.title)}</span>
      ${meta ? `<span class="award__meta">${esc(meta)}</span>` : ''}
    </span>
  </div>`;
}

export function awardInlineHTML() {
  return `<p class="award award--inline"><span class="award__rank" aria-hidden="true">${rankHTML()}</span><span><span class="visually-hidden">${esc(A.rank)} </span>${esc(A.title)}</span></p>`;
}

export function fillAwardSlots(root = document) {
  qsa('[data-award]', root).forEach((el) => {
    const kind = el.dataset.award;
    if (kind === 'plaque') el.innerHTML = awardPlaqueHTML({ eyebrow: el.dataset.eyebrow || 'Reconocimiento' });
    else if (kind === 'inline') el.innerHTML = awardInlineHTML();
    else if (kind === 'title') el.textContent = A.title;
    else if (kind === 'rank') el.innerHTML = rankHTML();
    else if (kind === 'full') el.textContent = awardFullText();
    else if (kind === 'meta') {
      const meta = awardMeta();
      el.textContent = meta;
      el.hidden = !meta;
    }
  });
}
