(() => {
  const diagram = document.querySelector('.nf-cloud');
  if (!diagram) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  function syncPlayback() {
    diagram.classList.toggle('nf-running', inView && !document.hidden && !reducedMotion.matches);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncPlayback();
    }, { threshold: 0.15 });
    observer.observe(diagram);
  } else {
    inView = true;
    syncPlayback();
  }
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);

  const svg = diagram.querySelector('.support-links');
  if (!svg) return;
  const tracks = svg.querySelector('.support-tracks');
  const packets = svg.querySelector('.support-packets');
  const sources = [...diagram.querySelectorAll('.nf-source')];
  const hub = diagram.querySelector('.nf-hub');
  let frame = 0;
  function draw() {
    frame = 0;
    const box = diagram.getBoundingClientRect();
    if (!box.width) return;
    const h = hub.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    tracks.replaceChildren();
    packets.replaceChildren();
    const ex = h.left - box.left - 2;
    const ey = h.top - box.top + h.height / 2;
    sources.forEach((source, i) => {
      const s = source.getBoundingClientRect();
      const sx = s.right - box.left;
      const sy = s.top - box.top + s.height / 2;
      const bend = Math.max(12, (ex - sx) * 0.55);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      // Side-by-side channels route below the cards, never through another label.
      const horizontal = sources.length > 1 && Math.abs(sources[0].getBoundingClientRect().top - sources[1].getBoundingClientRect().top) < 2;
      if (horizontal) {
        const startX = s.left - box.left + s.width / 2;
        const startY = s.bottom - box.top;
        const laneY = Math.max(...sources.map(node => node.getBoundingClientRect().bottom - box.top)) + 14 + i * 4;
        const turnX = ex - 16;
        path.setAttribute('d', `M${startX} ${startY}V${laneY - 6}Q${startX} ${laneY},${startX + 6} ${laneY}H${turnX - 6}Q${turnX} ${laneY},${turnX} ${laneY - 6}V${ey + 6}Q${turnX} ${ey},${turnX + 6} ${ey}H${ex}`);
      } else {
        path.setAttribute('d', `M${sx} ${sy}C${sx + bend} ${sy},${ex - bend} ${ey},${ex} ${ey}`);
      }
      tracks.append(path);
      const signal = path.cloneNode();
      signal.setAttribute('pathLength', '100');
      signal.style.setProperty('--signal-delay', `${i * 1.95}s`);
      packets.append(signal);
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    [diagram, hub, ...sources].forEach(node => observer.observe(node));
  }
  window.addEventListener('resize', schedule, { passive: true });
  document.fonts?.ready.then(schedule);
  schedule();
})();
