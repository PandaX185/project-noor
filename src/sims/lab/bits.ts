import { h, btn, row, say, player, hex, type Mount } from '../dom';
const S = {
  en: { bit: 'Bit worth', reset: 'Clear', add: 'Add 1', dec: 'Decimal', hx: 'Hex', off: 'Every switch is off, so the total is 0.', wrap: 'It ran out of bits and wrapped around.' },
  ar: { bit: 'خانة قيمتها', reset: 'صفّر', add: 'زوّد 1', dec: 'بالعشري', hx: 'بالـ Hex', off: 'كل المفاتيح مقفولة، يبقى المجموع 0.', wrap: 'الخانات خلصت، فالعدّاد لفّ ورجع من الأول.' },
};
const mount: Mount = (el, lang, o) => {
  const n: number = o.n ?? 8, signed = !!o.signed, w = S[lang];
  let v: number = o.start ?? 0;
  const weight = (i: number) => (signed && i === n - 1 ? -(2 ** i) : 2 ** i);
  const cols = Array.from({ length: n }, (_, k) => n - 1 - k).map((i) => {
    const b = btn('0', () => { v ^= 1 << i; draw(); }, { class: 'bit', 'aria-label': `${w.bit} ${weight(i)}` });
    return { i, b, box: h('div', { style: 'text-align:center' }, h('div', { class: 'muted ltr', style: 'font:500 .85rem/2 var(--mono)' }, weight(i)), b) };
  });
  const big = h('div', { class: 'big' }), sum = say(), hx = h('span', { class: 'muted' });
  const inc = () => { const old = v; v = (v + 1) % 2 ** n; draw(); const seam = signed ? 2 ** (n - 1) - 1 : 2 ** n - 1; if (old === seam) sum.textContent = w.wrap; return true; };
  const p = player(lang, inc, 700);
  function draw() {
    cols.forEach(({ i, b }) => { const on = (v >> i) & 1; b.textContent = String(on); b.setAttribute('aria-pressed', String(!!on)); });
    const on = cols.filter(({ i }) => (v >> i) & 1).map(({ i }) => weight(i));
    const total = on.reduce((a, b) => a + b, 0);
    big.textContent = `${w.dec === 'Decimal' ? '' : ''}${total}`;
    hx.textContent = `${w.hx}: ${hex(v, Math.ceil(n / 4))}`;
    sum.replaceChildren(on.length ? h('span', { class: 'ltr' }, `${on.join(' + ').replace(/\+ -/g, '- ')} = ${total}`) : w.off);
  }
  el.append(h('div', { class: 'row c bits', style: 'direction:ltr;margin-top:0' }, ...cols.map((c) => c.box)), h('div', { class: 'row c' }, big, hx), sum, row(btn(w.add, () => { inc(); }), p.button, btn(w.reset, () => { p.stop(); v = 0; draw(); })));
  draw();
};
export default mount;
