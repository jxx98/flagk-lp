// Displace all three ribbons and the fine lines together, leaving the pole and lettering fixed.
(() => {
  const flag = document.querySelector('.co-flag');
  if (!flag) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = [...flag.querySelectorAll('#fold, g > path[fill]')];
  const originals = paths.map(path => path.getAttribute('d'));
  const top = 'M95 72C180 10 268 133 376 75';
  const outlines = [
    top,
    top + 'L376 111L95 142Z',
    'M132 151L376 125L376 200Z',
    'M95 155L376 214C286 281 202 164 95 226Z'
  ];
  // Sample each edge separately to preserve the corners of the original drawing.
  const samples = outlines.map(outline => {
    const points = [];
    let start;
    for (const segment of outline.match(/[MLC][^MLCZ]+/g)) {
      const coords = segment.slice(1).trim().split(/\s+/).map(Number);
      const end = coords.slice(-2);
      if (start) {
        const [x,y] = start;
        const [u,v] = end;
        const curve = segment[0] === 'C';
        const count = Math.ceil(Math.hypot(u-x,v-y)/7);
        for (let i=1; i<=count; i++) {
          const t=i/count, r=1-t;
          points.push(curve ? [
            r**3*x + 3*r*r*t*coords[0] + 3*r*t*t*coords[2] + t**3*u,
            r**3*y + 3*r*r*t*coords[1] + 3*r*t*t*coords[3] + t**3*v
          ] : [x+(u-x)*t, y+(v-y)*t]);
        }
      } else points.push(end);
      start = end;
    }
    return points;
  });
  let visible=false, frame=0, last=0;
  function wave(now) {
    frame=requestAnimationFrame(wave);
    if (now-last < 32) return;
    last=now;
    const phase=now*2*Math.PI/5200;
    samples.forEach((points,i) => {
      const line=points.map(([x,y]) => {
        const distance=(x-95)/281;
        const angle=phase-distance*5.2;
        const rise=distance*(13*Math.sin(angle)+2*Math.sin(2*angle));
        return (x+distance*2*Math.cos(angle)).toFixed(2)+' '+(y+rise).toFixed(2);
      });
      paths[i].setAttribute('d','M'+line.join('L')+(i?'Z':''));
    });
  }
  function update() {
    cancelAnimationFrame(frame);
    if (motion.matches) paths.forEach((p,i)=>p.setAttribute('d',originals[i]));
    else if (visible && !document.hidden) frame=requestAnimationFrame(wave);
  }
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; update(); }).observe(flag);
  motion.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
})();
