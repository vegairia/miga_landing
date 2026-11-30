/** MIGA — Footer (contenido desde site-config + content) */
import { SITE } from '../../data/site-config.js';
import { FOOTER_NAV } from '../../data/content.js';
import { esc, qs } from '../core/utils.js';
import { newsletterFormHTML } from './newsletter.js';

export function initFooter() {
  const el = qs('[data-component="footer"]');
  if (!el) return;
  el.classList.add('site-footer', 'theme-dark');
  el.dataset.headerTone = 'dark';
  const c = SITE.contact;
  const cols = Object.entries(FOOTER_NAV)
    .map(
      ([title, links]) => `<div class="site-footer__col"><h2>${esc(title)}</h2><ul role="list">${links
        .map((l) => `<li><a class="link" href="${l.href}">${esc(l.label)}</a></li>`)
        .join('')}</ul></div>`
    )
    .join('');
  const year = new Date().getFullYear();

  el.innerHTML = `
  <div class="container">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <img class="site-footer__logo" src="/assets/brand/logo-miga-on-dark.png" alt="${esc(SITE.brand.fullName)}" width="640" height="625" loading="lazy">
        <p class="site-footer__claim">${esc(SITE.brand.name)}<br>${esc(SITE.brand.claim)}</p>
        <div class="stack" style="--stack:.35rem;font-size:.92rem">
          ${c.email ? `<p><a class="link" href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>` : ''}
          ${c.instagram ? `<p><a class="link" href="${esc(c.instagram.url)}" target="_blank" rel="noopener">Instagram ${esc(c.instagram.handle)}</a></p>` : ''}
          <p class="soft">${esc([c.address.city, c.address.region].filter(Boolean).join(', '))}</p>
        </div>
      </div>
      <div class="site-footer__cols">${cols}</div>
      ${
        // Si la página ya tiene un bloque de newsletter, el footer no lo duplica
        document.querySelector('[data-newsletter]')
          ? ''
          : `<div class="site-footer__news">
        <h2>${esc(SITE.newsletter.title)}</h2>
        ${newsletterFormHTML({ id: 'footer', compact: true })}
      </div>`
      }
    </div>
    <div class="site-footer__wordmark" aria-hidden="true">
      <span class="site-footer__big">Obrador &amp; Café</span>
      <div class="emblem emblem--spin" style="--size:clamp(72px,9vw,128px)"><img src="/assets/brand/emblema-obrador-corteza.png" alt="" width="720" height="720" loading="lazy"></div>
    </div>
    <div class="site-footer__bottom">
      <span>© ${year} ${esc(SITE.brand.name)} — ${esc(SITE.brand.claim)}</span>
      <span><a class="link" href="/aviso-legal/">Aviso legal</a> · <a class="link" href="/privacidad/">Privacidad</a> · <a class="link" href="/cookies/">Cookies</a></span>
    </div>
  </div>`;
}
