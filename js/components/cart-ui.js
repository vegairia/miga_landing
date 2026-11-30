/**
 * MIGA — UI de cesta: líneas, resumen, drawer, "añadir a la cesta" y
 * selectores de cantidad. Reutilizado por el drawer, /cart y /checkout.
 */
import { SITE, PENDING_LABEL } from '../../data/site-config.js';
import { getProductById, isPurchasable } from '../../data/products.js';
import { cart } from '../cart.js';
import { esc, qs, qsa, ICONS, formatMoney, productUrl, pendingHTML } from '../core/utils.js';
import { mediaHTML } from './media.js';

/* ---------- Render ---------------------------------------------- */

export function cartLineHTML(line, { editable = true } = {}) {
  const p = line.product;
  const total = line.lineTotal === null ? pendingHTML('Pendiente') : formatMoney(line.lineTotal);
  const unit = p.price === null ? PENDING_LABEL : formatMoney(p.price);
  return `<li class="cart-line" data-line="${esc(p.id)}">
    <a href="${productUrl(p)}" tabindex="-1" aria-hidden="true">${mediaHTML(p.images?.[0], { tone: p.tone === 'dark' ? 'dark' : p.tone === 'warm' ? 'warm' : 'light' })}</a>
    <div>
      <h3 class="cart-line__name"><a class="link" href="${productUrl(p)}">${esc(p.name)}</a></h3>
      <p class="cart-line__meta">${[p.weight, `Unidad: ${unit}`].filter(Boolean).map(esc).join(' · ')}</p>
      ${typeof p.stock === 'number' && line.quantity >= p.stock ? `<p class="cart-line__stock">${p.stock === 1 ? 'Te llevas la última unidad' : `Te llevas las últimas ${p.stock} unidades`}</p>` : ''}
      ${
        editable
          ? `<div class="cart-line__controls">
        ${qtyHTML({ id: p.id, value: line.quantity, small: true, label: `Cantidad de ${p.name}`, max: cart.limitFor(p.id) })}
        <button class="cart-line__remove link" type="button" data-remove="${esc(p.id)}">Eliminar</button>
      </div>`
          : `<p class="cart-line__meta">Cantidad: <span class="num">${line.quantity}</span></p>`
      }
    </div>
    <p class="cart-line__price num">${total}</p>
  </li>`;
}

export function summaryHTML({ withNote = true } = {}) {
  const t = cart.totals();
  const money = (v) => (v === null ? pendingHTML() : `<span class="num">${formatMoney(v)}</span>`);
  return `<dl class="summary">
    <div class="summary__row"><dt>Subtotal <span class="soft">(${t.count} ${t.count === 1 ? 'artículo' : 'artículos'})</span></dt><dd>${money(t.subtotal)}</dd></div>
    <div class="summary__row"><dt>Entrega</dt><dd>${
      SITE.commerce.onlinePaymentEnabled
        ? `<span class="soft">${SITE.commerce.shippingEnabled ? 'Se elige al pagar' : 'Recogida en el obrador'}</span>`
        : pendingHTML('Pendiente de cálculo')
    }</dd></div>
    <div class="summary__row summary__row--total"><dt>Total provisional</dt><dd>${money(t.total)}</dd></div>
  </dl>
  ${withNote ? `<p class="summary__note">${esc(SITE.commerce.shippingMessage)}</p>` : ''}`;
}

export function emptyCartHTML({ heading = 'h3' } = {}) {
  return `<div class="empty-state">
    <span class="empty-state__pattern" aria-hidden="true"></span>
    <p class="eyebrow">Tu cesta</p>
    <${heading}>Todavía está vacía.</${heading}>
    <p>Lo bueno necesita tiempo. Empieza por nuestros panettones.</p>
    <a class="btn" href="/panettones/"><span class="btn__label">Ver panettones</span>${ICONS.arrow}</a>
  </div>`;
}

