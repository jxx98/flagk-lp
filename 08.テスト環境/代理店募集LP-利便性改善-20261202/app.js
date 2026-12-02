'use strict';
(() => {
  const form = document.getElementById('partner-form');
  if (!form) return;
  const errorBox = document.getElementById('form-error');
  const sendButton = form.querySelector('button[type="submit"]');
  let sending = false;
  let submitted = false;
  let attemptTracked = false;
  let csrf = '';
  let submissionId = '';
  const requirements = document.getElementById('form-requirements');
  const fields = [...form.querySelectorAll('input[required],textarea[required]')];
  const touched = new Set();
  const phone = form.elements.namedItem('phone');
  form.noValidate = true;
  const normalizePhone = () => {
    phone.value = phone.value.normalize('NFKC').replace(/[\s()\-\u2010-\u2015\u2212\u30fc\ufe58\ufe63]/g, '');
  };
  const errorText = field => {
    if (field.type === 'checkbox') return field.checked ? '' : '個人情報の取り扱いへの同意をご確認ください。';
    if (!field.value.trim()) return ({company:'法人名',person:'ご担当者名',phone:'電話番号',email:'メールアドレス'}[field.name] || '必須項目') + 'を入力してください。';
    if (field.name === 'phone' && !/^\+?\d{10,15}$/.test(field.value.normalize('NFKC').replace(/[\s()\-\u2010-\u2015\u2212\u30fc\ufe58\ufe63]/g, ''))) return '電話番号を10〜15桁の数字で入力してください。';
    if (field.name === 'email' && !field.validity.valid) return 'メールアドレスの形式をご確認ください。';
    if (!field.validity.valid) return '入力内容をご確認ください。';
    return '';
  };
  const errors = new Map();
  for (const field of fields) {
    const message = document.createElement('small');
    message.id = 'partner-' + field.name + '-error';
    message.className = 'field-error';
    message.hidden = true;
    message.setAttribute('aria-live', 'polite');
    const label = field.closest('label');
    if (field.type === 'checkbox') label.after(message);
    else label.append(message);
    field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), message.id].filter(Boolean).join(' '));
    errors.set(field, message);
  }
  const showFieldError = field => {
    const text = errorText(field), message = errors.get(field);
    message.textContent = text;
    message.hidden = !text;
    if (text) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !text;
  };
  const validateForm = () => {
    normalizePhone();
    let first = null;
    for (const field of fields) {
      touched.add(field);
      if (!showFieldError(field) && !first) first = field;
    }
    if (first) {
      errorBox.textContent = '入力内容をご確認ください。';
      errorBox.hidden = false;
      first.focus();
      return false;
    }
    errorBox.hidden = true;
    return true;
  };
  const syncButtons = () => {
    sendButton.disabled = sending || submitted;
    if (requirements) requirements.hidden = true;
  };
  const track = (event, params) => window.flagkTrack?.(event, params);
  const attributionKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'gbraid', 'wbraid'];
  const query = new URLSearchParams(location.search);
  // Advertising IDs stay in the lead notification, never in GA events.
  for (const name of [...attributionKeys, 'cta_last']) {
    const field = document.createElement('input');
    field.type = 'hidden'; field.name = name;
    field.value = name === 'cta_last' ? 'direct' : (query.get(name) || '').slice(0, 200);
    form.append(field);
  }
  const showError = (message) => {
    errorBox.replaceChildren(document.createTextNode(message + ' '));
    const link = document.createElement('a');
    link.href = 'mailto:info@flagk-co.jp';
    link.textContent = 'メールで問い合わせる';
    errorBox.append(link);
    errorBox.hidden = false; errorBox.focus();
  };
  // Local files remain viewable. Network calls only occur on explicit send.
  const getToken = async () => {
    if (csrf && submissionId) return;
    const response = await fetch('mail.php?action=token', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } });
    const data = await response.json();
    if (!response.ok || !/^[a-f0-9]{64}$/.test(data.csrf || '') || !/^[a-f0-9]{32}$/.test(data.submission_id || '')) throw new Error('token');
    csrf = data.csrf; submissionId = data.submission_id;
  };
  form.addEventListener('input', syncButtons);
  form.addEventListener('change', syncButtons);
  form.addEventListener('focusout', event => {
    if (!errors.has(event.target)) return;
    if (event.target === phone) normalizePhone();
    touched.add(event.target);
    showFieldError(event.target);
  });
  const refreshError = event => {
    if (touched.has(event.target)) showFieldError(event.target);
    if (fields.every(field => !errorText(field))) errorBox.hidden = true;
    document.getElementById('preview-confirmation')?.setAttribute('hidden', '');
  };
  form.addEventListener('input', refreshError);
  form.addEventListener('change', refreshError);
  window.addEventListener('pageshow', syncButtons);
  syncButtons();
  requestAnimationFrame(syncButtons);
  const idleButtonContent = sendButton.innerHTML;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || submitted || !validateForm()) return;
    // A local preview can cancel delivery after exercising the same validation.
    if (!form.dispatchEvent(new CustomEvent('partner:validated-submit', { cancelable: true }))) return;
    if (!attemptTracked) {
      track('partner_form_submit_attempt', { form_type: 'partner_recruitment' });
      attemptTracked = true;
    }
    const values = new FormData(form);
    sending = true;
    errorBox.hidden = true;
    form.setAttribute('aria-busy', 'true');
    syncButtons();
    sendButton.setAttribute('aria-busy', 'true');
    sendButton.textContent = '送信中…';
    for (const field of form.querySelectorAll('input:not([type="hidden"]),textarea')) field.disabled = true;
    try {
      if (!/^https?:$/.test(location.protocol)) throw new Error('local_file');
      await getToken();
      values.set('csrf', csrf); values.set('submission_id', submissionId);
      const response = await fetch('mail.php', { method: 'POST', body: values, credentials: 'same-origin', headers: { Accept: 'application/json' } });
      const data = await response.json();
      if (!response.ok || !data.ok || !/^[a-f0-9]{32}$/.test(data.receipt || '')) {
        if (data.code === 'csrf') { csrf = ''; submissionId = ''; }
        throw new Error('send_failed');
      }
      submitted = true;
      location.assign('/thanks.html?lp_variant=partner_recruitment&receipt=' + encodeURIComponent(data.receipt));
    } catch (_) {
      showError('送信できませんでした。入力内容は残っています。時間をおいて再度お試しいただくか、メールでご連絡ください。');
      track('partner_form_error', { form_type: 'partner_recruitment' });
    } finally {
      if (!submitted) {
        sending = false;
        sendButton.innerHTML = idleButtonContent;
        sendButton.removeAttribute('aria-busy');
        for (const field of form.querySelectorAll('input,textarea')) field.disabled = false;
        form.removeAttribute('aria-busy');
        syncButtons();
      }
    }
  });

})();

