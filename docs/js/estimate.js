/**
 * One estimate dialog per page, opened by any [data-estimate-trigger] element.
 * Delivery uses FormSubmit; the public recipient is edited via content/estimate.json.
 * No credentials belong in this file. See README.md for activation and handoff checks.
 */
(() => {
  'use strict';
  const dialog = document.createElement('dialog');
  dialog.className = 'estimate-modal';
  dialog.setAttribute('aria-labelledby', 'estimate-heading');
  // This template is developer-owned markup only. Never interpolate CMS or user input into innerHTML.
  dialog.innerHTML = `
    <header class="estimate-heading">
      <h2 id="estimate-heading">Let’s talk about your project</h2>
      <button type="button" class="estimate-close" aria-label="Close estimate form">×</button>
    </header>
    <div class="estimate-body">
      <form id="estimate-form">
        <div class="estimate-fields">
          <label class="estimate-wide">
            Name
            <input name="name" autocomplete="name" required maxlength="120">
          </label>
          <label>
            Phone number
            <input name="phone" type="tel" autocomplete="tel" required maxlength="40">
          </label>
          <label>
            Email
            <input name="email" type="email" autocomplete="email" required maxlength="254">
          </label>
          <label class="estimate-wide">
            Address
            <input name="address" autocomplete="street-address" required maxlength="300">
          </label>
          <label class="estimate-wide">
            Desired start date
            <input name="desired_start_date" type="date" required>
          </label>
          <label class="estimate-wide">
            Job description
            <textarea name="description" rows="4" required maxlength="5000"
              placeholder="What type of project are you looking to have done? Any details help!"></textarea>
          </label>
        </div>
        <div class="estimate-trap" aria-hidden="true">
          <label>Leave empty<input name="_honey" tabindex="-1" autocomplete="off"></label>
        </div>
        <p id="estimate-status" class="estimate-status" role="status" aria-live="polite"></p>
        <button class="button estimate-submit" type="submit">Send estimate request</button>
      </form>
      <div class="estimate-success" hidden tabindex="-1">
        <span class="estimate-check" aria-hidden="true">✓</span>
        <h3>Request sent successfully!</h3>
        <p>Your request has been accepted. Thank you for telling us about your project.</p>
        <button type="button" class="button estimate-done">Done</button>
      </div>
    </div>`;
  document.body.append(dialog);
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
    opener?.focus();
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
      const configResponse = await fetch('content/estimate.json', { signal: controller.signal });
      if (!configResponse.ok) throw new Error('Configuration unavailable');
      const config = await configResponse.json();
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
