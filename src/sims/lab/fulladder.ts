import { h, s, svg, txt, btn, say, wire, type Mount } from '../dom';
const S = { en: { label: 'Full adder from two XOR, two AND and one OR', out: (n: number, c: number, q: number) => `${n} of the three inputs are on, so the answer is ${n}: in binary, carry ${c} and sum ${q}.` }, ar: { label: 'Full adder من 2 XOR و 2 AND و OR', out: (n: number, c: number, q: number) => `عندك ${n} من التلاتة شغالين، يبقى الناتج ${n}: بالـ binary يعني carry ${c} و sum ${q}.` } };
const mount: Mount = (el, lang) => {
  const w = S[lang], v = [1, 1, 0], nm = ['A', 'B', 'Cin'], st = h('div'), out = say();
  const bs = nm.map((_, i) => btn('', () => { v[i] ^= 1; draw(); }));
  const box = (x: number, y: number, t: string, on: number) => s('g', {}, s('rect', { x, y, width: 66, height: 48, rx: 5, class: `box${on ? ' on' : ''}` }), txt(x + 33, y + 29, t, { class: 'm' }));
  function draw() {
    const [a, b, c] = v, x = a ^ b, q = x ^ c, g = a & b, k = x & c, o = g | k;
    bs.forEach((e, i) => { e.textContent = `${nm[i]} = ${v[i]}`; e.setAttribute('aria-pressed', String(!!v[i])); });
    st.replaceChildren(svg(480, 270, w.label, wire('M50 40H110', !!a), wire('M66 40V205H110', !!a), wire('M50 65H110', !!b), wire('M84 65V230H110', !!b), wire('M176 52H250', !!x), wire('M212 52V128H250', !!x), wire('M50 105H228V74H250', !!c), wire('M228 105V152H250', !!c), wire('M316 64H410', !!q), wire('M316 140H332V170H346', !!k), wire('M176 217H332V194H346', !!g), wire('M412 182H424', !!o),
      box(110, 28, 'XOR', x), box(250, 40, 'XOR', q), box(250, 116, 'AND', k), box(110, 193, 'AND', g), box(346, 158, 'OR', o),
      ...[[40, 'A'], [65, 'B'], [105, 'Cin']].map(([y, t]) => txt(28, Number(y) + 5, t, { class: 'm' })), s('circle', { cx: 430, cy: 64, r: 21, class: `lampo${q ? ' on' : ''}` }), txt(430, 110, 'sum', { class: 'm' }), s('circle', { cx: 444, cy: 182, r: 21, class: `lampo${o ? ' on' : ''}` }), txt(440, 228, 'Cout', { class: 'm' })));
    out.textContent = w.out(a + b + c, o, q);
  }
  el.append(st, h('div', { class: 'row c' }, ...bs), out); draw();
};
export default mount;