export function qtyHTML({ id = '', value = 1, small = false, label = 'Cantidad', max = cart.maxQuantity } = {}) {
  const lim = Math.max(1, Math.min(cart.maxQuantity, max));
  return `<div class="qty ${small ? 'qty--sm' : ''}" data-qty ${id ? `data-id="${esc(id)}"` : ''} data-max="${lim}" role="group" aria-label="${esc(label)}">
    <button type="button" data-step="-1" aria-label="Restar uno" ${value <= 1 && !id ? 'disabled' : ''}>${ICONS.minus}</button>
    <output class="num" aria-live="polite">${value}</output>
    <button type="button" data-step="1" aria-label="Sumar uno" ${value >= lim ? 'disabled' : ''}>${ICONS.plus}</button>
  </div>`;
}

/* ---------- Comportamiento (delegado) ---------------------------- */

let bound = false;
export function initCartInteractions() {
  if (bound) return;
  bound = true;

  document.addEventListener('click', (e) => {
    // Cantidad −/+
    const step = e.target.closest('[data-qty] [data-step]');
    if (step) {
      const box = step.closest('[data-qty]');
      const out = qs('output', box);
      const delta = Number(step.dataset.step);
      const current = Number(out.textContent) || 1;
      const id = box.dataset.id;
      const max = Number(box.dataset.max) || cart.maxQuantity;
      if (id) {
        // línea de cesta: actualiza store (0 → elimina)
        if (current + delta < 1) return removeLine(id);
        if (current + delta > max) return toast(stockLimitMessage(getProductById(id)));
        cart.setQuantity(id, current + delta);
      } else {
        const next = Math.max(1, Math.min(max, current + delta));
        out.textContent = next;
        qs('[data-step="-1"]', box).disabled = next <= 1;
        qs('[data-step="1"]', box).disabled = next >= max;
        box.dispatchEvent(new CustomEvent('miga:qty', { bubbles: true, detail: next }));
      }
      return;
    }

    // Eliminar línea
    const rm = e.target.closest('[data-remove]');
    if (rm) return removeLine(rm.dataset.remove);

    // Añadir a la cesta
    const add = e.target.closest('[data-add-to-cart]');
    if (add) {
      e.preventDefault();
      if (add.disabled || add.getAttribute('aria-disabled') === 'true') return;
      const id = add.dataset.addToCart;
      const scope = add.closest('[data-qty-scope]');
      const qty = scope ? Number(qs('[data-qty]:not([data-id]) output', scope)?.textContent) || 1 : 1;
      const product = getProductById(id);
      if (!isPurchasable(product)) return;
      const res = cart.add(id, qty);
      if (res.added > 0) {
        confirmAdded(add, product);
        if (res.capped) toast(`Solo quedaban ${res.limit} ${res.limit === 1 ? 'unidad' : 'unidades'}: ya las tienes todas en tu cesta.`);
      } else {
        toast(stockLimitMessage(product));
      }
    }
  });
}

function stockLimitMessage(p) {
  if (typeof p?.stock === 'number' && p.stock <= cart.maxQuantity) {
    return p.stock === 1 ? 'Ya tienes en tu cesta la última unidad.' : `Ya tienes en tu cesta las ${p.stock} unidades que quedan.`;
  }
  return `Máximo ${cart.maxQuantity} unidades por producto.`;
}

/** Aviso discreto en la parte inferior (no bloquea, desaparece solo). */
let toastEl;
export function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    document.body.append(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => toastEl.classList.remove('is-visible'), 3200);
}

