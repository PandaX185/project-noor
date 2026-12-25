import { h, s, svg, txt, btn, say, wire, player, type Mount } from '../dom';
const S = {
  en: { step: 'Next column', reset: 'Start over', a: 'A', b: 'B', idle: 'Click any A or B bit to change it, then step through the columns from the right.', col: (x: number, y: number, c: number, q: number, k: number) => `${x} + ${y} + carry ${c} = ${x + y + c}. Write ${q}, carry ${k}.`, end: (x: number, y: number, z: number) => `Finished: ${x} + ${y} = ${z}.`, label: 'Four-bit adder', cy: 'carry', sum: 'sum' },
  ar: { step: 'العمود اللي بعده', reset: 'من الأول', a: 'A', b: 'B', idle: 'دوس على أي خانة في A أو B تغيّرها، وبعدها امشي في الأعمدة من اليمين.', col: (x: number, y: number, c: number, q: number, k: number) => `${x} + ${y} + الباقي ${c} = ${x + y + c}. اكتب ${q} ومعاك ${k}.`, end: (x: number, y: number, z: number) => `خلصنا: ${x} + ${y} = ${z}.`, label: 'جامع 4 خانات', cy: 'carry', sum: 'sum' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang]; let a = 6, b = 7, n = 0; const st = h('div'), out = say();
  const bits = (get: () => number, flip: (i: number) => void, name: string) => [3, 2, 1, 0].map((i) => ({ i, e: btn('', () => { flip(i); restart(); }, { class: 'bit', 'aria-label': `${name}${i}` }), get }));
  const As = bits(() => a, (i) => (a ^= 1 << i), 'A'), Bs = bits(() => b, (i) => (b ^= 1 << i), 'B');
  const restart = () => { p.stop(); n = 0; draw(); };
  const step = () => { if (n >= 4) return false; n++; draw(); return n < 4; };
  const p = player(lang, step, 1100);
  function draw() {
    [...As, ...Bs].forEach(({ i, e, get }) => { const v = (get() >> i) & 1; e.textContent = String(v); e.setAttribute('aria-pressed', String(!!v)); });
    const c = [0], q: number[] = []; for (let i = 0; i < 4; i++) { const t = ((a >> i) & 1) + ((b >> i) & 1) + c[i]; q.push(t & 1); c.push(t >> 1); }
    const X = (i: number) => 385 - i * 95;
    st.replaceChildren(svg(480, 190, w.label, ...[0, 1, 2, 3].flatMap((i) => { const on = i < n, now = i === n - 1; return [
      wire(`M${X(i) - 28} 60H${X(i) - 67}`, on && !!c[i + 1], now), s('rect', { x: X(i) - 28, y: 30, width: 56, height: 60, rx: 5, class: `box${now ? ' on' : ''}` }), txt(X(i), 65, '+', { class: 'm', style: 'font-size:24px' }), wire(`M${X(i)} 90V126`, on && !!q[i], now),
      txt(X(i), 154, on ? q[i] : '·', { class: 'm', style: 'font-size:26px;font-weight:600' }), on ? txt(X(i) - 47, 50, c[i + 1], { class: 'm' }) : null]; }),
      txt(26, 65, n >= 4 ? c[4] : '', { class: 'm', style: 'font-size:26px;font-weight:600' }), txt(24, 100, n >= 4 ? w.cy : '', { class: 'dim', style: 'font-size:13px' }), txt(452, 154, w.sum, { class: 'dim', style: 'font-size:13px' })));
    const i = n - 1;
    out.textContent = n === 0 ? w.idle : n === 4 ? `${w.col((a >> i) & 1, (b >> i) & 1, c[i], q[i], c[i + 1])} ${w.end(a, b, a + b)}` : w.col((a >> i) & 1, (b >> i) & 1, c[i], q[i], c[i + 1]);
    nx.disabled = n >= 4;
  }
  const nx = btn(w.step, () => { p.stop(); step(); });
  const line = (nm: string, k: typeof As) => h('div', { class: 'row c bits', style: 'direction:ltr;margin-top:8px' }, h('b', { style: 'width:24px' }, nm), ...k.map((x) => x.e));
  el.append(line('A', As), line('B', Bs), st, out, h('div', { class: 'row' }, nx, p.button, btn(w.reset, restart))); draw();
};
export default mount;
