(() => {
  'use strict';
  const dialog = document.createElement('dialog');
  dialog.className = 'estimate-modal';
  dialog.setAttribute('aria-labelledby', 'estimate-heading');
  dialog.innerHTML = `
    <header class="estimate-heading"><p class="estimate-eyebrow">LET’S TALK ABOUT YOUR PROJECT</p><h2 id="estimate-heading">Request an estimate</h2><button type="button" class="estimate-close" aria-label="Close estimate form">×</button></header>
    <div class="estimate-body"><form id="estimate-form">
      <p class="estimate-intro">Tell us what you have in mind. We’ll be in touch to discuss the details.</p>
      <div class="estimate-fields">
        <label class="estimate-wide">Name<input name="name" autocomplete="name" required maxlength="120"></label>
        <label>Phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="40"></label>
        <label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
        <label class="estimate-wide">Requested start date <span>(optional)</span><input name="requested_start_date" type="date"><small>Not sure yet? Leave this blank.</small></label>
        <label class="estimate-wide">Job description<textarea name="description" rows="4" required maxlength="5000" placeholder="What would you like done? Include the job type, location and any helpful details."></textarea></label>
      </div>
      <div class="estimate-trap" aria-hidden="true"><label>Leave empty<input name="_honey" tabindex="-1" autocomplete="off"></label></div>
      <p class="estimate-privacy">Your details will be sent through FormSubmit to our team to respond to your request.</p>
      <p id="estimate-status" class="estimate-status" role="status" aria-live="polite"></p>
      <button class="button estimate-submit" type="submit">Send estimate request</button>
    </form><div class="estimate-success" hidden tabindex="-1"><span class="estimate-check" aria-hidden="true">✓</span><h3>Request sent successfully!</h3><p>Your request has been accepted. Thank you for telling us about your project.</p><button type="button" class="button estimate-done">Done</button></div></div>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const status = dialog.querySelector('#estimate-status');
  const submit = dialog.querySelector('.estimate-submit');
  const success = dialog.querySelector('.estimate-success');
  let busy = false;
  let opener;
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-estimate-trigger]');
    if (!trigger) return;
    opener = trigger;
    dialog.showModal();
    document.body.classList.add('estimate-open');
  });
  dialog.querySelector('.estimate-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.estimate-done').addEventListener('click', () => dialog.close());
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
    if (values._honey) return;
    busy = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your request…';
    submit.textContent = 'Sending…';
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
            _url: 'https://savage-development-group.github.io/Flat_Out_Flooring/',
          }),
        },
      );
      const result = await response.json();
      if (!response.ok || ![true, 'true'].includes(result.success))
        throw new Error('Submission not accepted');
      form.reset();
      status.textContent = '';
      form.hidden = true;
      success.hidden = false;
      success.focus();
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
