/**
 * MIGA — Contacto
 * Si SITE.contactForm.endpoint existe → POST JSON.
 * Si no → abre el cliente de correo con el mensaje preparado (mailto),
 * de modo que el formulario funciona desde el primer día sin backend.
 */
import { SITE } from '../../data/site-config.js';
import { qs, qsa, esc, ICONS } from '../core/utils.js';

const PLACEHOLDERS = {
  Pedido: 'Cuéntanos qué te gustaría pedir y para cuándo.',
  Producto: '¿Qué quieres saber sobre nuestros productos?',
  Prensa: 'Medio, fecha y en qué podemos ayudarte.',
  Colaboración: 'Cuéntanos tu proyecto.',
  Otro: 'Escríbenos lo que necesites.',
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function init() {
  const form = qs('[data-contact-form]');
  if (!form) return;
  const chips = qs('[data-reasons]', form);
  chips.innerHTML = SITE.contactForm.reasons
    .map((r, i) => `<label class="chip"><input type="radio" name="reason" value="${esc(r)}" ${i === 0 ? 'checked' : ''}><span>${esc(r)}</span></label>`)
    .join('');

  const msg = form.message;
  const setPh = () => (msg.placeholder = PLACEHOLDERS[form.reason.value] || PLACEHOLDERS.Otro);
  setPh();
  chips.addEventListener('change', setPh);

  const setError = (field, text) => {
    const wrap = field.closest('.field');
    wrap.classList.toggle('field--error', !!text);
    qs('.field__error', wrap).textContent = text || '';
    field.setAttribute('aria-invalid', text ? 'true' : 'false');
  };

  // Validación inline suave al salir del campo
  qsa('input[required], textarea[required]', form).forEach((f) =>
    f.addEventListener('blur', () => f.value && validate(f))
  );

  function validate(f) {
    if (f.name === 'fullname') return setError(f, f.value.trim().length < 2 ? 'Indícanos tu nombre.' : ''), f.value.trim().length >= 2;
    if (f.name === 'email') return setError(f, EMAIL_RE.test(f.value.trim()) ? '' : 'Revisa el email.'), EMAIL_RE.test(f.value.trim());
    if (f.name === 'message') return setError(f, f.value.trim().length < 10 ? 'Cuéntanos un poco más (mín. 10 caracteres).' : ''), f.value.trim().length >= 10;
    return true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = [form.elements.fullname, form.email, form.message];
    const ok = fields.map(validate).every(Boolean);
    const status = qs('[data-form-status]', form);
    if (!ok) {
      status.innerHTML = `<div class="form-status form-status--error" role="alert">${ICONS.info}<p>Revisa los campos marcados.</p></div>`;
      fields.find((f) => f.getAttribute('aria-invalid') === 'true')?.focus();
      return;
    }
    const data = { name: form.elements.fullname.value.trim(), email: form.email.value.trim(), reason: form.reason.value, message: form.message.value.trim() };
    const ep = SITE.contactForm.endpoint;

    if (ep) {
      try {
        const res = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(res.status);
        form.innerHTML = `<div class="form-status" role="status">${ICONS.check.replace('class="check"', '')}<p>Gracias, ${esc(data.name)}. Hemos recibido tu mensaje${SITE.contactForm.responseTime ? ` y te responderemos en ${esc(SITE.contactForm.responseTime)}` : ''}.</p></div>`;
      } catch {
        status.innerHTML = `<div class="form-status form-status--error" role="alert">${ICONS.info}<p>No hemos podido enviar el mensaje. Escríbenos directamente a ${esc(SITE.contact.email)}.</p></div>`;
      }
      return;
    }

    // Sin endpoint: mailto con el mensaje preparado
    const subject = encodeURIComponent(`[${data.reason}] Mensaje de ${data.name}`);
    const body = encodeURIComponent(`${data.message}\n\n— ${data.name}\n${data.email}`);
    window.location.href = `mailto:${SITE.contact.email}?subject=${subject}&body=${body}`;
    status.innerHTML = `<div class="form-status" role="status">${ICONS.info}<p>Se ha abierto tu aplicación de correo con el mensaje preparado. Si no se abre, escríbenos a <a class="link link--static" href="mailto:${esc(SITE.contact.email)}">${esc(SITE.contact.email)}</a>.</p></div>`;
  });
}
