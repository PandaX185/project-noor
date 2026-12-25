import { h, s, svg, txt, btn, say, wire, type Mount } from '../dom';
const S = {
  en: { b: 'Flip the input', one: 'Input 1: the lower transistor closes and drains the output to ground. The upper one is open. Output 0.', zero: 'Input 0: the upper transistor closes and connects the output to power. The lower one is open. Output 1.', label: 'CMOS inverter', on: 'closed', off: 'open', in: 'in', out: 'out' },
  ar: { b: 'اقلب الدخل', one: 'الدخل 1: الـ transistor اللي تحت وصّل وفضّى الخرج في الأرضي، واللي فوق فصل. الخرج 0.', zero: 'الدخل 0: الـ transistor اللي فوق وصّل الخرج بالكهربا، واللي تحت فصل. الخرج 1.', label: 'CMOS inverter', on: 'موصّل', off: 'فاصل', in: 'دخل', out: 'خرج' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang], st = h('div'), out = say(); let a = 0;
  const T = (y: number, name: string, on: boolean) => s('g', {}, s('rect', { x: 190, y, width: 100, height: 62, rx: 4, class: `box${on ? ' on' : ''}` }), txt(240, y + 26, name, { class: 'm' }), txt(240, y + 48, on ? w.on : w.off, { style: 'font-size:14px' }));
  function draw() {
    st.replaceChildren(svg(480, 340, w.label, wire('M240 40V70', !a, false), wire('M240 132V208', !a, false), wire('M240 270V306', false), wire('M70 170H140V101H190M140 170V239H190', !!a, false), wire('M240 170H380', !a, false), !a ? wire('M240 40V170H380', true) : null,
      a ? s('path', { d: 'M380 170H240V306', class: 'wire flow', style: 'stroke:var(--cold)' }) : null,
      T(70, 'pMOS', !a), T(208, 'nMOS', !!a), txt(240, 28, 'V+ (1)', { class: 'm' }), txt(240, 330, 'GND (0)', { class: 'm' }),
      s('circle', { cx: 50, cy: 170, r: 24, class: `box${a ? ' on' : ''}` }), txt(50, 176, a, { class: 'm' }), txt(50, 216, w.in), s('circle', { cx: 405, cy: 170, r: 24, class: `box${!a ? ' on' : ''}` }), txt(405, 176, a ? 0 : 1, { class: 'm' }), txt(405, 216, w.out)));
    out.textContent = a ? w.one : w.zero;
  }
  el.append(st, h('div', { class: 'row c' }, btn(w.b, () => { a ^= 1; draw(); })), out); draw();
};
export default mount;
