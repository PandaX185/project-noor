import { h, s, svg, btn, say, still, type Mount } from '../dom';
const S = { en: { seq: 'Read 8 neighbours', rnd: 'Read 8 scattered blocks', label: 'Hard disk platter and arm', idle: 'Pick a pattern and watch the arm.', run: (i: number, t: number) => `Block ${i} of 8. Time so far: ${t.toFixed(1)} ms`, end: (t: number) => `Done in about ${t.toFixed(0)} ms. Almost all of it was waiting for parts to move.` }, ar: { seq: 'اقرا 8 جنب بعض', rnd: 'اقرا 8 متفرقين', label: 'قرص ودراع الـ hard disk', idle: 'اختار نمط واتفرج على الدراع.', run: (i: number, t: number) => `البلوك ${i} من 8. الوقت لحد دلوقتي: ${t.toFixed(1)} ms`, end: (t: number) => `خلص في حوالي ${t.toFixed(0)} ms. تقريبًا كلها كانت انتظار لحاجات بتتحرك.` } };
const mount: Mount = (el, lang) => {
  const w = S[lang], out = say(); let tm = 0; out.textContent = w.idle;
  const spin = s('g', { style: 'transform-origin:190px 150px' }, s('circle', { cx: 190, cy: 150, r: 130, class: 'box' }), ...[108, 86, 64, 42].map((r) => s('circle', { cx: 190, cy: 150, r, fill: 'none', stroke: 'var(--line)' })), s('path', { d: 'M190 150L190 20A130 130 0 0 1 236 28z', fill: 'var(--accent)', opacity: 0.25 }), s('circle', { cx: 190, cy: 150, r: 16, fill: 'var(--muted)' }));
  if (!still()) spin.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 2200, iterations: Infinity });
  const arm = s('g', { style: 'transform-origin:400px 250px;transition:transform .35s' }, s('path', { d: 'M400 250L300 100', stroke: 'var(--text)', 'stroke-width': 9, 'stroke-linecap': 'round' }), s('circle', { cx: 300, cy: 100, r: 9, fill: 'var(--accent)' }), s('circle', { cx: 400, cy: 250, r: 19, fill: 'var(--muted)' }));
  const go = (tr: number[]) => {
    clearInterval(tm); let i = 0, t = 0, at = 0.5;
    const one = () => { if (i >= 8) { clearInterval(tm); out.textContent = w.end(t); return; } const d = Math.abs(tr[i] - at); if (d > 0 || i === 0) t += 1 + d * 14 + 4.2; else t += 0.03; at = tr[i]; arm.style.transform = `rotate(${-at * 24}deg)`; i++; out.textContent = w.run(i, t); };
    one(); tm = window.setInterval(one, 520);
  };
  el.append(svg(480, 300, w.label, spin, arm), h('div', { class: 'row c' }, btn(w.seq, () => go(Array(8).fill(0.3))), btn(w.rnd, () => go([0.9, 0.1, 0.7, 0.25, 1, 0.4, 0.8, 0.05]))), out);
};
export default mount;
