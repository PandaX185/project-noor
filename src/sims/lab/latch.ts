import { h, s, svg, txt, btn, say, wire, type Mount } from '../dom';
const S = {
  en: { set: 'Pulse Set', rst: 'Pulse Reset', both: 'Hold both', label: 'SR latch from two NOR gates', s1: 'Set was pressed and released. Q is still 1. The loop is holding it.', s0: 'Reset was pressed and released. Q is still 0. The loop is holding it.', now: 'The button is down, so it forces the loop into a new state.', bad: 'Both held: Q and its opposite are both 0, which contradicts itself. Real designs forbid this.' },
  ar: { set: 'دوسة على Set', rst: 'دوسة على Reset', both: 'دوس الاتنين', label: 'SR latch من بوابتين NOR', s1: 'دوست على Set وسبتها، و Q لسه 1. اللفّة هي اللي ماسكاها.', s0: 'دوست على Reset وسبتها، و Q لسه 0. اللفّة هي اللي ماسكاها.', now: 'الزرار مدوس، فبيجبر اللفّة تروح لحالة جديدة.', bad: 'الاتنين مدوسين: Q وعكسها بقوا 0 مع بعض، وده كلام متناقض. التصميمات الحقيقية بتمنع الحالة دي.' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang]; let q = 0, S1 = 0, R1 = 0, timer = 0; const st = h('div'), out = say();
  const pulse = (a: number, b: number) => { clearTimeout(timer); S1 = a; R1 = b; if (a !== b) q = a; draw(); timer = window.setTimeout(() => { S1 = R1 = 0; if (a && b) q = 0; draw(); }, a && b ? 2600 : 900); };
  function draw() {
    const bad = S1 & R1, Q = bad ? 0 : q, N = bad ? 0 : 1 - q;
    const nor = (y: number, on: number) => s('g', {}, s('path', { d: `M190 ${y - 34}h28q45 4 66 34-21 30-66 34h-28q20-34 0-68z`, class: `box${on ? ' on' : ''}` }), s('circle', { cx: 292, cy: y, r: 7, class: 'box' }), txt(236, y + 6, 'NOR', { class: 'm' }));
    st.replaceChildren(svg(480, 260, w.label, wire('M60 52H198', !!R1), wire('M60 208H198', !!S1), wire('M300 70H410', !!Q), wire('M300 190H410', !!N), wire('M340 70V104L150 152V174H198', !!Q), wire('M340 190V156L150 108V86H198', !!N), nor(70, Q), nor(190, N), txt(34, 57, 'R', { class: 'm' }), txt(34, 213, 'S', { class: 'm' }), s('circle', { cx: 430, cy: 70, r: 22, class: `lampo${Q ? ' on' : ''}` }), txt(430, 34, 'Q', { class: 'm' }), s('circle', { cx: 430, cy: 190, r: 22, class: `lampo${N ? ' on' : ''}` }), txt(430, 238, 'not Q', { class: 'm' })));
    out.textContent = bad ? w.bad : S1 || R1 ? w.now : q ? w.s1 : w.s0;
  }
  el.append(st, h('div', { class: 'row c' }, btn(w.set, () => pulse(1, 0)), btn(w.rst, () => pulse(0, 1)), btn(w.both, () => pulse(1, 1))), out); draw();
};
export default mount;
