/**
 * One estimate dialog per page, opened by any [data-estimate-trigger] element.
 * Delivery uses FormSubmit; the public recipient is set on the HTML dialog’s data-recipient attribute.
 * No credentials belong in this file. See README.md for activation and handoff checks.
 */
(() => {
  'use strict';
  const dialog = document.querySelector('.estimate-modal');
  if (!dialog) return;
  const form = dialog.querySelector('form');
  const status = dialog.querySelector('#estimate-status');
  const submit = dialog.querySelector('.estimate-submit');
  const success = dialog.querySelector('.estimate-success');
  let busy = false;
  let opener;
  // Delegation lets header, hero and lower-page buttons reuse the same form and submission state.
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-estimate-trigger]');
    if (!trigger) return;
    opener = trigger;
    dialog.showModal();
    document.body.classList.add('estimate-open');
  });
  dialog.querySelector('.estimate-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.estimate-done').addEventListener('click', () => dialog.close());
  // Keep unfinished inputs when closed; reset the success view after a completed request.
  dialog.addEventListener('close', () => {
    document.body.classList.remove('estimate-open');
    if (!busy && !success.hidden) {
      form.hidden = false;
      success.hidden = true;
      status.textContent = '';
    }
    // A mobile navigation trigger is hidden after the menu closes.
    // Return focus to the visible menu toggle instead of losing the keyboard position.
    const returnTarget = opener?.getClientRects().length
      ? opener
      : document.querySelector('.menu-toggle');
    returnTarget?.focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    // Honeypot complements provider-side spam filtering; client-side checks alone are not a security boundary.
    if (values._honey) return;
    // Disable duplicate clicks while this request is pending; the provider does not receive an idempotency key.
    busy = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your request…';
    submit.textContent = 'Sending…';
    // Bound network waiting, but a timeout cannot prove the provider did not receive the request.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const config = { recipient: dialog.dataset.recipient };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.recipient))
        throw new Error('Invalid recipient');
      const response = await fetch(
        'https://formsubmit.co/ajax/' + encodeURIComponent(config.recipient),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            ...values,
            _subject: 'Flatout Flooring — new estimate request',
            _template: 'table',
            // Update this canonical form URL when moving to the owner's domain; recheck provider activation.
            _url: 'https://savage-development-group.github.io/Flat_Out_Flooring/',
          }),
        },
      );
      // Success means provider acceptance, not verified inbox delivery. Recipient activation is a separate step.
      const result = await response.json();
      if (!response.ok || ![true, 'true'].includes(result.success))
        throw new Error('Submission not accepted');
      form.reset();
      status.textContent = '';
      form.hidden = true;
      success.hidden = false;
      success.focus();
      // Preserve inputs on failure and avoid automatic retries, which could send duplicate requests.
    } catch (error) {
      status.textContent =
        'We couldn’t confirm your request was sent. Your details are still here. Please try again, or contact us directly. If you already received a confirmation, avoid sending twice.';
    } finally {
      clearTimeout(timeout);
      busy = false;
      submit.disabled = false;
      submit.textContent = 'Send estimate request';
      form.removeAttribute('aria-busy');
    }
  });
})();
