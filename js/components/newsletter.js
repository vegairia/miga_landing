/**
 * MIGA — Newsletter
 * Comportamiento según SITE.newsletter.provider:
 *  - 'mailerlite' → envía el email al formulario de MailerLite (SITE.newsletter.mailerlite.action),
 *                   igual que la web anterior (fields[email] + ml-submit + anticsrf)
 *  - 'endpoint' → POST JSON { email, source } a SITE.newsletter.endpoint
 *  - 'none'     → valida y comunica que el alta online se activará pronto.
 *                 (No simulamos una suscripción que no existe.)
 */
import { SITE } from '../../data/site-config.js';
import { esc, qsa, ICONS } from '../core/utils.js';

const N = SITE.newsletter;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function newsletterFormHTML({ id = 'nl', compact = false } = {}) {
  return `<form class="newsletter__form-el stack" style="--stack:1rem" data-newsletter-form data-source="${esc(id)}" novalidate>
    <div class="newsletter__row">
      <div class="field">
        <label for="nl-email-${id}">Email</label>
        <input id="nl-email-${id}" name="email" type="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" required aria-describedby="nl-err-${id}">
      </div>
      <button class="btn ${compact ? 'btn--sm' : ''}" type="submit"><span class="btn__label">Suscribirme</span></button>
    </div>
    <label class="checkbox"><input type="checkbox" name="consent" required> <span>${esc(N.consentText)} <a class="link link--static" href="/privacidad/">Privacidad</a>.</span></label>
    <p class="field__error" id="nl-err-${id}" aria-live="polite"></p>
  </form>`;
}

async function submit(form) {
  const email = form.email.value.trim();
  const err = form.querySelector('.field__error');
  const field = form.email.closest('.field');
  err.textContent = '';
  field.classList.remove('field--error');

  if (!EMAIL_RE.test(email)) {
    field.classList.add('field--error');
    err.textContent = 'Revisa el email: parece que falta algo.';
    form.email.focus();
    return;
  }
  if (!form.consent.checked) {
    err.textContent = 'Necesitamos tu consentimiento para enviarte la newsletter.';
    form.consent.focus();
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;

  let message;
  let ok = true;
  if (N.provider === 'mailerlite' && N.mailerlite?.action) {
    try {
      const body = new URLSearchParams({ 'fields[email]': email, 'ml-submit': '1', anticsrf: 'true' });
      // MailerLite no permite leer la respuesta desde otro dominio (no-cors): si la petición
      // sale sin error de red, el alta queda registrada en MailerLite (mismo comportamiento que la web anterior).
      await fetch(N.mailerlite.action, { method: 'POST', mode: 'no-cors', body });
      message = 'Gracias. Te avisaremos en cuanto abramos la venta online.';
    } catch {
      ok = false;
      message = 'No hemos podido completar la suscripción. Revisa tu conexión e inténtalo de nuevo.';
    }
  } else if (N.provider === 'endpoint' && N.endpoint) {
    try {
      const res = await fetch(N.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: form.dataset.source }),
      });
      if (!res.ok) throw new Error(res.status);
      message = 'Gracias. Te escribiremos cuando haya algo que merezca la pena.';
    } catch {
      ok = false;
      message = 'No hemos podido completar la suscripción. Inténtalo de nuevo en unos minutos.';
    }
  } else {
    message = `La suscripción online se activará muy pronto. Mientras tanto, escríbenos a ${SITE.contact.email} y te avisaremos.`;
  }

  btn.disabled = false;
  if (!ok) {
    err.textContent = message;
    return;
  }
  form.innerHTML = `<div class="form-status" role="status">${ICONS.check.replace('class="check"', '')}<p>${esc(message)}</p></div>`;
}

export function initNewsletter(root = document) {
  qsa('[data-newsletter]', root).forEach((slot) => {
    slot.innerHTML = newsletterFormHTML({ id: slot.dataset.newsletter || 'nl' });
  });
  qsa('[data-newsletter-title]', root).forEach((el) => (el.textContent = N.title));
  qsa('[data-newsletter-copy]', root).forEach((el) => (el.textContent = N.copy));
  if (initNewsletter.bound) return;
  initNewsletter.bound = true;
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-newsletter-form]');
    if (!form) return;
    e.preventDefault();
    submit(form);
  });
}