function removeLine(id) {
  const els = qsa(`[data-line="${CSS.escape(id)}"]`);
  if (!els.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return cart.remove(id);
  els.forEach((el) => el.classList.add('is-leaving'));
  setTimeout(() => cart.remove(id), 380);
}

/** Microinteracción: ~1 s "Añadido" con check minimalista. */
function confirmAdded(btn, product) {
  const label = qs('.btn__label', btn);
  if (!label) return;
  if (!btn.dataset.label) btn.dataset.label = label.textContent;
  clearTimeout(btn._t);
  btn.classList.add('is-added');
  label.textContent = 'Añadido';
  const icon = qs('.btn__icon, .check', btn);
  if (icon) icon.outerHTML = ICONS.check;
  announce(`${product.name} añadido a la cesta.`);
  btn._t = setTimeout(() => {
    btn.classList.remove('is-added');
    label.textContent = btn.dataset.label;
    const chk = qs('.check', btn);
    if (chk) chk.outerHTML = ICONS.arrow;
  }, 1100);
}

let live;
export function announce(msg) {
  if (!live) {
    live = document.createElement('p');
    live.className = 'visually-hidden';
    live.setAttribute('aria-live', 'polite');
    document.body.append(live);
  }
  live.textContent = '';
  setTimeout(() => (live.textContent = msg), 30);
}

/* ---------- Drawer ---------------------------------------------- */

export function initCartDrawer() {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="drawer-backdrop" data-drawer-close></div>
    <aside class="cart-drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" aria-hidden="true">
      <div class="cart-drawer__head">
        <h2 id="cart-drawer-title">Tu cesta</h2>
        <button class="cart-drawer__close" type="button" data-drawer-close aria-label="Cerrar cesta">${ICONS.close}</button>
      </div>
      <div class="cart-drawer__body" data-drawer-body></div>
      <div class="cart-drawer__foot" data-drawer-foot></div>
    </aside>`
  );
  const drawer = qs('#cart-drawer');
  const backdrop = qs('.drawer-backdrop');
  const body = qs('[data-drawer-body]', drawer);
  const foot = qs('[data-drawer-foot]', drawer);
  let lastFocus = null;

  const render = () => {
    const lines = cart.lines();
    if (!lines.length) {
      body.innerHTML = emptyCartHTML();
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    body.innerHTML = `<ul class="cart-lines" role="list">${lines.map((l) => cartLineHTML(l)).join('')}</ul>`;
    foot.innerHTML = `${summaryHTML()}
      <a class="btn btn--block" href="/checkout/"><span class="btn__label">Continuar con el pedido</span>${ICONS.arrow}</a>
      <div class="cluster" style="justify-content:space-between">
        <button class="text-btn link" type="button" data-drawer-close>Seguir comprando</button>
        <a class="text-btn link" href="/cart/">Ver cesta completa</a>
      </div>`;
  };

  const focusables = () => qsa('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', drawer).filter((el) => el.offsetParent !== null);

  const open = () => {
    lastFocus = document.activeElement;
    render();
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    setTimeout(() => qs('.cart-drawer__close', drawer).focus(), 60);
  };
  const close = () => {
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    lastFocus?.focus?.();
  };

  cart.subscribe(() => drawer.classList.contains('is-open') && render());

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-cart-open]');
    if (opener) {
      // En la propia página de cesta / checkout, el enlace navega normalmente
      if (['cart', 'checkout'].includes(document.body.dataset.page)) return;
      e.preventDefault();
      open();
      return;
    }
    if (e.target.closest('[data-drawer-close]')) close();
    else if (drawer.classList.contains('is-open') && e.target.closest('#cart-drawer a[href]')) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return { open, close };
}

/** Botón de compra según estado del producto (disponible / agotado / próximamente). */
export function buyButtonHTML(p, { label = 'Añadir a la cesta', block = false, small = false } = {}) {
  const cls = `btn ${block ? 'btn--block' : ''} ${small ? 'btn--sm' : ''}`;
  if (p.comingSoon) return `<button class="${cls}" type="button" disabled><span class="btn__label">Próximamente</span></button>`;
  if (!isPurchasable(p)) return `<button class="${cls}" type="button" disabled><span class="btn__label">Agotado</span></button>`;
  return `<button class="${cls}" type="button" data-add-to-cart="${esc(p.id)}"><span class="btn__label">${esc(label)}</span>${ICONS.arrow}</button>`;
}
