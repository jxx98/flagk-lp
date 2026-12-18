// Decorative animation only: metric values and achievement claims never change.
(() => {
  const section = document.querySelector('#numbers');
  if (!section) return;
  const icons = [...section.querySelectorAll('.results-symbol')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  icons.forEach((icon, index) => {
    icon.style.setProperty('--result-order', index);
    icon.querySelectorAll('svg path, svg rect').forEach((line, lineIndex) => {
      line.setAttribute('pathLength', '100');
      line.style.setProperty('--line-order', lineIndex);
      line.classList.add('result-drawn-line');
    });
  });
  function sync() {
    section.classList.toggle('results-active', visible && !document.hidden && !motion.matches);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.15 });
    observer.observe(section);
  } else {
    visible = true;
    sync();
  }
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();

// Section backgrounds pause offscreen. Only supplied numeric text can count up.
(() => {
  const sections = [...document.querySelectorAll('[data-ambient-motion]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const counters = [...document.querySelectorAll('#numbers .results-value strong')].flatMap(node => {
    const original = node.textContent.trim();
    if (!/^\d[\d,]*(?:\.\d+)?$/.test(original)) return [];
    const target = Number(original.replaceAll(',', ''));
    if (!Number.isFinite(target) || target < 0) return [];
    const decimals = original.split('.')[1]?.length || 0;
    const parent = node.closest('.results-value');
    if (parent) {
      parent.setAttribute('aria-label', parent.textContent.trim());
      node.setAttribute('aria-hidden', 'true');
    }
    return [{ node, original, target, decimals, elapsed: 0, previous: null, done: false }];
  });
  let frame = 0;
  const canCount = () => visible.has(document.querySelector('#numbers')) && !document.hidden && !motion.matches;
  function tick(now) {
    frame = 0;
    if (!canCount()) return;
    let pending = false;
    counters.forEach(counter => {
      if (counter.done) return;
      if (counter.previous !== null) counter.elapsed += Math.min(now - counter.previous, 100);
      counter.previous = now;
      const progress = Math.min(counter.elapsed / 1500, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.node.textContent = (counter.target * eased).toLocaleString('ja-JP', { minimumFractionDigits: counter.decimals, maximumFractionDigits: counter.decimals });
      if (progress === 1) {
        counter.node.textContent = counter.original;
        counter.done = true;
      } else pending = true;
    });
    if (pending) frame = requestAnimationFrame(tick);
  }
  function sync() {
    sections.forEach(section => section.classList.toggle('motion-active', visible.has(section) && !document.hidden && !motion.matches));
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    counters.forEach(counter => { counter.previous = null; });
    if (motion.matches) {
      counters.forEach(counter => { counter.node.textContent = counter.original; counter.done = true; });
    } else if (canCount() && counters.some(counter => !counter.done)) frame = requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
      sync();
    }, { threshold: 0.1 });
    sections.forEach(section => observer.observe(section));
  } else {
    sections.forEach(section => visible.add(section));
    sync();
  }
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
})();
