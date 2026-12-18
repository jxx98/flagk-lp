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

// Pause the business flow highlight and the moving background together.
(() => {
  const toggle = document.querySelector('.business-motion-toggle');
  if (!toggle) return;
  const page = toggle.closest('.page-index');

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const paused = page.classList.toggle('is-motion-paused');
    toggle.textContent = paused ? '動きを再生する' : '動きを止める';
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
  const narrow = matchMedia('(max-width:720px)');
  let idle;
  window.addEventListener('scroll', () => {
    if (!narrow.matches) return;
    link.classList.add('is-scrolling');
    clearTimeout(idle);
    idle = setTimeout(() => link.classList.remove('is-scrolling'), 240);
  }, { passive:true });
})();
