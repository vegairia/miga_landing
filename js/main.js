/**
 * MIGA — Punto de entrada (versión LANDING · venta próximamente)
 * Solo portada + páginas legales. Sin cesta, sin tienda y sin servidor.
 */
import { initHeader } from './navigation.js';
import { initFooter } from './components/footer.js';
import { initAccordions } from './components/accordion.js';
import { initNewsletter } from './components/newsletter.js';
import { initMediaFallback } from './components/media.js';
import { fillAwardSlots } from './components/award.js';
import { fillSiteSlots } from './site-slots.js';
import { observeReveals, initScrollEffects, playIntro, splitWords } from './animations.js';
import { initStack, initDepthCarousels } from './components/mobile-motion.js';

const PAGES = {
  home: () => import('./pages/home.js'),
};

async function boot() {
  document.documentElement.classList.add('is-booted');
  initMediaFallback();
  initHeader();
  initFooter();
  initAccordions();

  const page = document.body.dataset.page;
  try {
    const mod = await PAGES[page]?.();
    await mod?.init?.(page);
  } catch (err) {
    console.error(`[MIGA] Error iniciando la página "${page}"`, err);
  }

  fillSiteSlots();
  fillAwardSlots();
  initNewsletter();
  splitWords();
  if (page === 'home') initStack();
  initDepthCarousels();
  observeReveals();
  initScrollEffects();
  playIntro();
  document.dispatchEvent(new Event('miga:tone-change'));
}

boot();
