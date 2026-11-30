/**
 * MIGA — Cart store
 * ------------------------------------------------------------------
 * Estado de la cesta persistido en localStorage. La UI nunca toca
 * localStorage directamente: usa esta API y se suscribe a cambios.
 *
 * Solo se guardan { id, quantity }. Precios y nombres se resuelven
 * siempre desde data/products.js (y en fase 2 los recalcula el backend).
 */
import { SITE } from '../data/site-config.js';
import { getProductById, isPurchasable, maxUnits } from '../data/products.js';

const KEY = SITE.commerce.cartStorageKey;
// Se lee en cada uso: el servidor puede ajustarlo (js/core/inventory.js)
const maxPerItem = () => SITE.commerce.maxQuantityPerItem;
const listeners = new Set();

/** Límite por producto: el menor entre el máximo por pedido y el stock disponible. */
const limitFor = (id) => maxUnits(getProductById(id), maxPerItem());
const clampQty = (q, id) => Math.max(1, Math.min(id ? limitFor(id) : maxPerItem(), Math.floor(Number(q) || 1)));

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{"items":[]}');
    const items = Array.isArray(raw.items) ? raw.items : [];
    // Saneado: se eliminan productos que ya no existen o no se pueden comprar
    return {
      items: items
        .filter((i) => i && typeof i.id === 'string' && isPurchasable(getProductById(i.id)))
        .map((i) => ({ id: i.id, quantity: clampQty(i.quantity, i.id) })),
    };
  } catch {
    return { items: [] };
  }
}

let state = read();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ items: state.items, updatedAt: Date.now() }));
  } catch {
    /* almacenamiento no disponible (modo privado): la cesta vive en memoria */
  }
}

function emit(change) {
  listeners.forEach((fn) => fn(state, change));
}

// Sincroniza entre pestañas
window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = read();
    emit({ type: 'sync' });
  }
});

export const cart = {
  get items() {
    return state.items;
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  /**
   * Añade unidades respetando el stock.
   * @returns {{ added: number, capped: boolean, limit: number }}
   *   added = unidades realmente añadidas (0 = no se pudo añadir ninguna)
   */
  add(id, quantity = 1) {
    const product = getProductById(id);
    if (!isPurchasable(product)) return { added: 0, capped: true, limit: 0 };
    const limit = limitFor(id);
    const line = state.items.find((i) => i.id === id);
    const current = line ? line.quantity : 0;
    const target = Math.min(limit, current + Math.max(1, Math.floor(quantity)));
    const added = target - current;
    if (added <= 0) return { added: 0, capped: true, limit };
    if (line) line.quantity = target;
    else state.items.push({ id, quantity: target });
    persist();
    emit({ type: 'add', id });
    return { added, capped: added < quantity, limit };
  },

  /** Unidades de un producto en la cesta. */
  quantityOf(id) {
    return state.items.find((i) => i.id === id)?.quantity || 0;
  },

  limitFor,

  setQuantity(id, quantity) {
    const line = state.items.find((i) => i.id === id);
    if (!line) return;
    if (quantity < 1) return this.remove(id);
    line.quantity = clampQty(quantity, id);
    persist();
    emit({ type: 'update', id });
  },

  remove(id) {
    state.items = state.items.filter((i) => i.id !== id);
    persist();
    emit({ type: 'remove', id });
  },

  /** Vuelve a validar la cesta tras cargar el inventario real (precio/stock del servidor). */
  refresh() {
    const before = JSON.stringify(state.items);
    state = read();
    if (JSON.stringify(state.items) !== before) persist();
    emit({ type: 'sync' });
  },

  clear() {
    state.items = [];
    persist();
    emit({ type: 'clear' });
  },

  count() {
    return state.items.reduce((n, i) => n + i.quantity, 0);
  },

  /** Líneas enriquecidas con el producto y el total de línea (null si precio pendiente). */
  lines() {
    return state.items
      .map((i) => {
        const product = getProductById(i.id);
        if (!product) return null;
        const lineTotal = product.price === null ? null : product.price * i.quantity;
        return { ...i, product, lineTotal };
      })
      .filter(Boolean);
  },

  /** Subtotal; `pending` = true si algún precio está sin definir. */
  totals() {
    const lines = this.lines();
    const pending = lines.some((l) => l.lineTotal === null);
    const subtotal = pending ? null : lines.reduce((s, l) => s + l.lineTotal, 0);
    return {
      subtotal,
      shipping: null, // calculado en fase 2 (backend / Stripe shipping options)
      total: subtotal, // provisional: sin envío
      pending,
      count: this.count(),
    };
  },

  get maxQuantity() {
    return maxPerItem();
  },
};
