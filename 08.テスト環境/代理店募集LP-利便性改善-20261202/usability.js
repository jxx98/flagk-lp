'use strict';
(() => {
  const reveal = hash => {
    if (hash !== '#eligibility-faq') return;
    const details = document.getElementById('eligibility-faq');
    if (details) details.open = true;
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#eligibility-faq"]');
    if (link) reveal(link.hash);
  });
  window.addEventListener('hashchange', () => reveal(location.hash));
  reveal(location.hash);
})();
