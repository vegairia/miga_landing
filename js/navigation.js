/**
 * MIGA — Header, navegación y menú móvil
 * El header se pinta desde data/content.js (NAV). Cambia de tono según la
 * sección que tiene debajo (atributo data-header-tone="dark|light").
 */
import { NAV } from '../data/content.js';
import { SITE } from '../data/site-config.js';
import { esc, qs, qsa, pad2 } from './core/utils.js';
// LANDING: sin cesta (la venta online aún no está activa)

/** Normaliza rutas: "/tienda", "/tienda/" y "/tienda/index.html" son la misma página. */
const norm = (p) => (p.replace(/index\.html$/, '').replace(/\/+$/, '') || '') + '/';
const isCurrent = (href) => {
  const path = norm(location.pathname);
  const full = path + location.search;
  if (href.includes('#')) return false;
  if (norm(href) === '/panettones/') return path === '/panettones/' || (path === '/producto/' && /panettone/.test(full));
  if (norm(href) === '/turrones/') return path === '/turrones/' || (path === '/producto/' && /turron/.test(full));
  return path === norm(href);
};

function headerHTML() {
  const links = NAV.map((l) => `<a class="link" href="${l.href}"${isCurrent(l.href) ? ' aria-current="page"' : ''}>${esc(l.label)}</a>`).join('');
  return `
  <div class="site-header__inner container">
    <a class="site-header__logo" href="/" aria-label="${esc(SITE.brand.fullName)} — Inicio">
      <img class="logo-on-light" src="/assets/brand/logo-miga.png" alt="" width="640" height="625">
      <img class="logo-on-dark" src="/assets/brand/logo-miga-on-dark.png" alt="" width="640" height="625">
    </a>
    <nav class="site-nav" aria-label="Principal">${links}</nav>
    <div class="site-header__actions">
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Abrir menú">
        <span></span><span></span>
      </button>
    </div>
  </div>`;
}

function mobileMenuHTML() {
  const links = NAV.map((l, i) => `<li><a href="${l.href}" style="--i:${i}"${isCurrent(l.href) ? ' aria-current="page"' : ''}><small>${pad2(i + 1)}</small>${esc(l.label)}</a></li>`).join('');
  return `
  <nav class="mobile-menu theme-dark" id="mobile-menu" aria-label="Menú" aria-hidden="true">
    <ul class="mobile-menu__list" role="list">${links}</ul>
    <div class="mobile-menu__foot">
      <div class="stack" style="--stack:.5rem">
        <p class="eyebrow">${esc(SITE.brand.claim)}</p>
        ${SITE.contact.instagram ? `<a class="link link--static" href="${esc(SITE.contact.instagram.url)}" target="_blank" rel="noopener">${esc(SITE.contact.instagram.handle)}</a>` : ''}
      </div>
      <div class="emblem emblem--spin mobile-menu__emblem" aria-hidden="true"><img src="/assets/brand/emblema-origen-corteza.png" alt="" width="720" height="720" loading="lazy"></div>
    </div>
  </nav>`;
}

export function initHeader() {
  const header = qs('[data-component="header"]');
  if (!header) return;
  let menuOpen = false;
  header.classList.add('site-header');
  header.dataset.tone = header.dataset.tone || 'light';
  header.innerHTML = headerHTML();
  document.body.insertAdjacentHTML('beforeend', mobileMenuHTML());


  // --- Tono y estado de scroll
  const headerH = () => header.offsetHeight;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    const probe = headerH() / 2;
    const sections = qsa('[data-header-tone]');
    let tone = document.body.dataset.headerDefault || 'light';
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) tone = s.dataset.headerTone;
    }
    if (menuOpen) tone = 'dark';
    header.dataset.tone = tone;
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  document.addEventListener('miga:tone-change', onScroll);
  update();

  // --- Menú móvil
  const toggle = qs('.menu-toggle', header);
  const menu = qs('#mobile-menu');
  const setMenu = (open) => {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.classList.toggle('is-locked', open);
    if (open) qsa('a', menu).forEach((a) => a.removeAttribute('tabindex'));
    else qsa('a', menu).forEach((a) => a.setAttribute('tabindex', '-1'));
    update();
    if (open) setTimeout(() => qs('a', menu)?.focus({ preventScroll: true }), 350);
  };
  qsa('a', menu).forEach((a) => a.setAttribute('tabindex', '-1'));
  toggle.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (mq) => mq.matches && menuOpen && setMenu(false));
}
