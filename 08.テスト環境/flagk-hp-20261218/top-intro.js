(() => {
  const intro = document.querySelector('.site-intro');
  if (!intro) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navigation = performance.getEntriesByType('navigation')[0];
  if (location.hash || reduced.matches || navigation?.type === 'back_forward') return;
  let timer = 0;
  function finish() {
    intro.hidden = true;
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
  }
  function onKey(event) { if (event.key === 'Escape') finish(); }
  intro.querySelector('button').addEventListener('click', finish);
  intro.addEventListener('animationend', event => { if (event.target === intro) finish(); });
  document.addEventListener('keydown', onKey);
  reduced.addEventListener('change', () => { if (reduced.matches) finish(); });
  intro.hidden = false;
  timer = window.setTimeout(finish, 850);
})();
