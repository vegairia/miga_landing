/**
 * MIGA — Indicador de stock
 * Lee `stock` y `batchSize` de data/products.js y el umbral de
 * SITE.commerce.lowStockThreshold. Sin stock numérico no muestra nada.
 *
 * Los textos están aquí para poder ajustarlos fácilmente.
 */
import { SITE } from '../../data/site-config.js';
import { stockState } from '../../data/products.js';
import { esc } from '../core/utils.js';

const C = SITE.commerce;

const COPY = {
  ok: (n) => ({ label: C.showStockCount ? `Quedan ${n} unidades` : 'Disponible', note: 'De esta hornada' }),
  low: (n) => ({ label: C.showStockCount ? `¡Quedan solo ${n}!` : 'Últimas unidades', note: 'Esta hornada se está acabando' }),
  last: () => ({ label: '¡Última unidad!', note: 'Es la última de esta hornada' }),
  out: () => ({ label: 'Agotado', note: 'Volverá en la próxima hornada' }),
};

/**
 * @param {object} p producto
 * @param {{ compact?: boolean }} opts compact = sin nota (listados)
 */
export function stockHTML(p, { compact = false } = {}) {
  const s = stockState(p, C.lowStockThreshold);
  if (s.level === 'none') return '';
  const { label, note } = COPY[s.level](s.units);
  const fill = p.batchSize ? Math.max(0, Math.min(1, s.units / p.batchSize)) : null;
  return `<div class="stock stock--${s.level} ${compact ? 'stock--compact' : ''}" data-reveal="fade">
    <p class="stock__row"><span class="stock__dot" aria-hidden="true"></span><span class="stock__label">${esc(label)}</span>${
      !compact ? `<span class="stock__note">${esc(note)}</span>` : ''
    }</p>
    ${fill !== null && s.level !== 'out' ? `<span class="stock__bar" aria-hidden="true"><span style="--fill:${fill.toFixed(3)}"></span></span>` : ''}
  </div>`;
}
