'use strict';
(() => {
  window.dataLayer = [];
  window.flagkTrack = (event, values = {}) => window.dataLayer.push({ event, ...values });
  // This file is included only by the independent test page.
  document.getElementById('partner-form')?.addEventListener('partner:validated-submit', event => {
    event.preventDefault();
    const result = document.getElementById('preview-confirmation');
    result.textContent = 'テスト送信を確認しました。入力内容は送信されていません。';
    result.hidden = false;
    result.focus();
  });
})();