// Keep anchor destinations below the fixed header.
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const syncHeaderHeight = () => document.documentElement.style.setProperty('--header-height', Math.ceil(header.getBoundingClientRect().height) + 'px');
  syncHeaderHeight();
  if ('ResizeObserver' in window) new ResizeObserver(syncHeaderHeight).observe(header);
  else window.addEventListener('resize', syncHeaderHeight);
})();

// Keep a single inquiry action visible on mobile.
(() => {
  const sticky = document.querySelector('.mobile-cta');
  if (!sticky) return;
  const header = document.querySelector('.site-header');
  const contact = document.getElementById('contact');
  const footer = document.getElementById('company-info');
  const form = document.getElementById('partner-form');
  const inlineActions = [...document.querySelectorAll('main a.button[href="#contact"]')];
  let frame = 0;
  const refresh = () => {
    frame = 0;
    const viewportBottom = window.visualViewport
      ? window.visualViewport.offsetTop + window.visualViewport.height
      : window.innerHeight;
    const viewportTop = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    const visible = el => {
      if (!el || el.hidden || !el.getClientRects().length) return false;
      const rect = el.getBoundingClientRect();
      return rect.bottom > viewportTop && rect.top < viewportBottom && rect.right > 0 && rect.left < window.innerWidth;
    };
    const suppress = window.innerWidth > 700 || inlineActions.some(visible)
      || visible(contact) || visible(footer) || Boolean(form?.contains(document.activeElement));
    sticky.classList.toggle('suppressed', suppress);
    sticky.setAttribute('aria-hidden', String(suppress));
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(refresh); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  window.visualViewport?.addEventListener('scroll', schedule);
  document.addEventListener('focusin', schedule);
  document.addEventListener('focusout', schedule);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(schedule, { threshold: [0, 0.01, 1] });
    [...inlineActions, contact, footer].filter(Boolean).forEach(el => observer.observe(el));
  }
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  refresh();
})();
