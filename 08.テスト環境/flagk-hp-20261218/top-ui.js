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
