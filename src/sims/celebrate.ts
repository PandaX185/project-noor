// A tiny confetti burst at a point on the page, in Nour's colours.
// Call celebrate(x, y) with viewport coordinates. Respects prefers-reduced-motion:
// then it just shows a single gentle pulse at the point instead of falling pieces.
const COLORS = ['#ffc24b', '#6fdc9b', '#6cc9ff', '#ff9a76', '#cfa9ff', '#58e0c2'];

export function celebrate(cx: number, cy: number) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
  const layer = document.createElement('div');
  layer.className = 'celebrate-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const spawn = (n: number) => {
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      const size = 6 + Math.random() * 7;
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.width = size + 'px';
      p.style.height = (size * (0.5 + Math.random())) + 'px';
      p.style.background = COLORS[(Math.random() * COLORS.length) | 0];
      if (Math.random() < 0.3) p.style.borderRadius = '50%';
      const ang = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 160;
      p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      p.style.setProperty('--dy', Math.sin(ang) * dist - 90 + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.style.animationDuration = (0.9 + Math.random() * 0.9) + 's';
      layer.appendChild(p);
    }
  };

  if (reduce) {
    const halo = document.createElement('i');
    halo.className = 'halo';
    halo.style.left = cx + 'px';
    halo.style.top = cy + 'px';
    halo.style.background = COLORS[0];
    layer.appendChild(halo);
  } else {
    spawn(42);
  }
  setTimeout(() => layer.remove(), 2200);
}

/** Confetti from the centre of an element (viewport coords). */
export function celebrateEl(el: Element) {
  const r = el.getBoundingClientRect();
  celebrate(r.left + r.width / 2, r.top + r.height / 2);
}

/** Nour cheers, wherever he is on the page. */
export function nourCheer(ms = 3000) {
  window.dispatchEvent(new CustomEvent('nour:feel', { detail: { mood: 'cheer', ms } }));
}
