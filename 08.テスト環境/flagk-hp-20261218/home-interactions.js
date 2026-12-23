// Track only links to sections on this page.
(() => {
  const links = [...document.querySelectorAll('#site-nav a[href^="#"]')];
  const entries = links.map(link => ({ link, target: document.getElementById(link.hash.slice(1)) })).filter(x => x.target);
  if (!entries.length) return;
  let pending = false;
  function update() {
    pending = false;
    const header = document.querySelector('.header');
    const line = (header?.getBoundingClientRect().height || 80) + Math.min(window.innerHeight * 0.22, 150);
    let active = null;
    for (const item of entries) {
      const bounds = item.target.getBoundingClientRect();
      if (bounds.top <= line && line < bounds.bottom) active = item;
    }
    entries.forEach(item => {
      if (item === active) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(update); } }
  let arrivalHeading = null;
  let arrivalTimer = 0;

  function showArrival() {
    const heading = arrivalHeading;
    arrivalHeading = null;
    if (!heading) return;

    const bounds = heading.getBoundingClientRect();
    const headerBottom = document.querySelector('.header')?.getBoundingClientRect().bottom ?? 0;
    if (bounds.bottom <= headerBottom || bounds.top >= window.innerHeight) return;

    heading.classList.remove('section-arrival');
    requestAnimationFrame(() => requestAnimationFrame(() => heading.classList.add('section-arrival')));
  }

  function scheduleArrival() {
    if (!arrivalHeading) return;
    window.clearTimeout(arrivalTimer);
    arrivalTimer = window.setTimeout(showArrival, 160);
  }

  function queueArrival(target) {
    arrivalHeading = target.querySelector('h2');
    scheduleArrival();
  }

  entries.forEach(({ link, target }) => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      queueArrival(target);
    });
  });

  if (document.referrer) {
    const referrer = new URL(document.referrer);
    const entry = entries.find(({ link }) => link.hash === window.location.hash);
    if (entry && referrer.origin === window.location.origin && referrer.pathname !== window.location.pathname) {
      window.addEventListener('pageshow', () => queueArrival(entry.target), { once: true });
    }
  }

  window.addEventListener('scroll', scheduleArrival, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  document.fonts?.ready.then(schedule);
  schedule();
})();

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
