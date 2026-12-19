(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const track = document.querySelector('.about-slides');
  const slides = [...track.children];
  let timer, visible = false, step = 0;
  function show() {
    track.style.setProperty('--turn', (-120 * step) + 'deg');
    slides.forEach((slide,i) => slide.setAttribute('aria-hidden',String(i !== step % slides.length)));
  }
  function update() {
    clearInterval(timer);
    if (visible && !reduced.matches && !document.hidden) {
      timer = setInterval(() => { step++; show(); }, 4800);
    }
  }
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(track.parentElement);
  show();
  update();
})();
