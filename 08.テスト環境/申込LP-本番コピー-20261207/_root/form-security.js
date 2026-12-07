'use strict';
(() => {
  const handlers = new Map([['/contact.php', 'hp'], ['/ubereats-support/mail.php', 'support'], ['/ubereats-store-opening/mail.php', 'opening']]);
  const states = new WeakMap();
  const handlerFor = form => {
    if (!(form instanceof HTMLFormElement) || form.method.toLowerCase() !== 'post') return '';
    const action = new URL(form.action, location.href);
    return action.origin === location.origin ? handlers.get(action.pathname) || '' : '';
  };
  const field = (form, name, value) => {
    let el = form.querySelector(`input[name="${name}"]`);
    if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = name; form.append(el); }
    el.disabled = false; el.value = value;
  };
  const showError = form => {
    let error = form.querySelector('[data-security-error]');
    if (!error) { error = document.createElement('p'); error.dataset.securityError = ''; error.setAttribute('role', 'alert'); form.append(error); }
    error.textContent = '送信前の確認に失敗しました。入力内容は残っています。通信状態を確認してもう一度お試しください。';
    error.hidden = false;
  };
  const prepare = (form, force = false) => {
    let state = states.get(form);
    if (!state) { state = { readyUntil: 0, pending: null, waiting: false }; states.set(form, state); }
    if (!force && state.readyUntil > Date.now()) return Promise.resolve();
    if (state.pending) return state.pending;
    state.pending = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch('/form-security.php?action=token&handler=' + handlerFor(form), { credentials: 'same-origin', cache: 'no-store', signal: controller.signal, headers: { Accept: 'application/json' } });
        const data = await response.json();
        if (!response.ok || !data.ok || !/^[a-f0-9]{64}$/.test(data.csrf || '') || !/^[a-f0-9]{32}$/.test(data.submission || '')) throw new Error('security');
        field(form, 'flagk_csrf', data.csrf); field(form, 'flagk_submission', data.submission);
        field(form, 'flagk_website', '');
        state.readyUntil = Date.now() + 50 * 60000;
        const error = form.querySelector('[data-security-error]'); if (error) error.hidden = true;
      } finally { clearTimeout(timeout); }
    })().finally(() => { state.pending = null; });
    return state.pending;
  };
  // Capture at document level, before existing form listeners disable submit controls.
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!handlerFor(form)) return;
    const state = states.get(form);
    if (state && state.readyUntil > Date.now()) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (state?.waiting) return;
    prepare(form).then(() => {
      const current = states.get(form); current.waiting = false;
      const submitter = event.submitter;
      if (submitter && !submitter.disabled) form.requestSubmit(submitter); else form.requestSubmit();
    }).catch(() => { states.get(form).waiting = false; showError(form); });
    states.get(form).waiting = true;
  }, true);
  const init = () => document.querySelectorAll('form').forEach(form => { if (handlerFor(form)) prepare(form).catch(() => {}); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    document.querySelectorAll('form').forEach(form => {
      if (!handlerFor(form)) return;
      const state = states.get(form); if (state) state.readyUntil = 0;
      prepare(form, true).catch(() => {});
    });
  });
})();
