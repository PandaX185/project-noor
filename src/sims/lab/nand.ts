import { h, s, svg, txt, btn, choice, say, wire, type Mount } from '../dom';
const S = {
  en: { sw: 'Input', label: 'Built only from NAND gates', out: (g: string, n: number, q: number) => `${g} made from ${n} NAND gate${n > 1 ? 's' : ''}. Output: ${q}.` },
  ar: { sw: 'الدخل', label: 'متعملة كلها من NAND', out: (g: string, n: number, q: number) => `${g} معمولة من NAND بس، وعددهم ${n}. الخرج: ${q}.` },
};
const N = (a: number, b: number) => 1 - (a & b);
const mount: Mount = (el, lang) => {
  const w = S[lang]; let g = 'NOT', a = 1, b = 0; const st = h('div'), out = say();
  const A = btn('', () => { a ^= 1; draw(); }), B = btn('', () => { b ^= 1; draw(); });
  const gate = (x: number, y: number, q: number) => s('g', {}, s('path', { d: `M${x} ${y - 28}h28a28 28 0 0 1 0 56h-28z`, class: `box${q ? ' on' : ''}` }), s('circle', { cx: x + 62, cy: y, r: 6, class: 'box' }), txt(x + 26, y + 5, 'NAND', { class: 'm', style: 'font-size:12px' }));
  function draw() {
    let k: any[] = [], q = 0, n = 1;
    if (g === 'NOT') { q = N(a, a); k = [wire('M50 110H170V96H200M170 110V124H200', !!a), wire('M268 110H410', !!q), gate(200, 110, q)]; }
    if (g === 'AND') { const m = N(a, b); q = N(m, m); n = 2; k = [wire('M50 96H130', !!a), wire('M50 124H130', !!b), wire('M198 110H240V96H270M240 110V124H270', !!m), wire('M338 110H410', !!q), gate(130, 110, m), gate(270, 110, q)]; }
    if (g === 'OR') { const x = N(a, a), y = N(b, b); q = N(x, y); n = 3; k = [wire('M50 60H100V46H130M100 60V74H130', !!a), wire('M50 160H100V146H130M100 160V174H130', !!b), wire('M198 60H235V96H270', !!x), wire('M198 160H235V124H270', !!y), wire('M338 110H410', !!q), gate(130, 60, x), gate(130, 160, y), gate(270, 110, q)]; }
    if (g === 'XOR') { const m = N(a, b), x = N(a, m), y = N(b, m); q = N(x, y); n = 4; k = [wire('M50 36H205', !!a), wire('M70 36V96H85', !!a), wire('M50 184H205', !!b), wire('M70 184V124H85', !!b), wire('M153 110H180V64H205M180 110V156H205', !!m), wire('M273 50H290V96H315', !!x), wire('M273 170H290V124H315', !!y), wire('M383 110H410', !!q), gate(85, 110, m), gate(205, 50, x), gate(205, 170, y), gate(315, 110, q)]; }
    const one = g === 'NOT'; B.hidden = one;
    [[A, a, 'A'], [B, b, 'B']].forEach(([e, v, nm]: any) => { e.textContent = `${w.sw} ${nm} = ${v}`; e.setAttribute('aria-pressed', String(!!v)); });
    const ys = { NOT: [110, 0], AND: [96, 124], OR: [60, 160], XOR: [36, 184] }[g]!;
    st.replaceChildren(svg(480, 220, w.label, ...k, txt(32, ys[0] + 5, 'A', { class: 'm' }), one ? null : txt(32, ys[1] + 5, 'B', { class: 'm' }), s('circle', { cx: 435, cy: 110, r: 24, class: `lampo${q ? ' on' : ''}` })));
    out.textContent = w.out(g, n, q);
  }
  el.append(choice<string>(['NOT', 'AND', 'OR', 'XOR'].map((x) => [x, x]), 'NOT', (v) => { g = v; draw(); }), st, h('div', { class: 'row c' }, A, B), out); draw();
};
export default mount;
