// TOP-specific menu. Preserve the hamburger markup when the state changes.
(() => {
  const menu = document.querySelector('.menu-hamburger');
  const nav = document.querySelector('#site-nav');
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
  window.matchMedia('(min-width: 851px)').addEventListener('change', event => {
    if (event.matches) setOpen(false);
  });
})();

// One-time, restrained arrival for content visuals; reduced-motion users see static content.
(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const nodes = document.querySelectorAll('.page-index .purpose-visual, .page-index .support-service-card, .page-index .workflow-step, .page-index .partner-process-stage, .page-index .top-recruit-photo, .page-index .home-section-title > [lang="en"], .page-index .opportunity-label');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, {threshold: .15});
  nodes.forEach(node => observer.observe(node));
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    observer.disconnect();
    nodes.forEach(node => node.classList.remove('is-revealed'));
  });
})();

// Keep the floating contact link clear of the contact panel and footer.
(() => {
  const link = document.querySelector('.floating-contact');
  if (!link) return;
  const end = document.querySelector('#contact');
  if (end && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(() => {
      link.classList.toggle('is-away', end.getBoundingClientRect().top < window.innerHeight);
    });
    observer.observe(end);
    observer.observe(document.querySelector('.home-footer'));
  }
})();

(() => {
  const toggle = document.querySelector('#quality-preview .sales-toggle');
  if (!toggle) return;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') === 'false';
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.textContent = opening ? '詳細を閉じる' : '連携の流れを見る';
  });
})();
