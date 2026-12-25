import { h, s, svg, txt, btn, choice, say, wire, type Mount } from '../dom';
export const G: Record<string, (a: number, b: number) => number> = { AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: (a) => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b };
const S = {
  en: { label: 'Logic gate', sw: 'Input', out: 'out', AND: 'On only when both inputs are on.', OR: 'On when at least one input is on.', NOT: 'Gives back the opposite.', NAND: 'Off only when both inputs are on.', NOR: 'On only when both inputs are off.', XOR: 'On when the inputs differ.' },
  ar: { label: 'بوابة منطقية', sw: 'الدخل', out: 'خرج', AND: 'ينوّر بس لو الاتنين شغالين.', OR: 'ينوّر لو واحد على الأقل شغال.', NOT: 'بيرجّعلك العكس.', NAND: 'يطفي بس لو الاتنين شغالين.', NOR: 'ينوّر بس لو الاتنين مطفيين.', XOR: 'ينوّر لو الاتنين مختلفين.' },
} as Record<string, Record<string, string>>;
const shape: Record<string, string> = { AND: 'M180 60h60a55 55 0 0 1 0 110h-60z', OR: 'M175 60h40q60 5 90 55-30 50-90 55h-40q30-55 0-110z', NOT: 'M185 60l100 55-100 55z' };
shape.NAND = shape.AND; shape.NOR = shape.OR; shape.XOR = shape.OR;
const mount: Mount = (el, lang, o) => {
  const w = S[lang], list: string[] = o.list ?? Object.keys(G); let g = list[0], a = 1, b = 0;
  const st = h('div'), tb = h('tbody'), th = h('tr'), out = say();
  const A = btn('', () => { a ^= 1; draw(); }), B = btn('', () => { b ^= 1; draw(); });
  function draw() {
    const one = g === 'NOT', q = G[g](a, b), bub = ['NAND', 'NOR', 'NOT'].includes(g), end = g === 'NOT' ? 285 : g.includes('AND') ? 295 : 305;
    A.textContent = `${w.sw} A = ${a}`; B.textContent = `${w.sw} B = ${b}`; A.setAttribute('aria-pressed', String(!!a)); B.setAttribute('aria-pressed', String(!!b)); B.hidden = one;
    st.replaceChildren(svg(480, 230, `${w.label} ${g}`, wire(one ? 'M50 115H190' : 'M50 85H190', !!a), one ? null : wire('M50 145H190', !!b), wire(`M${end + (bub ? 16 : 0)} 115H400`, !!q),
      s('path', { d: shape[g], class: `box${q ? ' on' : ''}` }), g === 'XOR' ? s('path', { d: 'M160 60q30 55 0 110', class: 'box', style: 'fill:none' }) : null, bub ? s('circle', { cx: end + 8, cy: 115, r: 8, class: 'box' }) : null,
      txt(g === 'NOT' ? 218 : 236, 121, g, { class: 'm' }), txt(32, one ? 121 : 91, 'A', { class: 'm' }), one ? null : txt(32, 151, 'B', { class: 'm' }), s('circle', { cx: 425, cy: 115, r: 25, class: `lampo${q ? ' on' : ''}` }), txt(425, 168, w.out)));
    th.replaceChildren(...(one ? ['A', w.out] : ['A', 'B', w.out]).map((x) => h('th', {}, x)));
    tb.replaceChildren(...(one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]).map((r) => h('tr', { class: r[0] === a && (one || r[1] === b) ? 'on' : '' }, ...r.map((x) => h('td', {}, x)), h('td', {}, G[g](r[0], r[1] ?? 0)))));
    out.textContent = w[g];
  }
  el.append(list.length > 1 ? choice<string>(list.map((x) => [x, x]), g, (v) => { g = v; draw(); }) : '', st, h('div', { class: 'row c' }, A, B), out, h('div', { class: 'row c' }, h('table', { dir: 'ltr' }, h('thead', {}, th), tb))); draw();
};
export default mount;
