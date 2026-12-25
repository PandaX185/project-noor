import { h, btn, row, bin, type Mount } from '../dom';
const S = { en: { clear: 'Clear', inv: 'Invert', hint: 'Each row of eight pixels is one byte.', px: 'Pixel' }, ar: { clear: 'امسح', inv: 'اعكس', hint: 'كل صف فيه 8 pixels، يعني byte واحد.', px: 'Pixel' } };
const mount: Mount = (el, lang) => {
  const w = S[lang]; let g = [0x18, 0x3c, 0x7e, 0xdb, 0xff, 0x24, 0x5a, 0xa5];
  const px = g.map((_, y) => Array.from({ length: 8 }, (_, x) => btn('', () => { g[y] ^= 128 >> x; draw(); }, { 'aria-label': `${w.px} ${y + 1}, ${x + 1}`, style: 'min-height:0;padding:0;aspect-ratio:1;border-radius:2px;width:100%' })));
  const out = g.map(() => h('code', { style: 'font-size:1rem;align-self:center;padding-left:10px' }));
  const draw = () => g.forEach((v, y) => { px[y].forEach((b, x) => b.setAttribute('aria-pressed', String(!!(v & (128 >> x))))); out[y].textContent = `${bin(v)}  ${v}`; });
  el.append(h('div', { style: 'direction:ltr;display:grid;grid-template-columns:repeat(8,minmax(0,34px)) auto;gap:3px;justify-content:center;white-space:pre' }, ...px.flatMap((r, y) => [...r, out[y]])), row(btn(w.inv, () => { g = g.map((v) => v ^ 255); draw(); }), btn(w.clear, () => { g = g.map(() => 0); draw(); }), h('span', { class: 'muted' }, w.hint)));
  draw();
};
export default mount;
