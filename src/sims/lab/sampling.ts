import { h, s, svg, say, type Mount } from '../dom';
const S = {
  en: { r: 'Samples', b: 'Bits per sample', label: 'A sound wave and its samples', out: (r: number, b: number) => `${r} samples × ${b} bits = ${r * b} bits for this slice of sound. The stepped line is what the computer can play back.` },
  ar: { r: 'عدد العينات', b: 'عدد الـ bits للعينة', label: 'موجة صوت وعيناتها', out: (r: number, b: number) => `${r * b} bits للحتة دي من الصوت: ${r} عينة، وكل عينة ${b} bits. الخط المدرّج هو اللي الكمبيوتر يقدر يشغّله تاني.` },
};
const f = (x: number) => 0.62 * Math.sin(x * 2 * Math.PI * 2) + 0.33 * Math.sin(x * 2 * Math.PI * 5 + 1);
const mount: Mount = (el, lang) => {
  const w = S[lang], st = h('div'), out = say();
  const r = h('input', { type: 'range', min: 4, max: 60, value: 14, oninput: () => draw() }), b = h('input', { type: 'range', min: 1, max: 8, value: 3, oninput: () => draw() });
  function draw() {
    const n = +r.value, q = 2 ** +b.value, X = (t: number) => 10 + t * 460, Y = (v: number) => 110 - v * 95;
    const smp = Array.from({ length: n }, (_, i) => { const t = i / n; return { t, v: (Math.round(((f(t) + 1) / 2) * (q - 1)) / (q - 1)) * 2 - 1 }; });
    st.replaceChildren(svg(480, 220, w.label,
      s('polyline', { points: Array.from({ length: 200 }, (_, i) => `${X(i / 199)},${Y(f(i / 199))}`).join(' '), fill: 'none', stroke: 'var(--muted)', 'stroke-width': 2 }),
      s('path', { d: smp.map((p, i) => `${i ? 'L' : 'M'}${X(p.t)} ${Y(p.v)}H${X((i + 1) / n)}`).join(''), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 3 }),
      ...(n < 40 ? smp.map((p) => s('circle', { cx: X(p.t), cy: Y(p.v), r: 4, fill: 'var(--accent)' })) : [])));
    out.textContent = w.out(n, +b.value);
  }
  el.append(st, h('div', { class: 'row' }, h('label', {}, w.r, r), h('label', {}, w.b, b)), out); draw();
};
export default mount;
