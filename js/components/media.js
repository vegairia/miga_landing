/**
 * MIGA — Media (imagen real o placeholder de marca)
 * Si `img.src` es null se pinta un placeholder con la proporción final
 * y una etiqueta interna (p. ej. "PANETTONE — PRODUCT SHOT").
 * Así al sustituir por la foto real el layout no cambia.
 *
 * img: { src, alt, label, ratio, width, height, srcset?, sizes?, sources?: [{type, srcset}] }
 */
import { esc } from '../core/utils.js';

export function mediaHTML(img = {}, opts = {}) {
  const { tone = 'light', ratio = img.ratio || '4/5', eager = false, className = '', sizes = img.sizes || '(min-width: 1024px) 50vw, 100vw', hover = false, loading = null } = opts;
  const cls = `media media--tone-${tone} ${hover ? 'hover-zoom' : ''} ${className}`.trim();
  const style = `--ar:${ratio}`;

  if (!img.src) {
    return `<div class="${cls} media--ph" style="${style}" role="img" aria-label="${esc(img.alt || 'Imagen próximamente')}">
      <span class="media__marks" aria-hidden="true"></span>
      <span class="media__ratio" aria-hidden="true">${esc(ratio.replace('/', ':'))}</span>
      <span class="media__label" aria-hidden="true">${esc(img.label || 'MIGA — IMAGEN')}</span>
    </div>`;
  }

  const attrs = `src="${esc(img.src)}" alt="${esc(img.alt || '')}" ${img.width ? `width="${img.width}"` : ''} ${img.height ? `height="${img.height}"` : ''} ${img.srcset ? `srcset="${esc(img.srcset)}" sizes="${esc(sizes)}"` : ''} loading="${loading || (eager ? 'eager' : 'lazy')}" decoding="async" ${eager ? 'fetchpriority="high"' : ''} data-label="${esc(img.label || '')}"`;
  const sources = (img.sources || []).map((s) => `<source type="${esc(s.type)}" srcset="${esc(s.srcset)}" sizes="${esc(sizes)}">`).join('');
  const inner = sources ? `<picture>${sources}<img ${attrs}></picture>` : `<img ${attrs}>`;
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}

/** Estado "imagen no disponible": si una imagen real falla, se convierte en placeholder. */
export function initMediaFallback() {
  document.addEventListener(
    'error',
    (e) => {
      const el = e.target;
      if (!(el instanceof HTMLImageElement)) return;
      const box = el.closest('.media');
      if (!box || box.classList.contains('media--ph')) return;
      box.classList.add('media--ph', 'media--error');
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', el.alt || 'Imagen no disponible');
      box.innerHTML = `<span class="media__marks" aria-hidden="true"></span><span class="media__label">Imagen no disponible</span>`;
    },
    true
  );
}
