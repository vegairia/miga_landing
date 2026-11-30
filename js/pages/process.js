/** MIGA — Proceso: scrollytelling (desktop) / bloques apilados (móvil) */
import { PROCESS_STEPS } from '../../data/content.js';
import { qs, qsa, esc } from '../core/utils.js';
import { mediaHTML } from '../components/media.js';
import { observeSteps } from '../animations.js';

export function init() {
  const root = qs('[data-story]');
  if (!root) return;
  const tones = ['light', 'warm', 'dark', 'nata', 'deep', 'warm'];
  const total = PROCESS_STEPS.length;

  root.innerHTML = `
    <div class="story__steps">
      ${PROCESS_STEPS.map(
        (s, i) => `<article class="story__step ${i === 0 ? 'is-active' : ''}" aria-labelledby="step-${i}">
        ${mediaHTML(s.image, { tone: tones[i], ratio: '4/5' })}
        <p class="num">${esc(s.n)} / ${String(total).padStart(2, '0')}</p>
        <h2 id="step-${i}">${esc(s.title)}</h2>
        <p>${esc(s.text)}</p>
      </article>`
      ).join('')}
    </div>
    <div class="story__stage" aria-hidden="true">
      <div class="story__frame">
        ${PROCESS_STEPS.map((s, i) => `<div class="story__img ${i === 0 ? 'is-active' : ''}">${mediaHTML(s.image, { tone: tones[i], ratio: '4/5' })}</div>`).join('')}
        <span class="story__bignum num" data-bignum>01</span>
      </div>
      <div class="story__progress"><span data-progress></span></div>
    </div>`;

  const steps = qsa('.story__step', root);
  const imgs = qsa('.story__img', root);
  const big = qs('[data-bignum]', root);
  const bar = qs('[data-progress]', root);
  let current = 0;

  observeSteps(steps, (i) => {
    if (i === current || i < 0) return;
    current = i;
    steps.forEach((el, k) => el.classList.toggle('is-active', k === i));
    imgs.forEach((el, k) => el.classList.toggle('is-active', k === i));
    bar.style.transform = `scaleY(${(i + 1) / total})`;
    big.classList.add('is-changing');
    setTimeout(() => {
      big.textContent = PROCESS_STEPS[i].n;
      big.classList.remove('is-changing');
    }, 280);
  });
}
