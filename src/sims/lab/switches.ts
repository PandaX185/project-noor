import { h, s, svg, btn, choice, say, wire, type Mount } from '../dom';
const S = {
  en: { ser: 'One after the other', par: 'Side by side', sw: 'Switch', label: 'Two switches and a lamp', on: 'The lamp is on. Current found a complete path.', off: 'The lamp is off. Every path is broken somewhere.' },
  ar: { ser: 'ورا بعض', par: 'جنب بعض', sw: 'مفتاح', label: 'مفتاحين ولمبة', on: 'اللمبة نوّرت، لأن التيار لقى سكة كاملة.', off: 'اللمبة مطفية، لأن كل سكة مقطوعة في حتة.' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang]; let m = 's', a = 0, b = 0; const st = h('div'), out = say();
  const A = btn('', () => { a ^= 1; draw(); }), B = btn('', () => { b ^= 1; draw(); });
  const sw = (x: number, y: number, on: number) => s('g', {}, s('circle', { cx: x, cy: y, r: 6, fill: 'var(--text)' }), s('circle', { cx: x + 70, cy: y, r: 6, fill: 'var(--text)' }), s('line', { x1: x, y1: y, x2: on ? x + 70 : x + 58, y2: on ? y : y - 38, stroke: on ? 'var(--accent)' : 'var(--text)', 'stroke-width': 5, 'stroke-linecap': 'round' }));
  function draw() {
    const q = m === 's' ? a & b : a | b;
    [[A, a, 'A'], [B, b, 'B']].forEach(([e, v, n]: any) => { e.textContent = `${w.sw} ${n}`; e.setAttribute('aria-pressed', String(!!v)); });
    const parts = m === 's' ? [wire('M60 120H120', true, !!q), wire('M190 120H250', !!a, !!q), wire('M320 120H395', !!q), sw(120, 120, a), sw(250, 120, b)]
      : [wire('M60 120H130V70H180', true, !!a), wire('M130 120V170H180', true, !!b), wire('M250 70H310V120', !!a), wire('M250 170H310V120', !!b), wire('M310 120H395', !!q), sw(180, 70, a), sw(180, 170, b)];
    st.replaceChildren(svg(480, 220, w.label, ...parts, s('path', { d: 'M40 95v50M60 107v26', stroke: 'var(--text)', 'stroke-width': 5 }), s('circle', { cx: 422, cy: 120, r: 27, class: `lampo${q ? ' on' : ''}` })));
    out.textContent = q ? w.on : w.off;
  }
  el.append(choice<string>([['s', w.ser], ['p', w.par]], 's', (v) => { m = v; draw(); }), st, h('div', { class: 'row c' }, A, B), out); draw();
};
export default mount;
