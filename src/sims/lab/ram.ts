import { h, btn, say, bin, type Mount } from '../dom';
const S = { en: { ad: 'Address', da: 'Data', wr: 'Write', rd: 'Read', idle: 'Set an address and some data, then write.', w: (a: number, v: number) => `Row ${a} opened, and ${v} was stored in it. No other row was touched.`, r: (a: number, v: number) => `Row ${a} opened, and ${v} came out on the data wires.` }, ar: { ad: 'العنوان', da: 'البيانات', wr: 'اكتب', rd: 'اقرا', idle: 'اختار عنوان وبيانات، وبعدها اكتب.', w: (a: number, v: number) => `الصف ${a} اتفتح واتخزّن فيه ${v}. ولا صف تاني اتلمس.`, r: (a: number, v: number) => `الصف ${a} اتفتح، و ${v} طلعت على أسلاك البيانات.` } };
const mount: Mount = (el, lang) => {
  const w = S[lang], mem = [12, 0, 7, 3, 0, 9, 0, 15]; let a = 5, d = 10, last = -1; const grid = h('div', { class: 'cells', style: 'grid-template-columns:auto repeat(4,1fr) auto;max-width:430px;margin:auto' }), out = say(); out.textContent = w.idle;
  const set = (n: number, get: () => number, f: (i: number) => void, nm: string) => Array.from({ length: n }, (_, k) => n - 1 - k).map((i) => { const e = btn('', () => { f(i); last = -1; draw(); }, { class: 'bit', 'aria-label': `${nm} ${2 ** i}` }); return { e, up: () => { const v = (get() >> i) & 1; e.textContent = String(v); e.setAttribute('aria-pressed', String(!!v)); } }; });
  const A = set(3, () => a, (i) => (a ^= 1 << i), w.ad), D = set(4, () => d, (i) => (d ^= 1 << i), w.da);
  function draw() {
    [...A, ...D].forEach((x) => x.up());
    grid.replaceChildren(...mem.flatMap((v, i) => [h('div', { class: `cell${i === a ? ' on' : ''}`, style: 'padding:0 10px' }, bin(i, 3)), ...[...bin(v, 4)].map((c) => h('div', { class: `cell${i === last ? ' on' : ''}` }, c)), h('div', { class: 'muted', style: 'font:500 .85rem/2 var(--mono);padding:0 8px' }, v)]));
  }
  const group = (n: string, k: typeof A) => h('div', {}, h('h4', {}, n), h('div', { class: 'row bits', style: 'direction:ltr;margin:0' }, ...k.map((x) => x.e)));
  el.append(h('div', { class: 'row', style: 'gap:26px;margin:0 0 16px;align-items:end' }, group(w.ad, A), group(w.da, D), btn(w.wr, () => { mem[a] = d; last = a; draw(); out.textContent = w.w(a, d); }), btn(w.rd, () => { last = a; draw(); out.textContent = w.r(a, mem[a]); })), grid, out); draw();
};
export default mount;
