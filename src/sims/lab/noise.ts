import { h, s, svg, txt, say, choice, type Mount } from '../dom';
const S = {
  en: { two: 'Two levels', ten: 'Ten levels', noise: 'Noise on the wire', ok: 'All 12 symbols were read correctly.', bad: (n: number) => `${n} of 12 symbols were misread. They are the red dots.`, label: 'Signal on a wire with noise' },
  ar: { two: 'مستويين بس', ten: 'عشر مستويات', noise: 'الشوشرة على السلك', ok: 'الـ 12 رمز اتقروا صح.', bad: (n: number) => `${n} من 12 رمز اتقروا غلط. هم النقط الحمرا.`, label: 'إشارة على سلك وعليها شوشرة' },
};
const wob = [0.62, -0.9, 0.35, 0.81, -0.44, -0.73, 0.97, -0.28, 0.55, -0.99, 0.7, -0.6];
const sent = [7, 2, 9, 4, 0, 6, 3, 8, 1, 5, 2, 7];
const mount: Mount = (el, lang) => {
  const w = S[lang]; let levels = 2, amp = 0.12;
  const stage = h('div'), out = say();
  const slider = h('input', { type: 'range', min: 0, max: 45, value: 12, oninput: () => { amp = Number(slider.value) / 100; draw(); } });
  function draw() {
    const gap = 1 / (levels - 1), y = (v: number) => 200 - v * 160; let wrong = 0;
    const lines = Array.from({ length: levels }, (_, i) => s('line', { x1: 40, x2: 470, y1: y(i * gap), y2: y(i * gap), stroke: 'var(--line)' }));
    const names = levels === 2 ? [txt(20, y(0) + 5, 0, { class: 'm' }), txt(20, y(1) + 5, 1, { class: 'm' })] : [0, 9].map((i) => txt(20, y(i * gap) + 5, i, { class: 'm' }));
    const pts = sent.map((d, i) => {
      const lv = levels === 2 ? d % 2 : d, real = lv * gap + wob[i] * amp;
      const read = Math.max(0, Math.min(levels - 1, Math.round(real / gap))), bad = read !== lv; if (bad) wrong++;
      return { x: 58 + i * 36, y: y(real), bad };
    });
    stage.replaceChildren(svg(480, 285, w.label, ...lines, ...names, s('polyline', { points: pts.map((p) => `${p.x},${p.y}`).join(' '), fill: 'none', stroke: 'var(--muted)', 'stroke-width': 2 }), ...pts.map((p) => s('circle', { cx: p.x, cy: p.y, r: 7, fill: p.bad ? 'var(--bad)' : 'var(--accent)', stroke: p.bad ? 'var(--text)' : 'none', 'stroke-width': 2 }))));
    out.textContent = wrong ? w.bad(wrong) : w.ok;
  }
  el.append(choice<number>([[2, w.two], [10, w.ten]], 2, (v) => { levels = v; draw(); }), stage, h('label', {}, w.noise, slider), out);
  draw();
};
export default mount;
