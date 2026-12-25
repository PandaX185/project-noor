import { h, s, svg, txt, say, type Mount } from '../dom';
const S = { en: { p: 'Work that can be split', n: 'Cores', label: 'Speedup as cores increase', y: 'speedup', x: 'cores', out: (a: string, n: number, m: string) => `${n} cores make it ${a} times faster. Even with endless cores it could never pass ${m}.`, none: 'no limit' }, ar: { p: 'الشغل اللي ينفع يتقسم', n: 'عدد الـ Cores', label: 'السرعة مع زيادة الـ cores', y: 'السرعة', x: 'cores', out: (a: string, n: number, m: string) => `${n} cores بيخلّوه أسرع ${a} مرة. وحتى لو معاك cores ملهاش آخر، عمرك ما هتعدّي ${m}.`, none: 'مفيش حد' } };
const mount: Mount = (el, lang) => {
  const w = S[lang], st = h('div'), out = say(), pl = h('span', { class: 'ltr' }), nl = h('span', { class: 'ltr' }), P = h('input', { type: 'range', min: 50, max: 99, value: 90, oninput: () => draw() }), N = h('input', { type: 'range', min: 1, max: 64, value: 8, oninput: () => draw() });
  function draw() {
    const p = +P.value / 100, n = +N.value, f = (k: number) => 1 / (1 - p + p / k), X = (k: number) => 50 + ((k - 1) / 63) * 410, top = 4 * [1, 2, 3, 5, 10, 15, 20].find((q) => q * 4 >= f(64))!, Y = (v: number) => 210 - (v / top) * 180;
    pl.textContent = `${P.value}%`; nl.textContent = N.value;
    st.replaceChildren(svg(480, 260, w.label, ...[0, 0.25, 0.5, 0.75, 1].map((q) => s('g', {}, s('line', { x1: 50, x2: 460, y1: Y(q * top), y2: Y(q * top), stroke: 'var(--line)' }), txt(28, Y(q * top) + 5, Math.round(q * top * 10) / 10, { class: 'm dim', style: 'font-size:13px' }))),
      s('polyline', { points: Array.from({ length: 64 }, (_, i) => `${X(i + 1)},${Y(f(i + 1))}`).join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 4 }), s('circle', { cx: X(n), cy: Y(f(n)), r: 9, fill: 'var(--accent)', stroke: 'var(--text)', 'stroke-width': 3 }), ...[1, 16, 32, 48, 64].map((k) => txt(X(k), 232, k, { class: 'm dim', style: 'font-size:13px' })), txt(255, 254, w.x, { class: 'dim' }), txt(50, 18, w.y, { class: 'dim', 'text-anchor': 'start' })));
    out.textContent = w.out(f(n).toFixed(1), n, `${Math.round(1 / (1 - p))}×`);
  }
  el.append(st, h('div', { class: 'row' }, h('label', {}, w.p, P, pl), h('label', {}, w.n, N, nl)), out); draw();
};
export default mount;
