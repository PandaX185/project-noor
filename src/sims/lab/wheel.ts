import { h, s, svg, txt, btn, say, bin, type Mount } from '../dom';
const S = {
  en: { plus: 'Add 1', minus: 'Subtract 1', over: 'Overflow! The true answer does not fit, so the sign flipped.', ok: (a: number) => `The pattern ${bin(a, 4)} stands for ${a > 7 ? a - 16 : a}.`, label: 'Wheel of 4-bit signed numbers' },
  ar: { plus: 'زوّد 1', minus: 'نقّص 1', over: 'Overflow! الناتج الحقيقي مش داخل في الخانات، فالإشارة اتقلبت.', ok: (a: number) => `النمط ${bin(a, 4)} معناه \u2066${a > 7 ? a - 16 : a}\u2069.`, label: 'عجلة الأرقام بإشارة من 4 خانات' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang]; let v = 5; const st = h('div'), out = say();
  const go = (d: number) => { const o = v; v = (v + d + 16) % 16; draw(); if ((o === 7 && d > 0) || (o === 8 && d < 0)) out.textContent = w.over; };
  function draw() {
    st.replaceChildren(svg(460, 380, w.label,
      s('line', { x1: 230 + 150 * Math.sin(Math.PI * 0.9375), y1: 190 - 150 * Math.cos(Math.PI * 0.9375), x2: 230 + 184 * Math.sin(Math.PI * 0.9375), y2: 190 - 184 * Math.cos(Math.PI * 0.9375), stroke: 'var(--bad)', 'stroke-width': 3 }),
      ...Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * 2 * Math.PI, x = 230 + 152 * Math.sin(a), y = 190 - 152 * Math.cos(a), on = i === v;
        return s('g', {}, s('circle', { cx: x, cy: y, r: 25, class: `box${on ? ' on' : ''}` }), txt(x, y + 6, i > 7 ? i - 16 : i, { class: 'm' }), txt(230 + 102 * Math.sin(a), 195 - 104 * Math.cos(a), bin(i, 4), { class: 'm dim', style: 'font-size:13px' }));
      }), txt(230, 202, v > 7 ? v - 16 : v, { class: 'm', style: 'font-size:38px' })));
    out.textContent = w.ok(v);
  }
  el.append(st, h('div', { class: 'row c' }, btn(w.minus, () => go(-1)), btn(w.plus, () => go(1))), out); draw();
};
export default mount;
