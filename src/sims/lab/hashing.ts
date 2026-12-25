import { h, s, svg, txt, btn, row, say, type Mount } from '../dom';
const S = {
  en: { label: 'A wall of pigeonholes', add: 'Store', find: 'Look up', word: 'Name of a parcel', size: 'Holes', how: (w: string, sum: number, sz: number, i: number) => `Add the letters of "${w}": ${sum}. Divide by ${sz}, keep the remainder: hole ${i}.`, hit: (w: string, i: number, k: number) => `Went straight to hole ${i} and checked ${k} parcel${k === 1 ? '' : 's'}: "${w}" is there.`, miss: (w: string, i: number, k: number) => `Hole ${i} has ${k} parcel${k === 1 ? '' : 's'}, and none is "${w}".`, crash: 'Another parcel is already in that hole. They share it (a collision).', dup: 'Already stored.', empty: 'Type a name first.', load: 'Parcels per hole' },
  ar: { label: 'حيطة فيها خانات', add: 'خزّن', find: 'دوّر', word: 'اسم الطرد', size: 'عدد الخانات', how: (w: string, sum: number, sz: number, i: number) => `اجمع حروف "${w}": ${sum}. اقسم على ${sz} وخد الباقي: خانة ${i}.`, hit: (w: string, i: number, k: number) => `رحنا على خانة ${i} على طول وبصينا على ${k} طرد: "${w}" موجود.`, miss: (w: string, i: number, k: number) => `خانة ${i} فيها ${k} طرد وولا واحد اسمه "${w}".`, crash: 'فيه طرد تاني في نفس الخانة. هيتشاركوها (collision).', dup: 'متخزّن قبل كده.', empty: 'اكتب اسم الأول.', load: 'طرود لكل خانة' },
};
const hash = (t: string, m: number) => [...t].reduce((a, c) => a + c.charCodeAt(0), 0) % m;
const mount: Mount = (el, lang, o) => {
  const w = S[lang]; let size = o?.size ?? 7; let tbl: string[][] = Array.from({ length: size }, () => []); for (const x of o?.start ?? ['rope', 'lamp', 'fan']) tbl[hash(x, size)].push(x);
  const st = h('div'), out = say(), inp = h('input', { type: 'text', 'aria-label': w.word, placeholder: w.word, maxlength: 10, dir: 'ltr', value: 'soap' }), ld = h('b', { class: 'ltr' }), hot = { i: -1, k: -1 };
  const sz = h('input', { type: 'range', min: 3, max: 11, value: size, oninput: () => { const all = tbl.flat(); size = +sz.value; tbl = Array.from({ length: size }, () => []); for (const x of all) tbl[hash(x, size)].push(x); hot.i = -1; draw(); out.textContent = ''; } });
  function draw() {
    const rh = Math.min(30, 230 / size);
    st.replaceChildren(svg(480, size * rh + 20, w.label, ...tbl.flatMap((cell, i) => [s('rect', { x: 20, y: 10 + i * rh, width: 50, height: rh - 3, rx: 4, class: `box${i === hot.i ? ' on' : ''}` }), txt(45, 10 + i * rh + rh * 0.66, i, { class: 'm dim', style: 'font-size:14px' }), ...cell.map((t, k) => s('g', {}, s('rect', { x: 80 + k * 84, y: 10 + i * rh, width: 78, height: rh - 3, rx: 6, class: `box${i === hot.i && k === hot.k ? ' on' : ''}` }), txt(119 + k * 84, 10 + i * rh + rh * 0.66, t, { class: 'm', style: 'font-size:14px' })))])));
    ld.textContent = (tbl.flat().length / size).toFixed(2);
  }
  const key = () => inp.value.trim().toLowerCase();
  const exp = (t: string) => w.how(t, [...t].reduce((a, c) => a + c.charCodeAt(0), 0), size, hash(t, size));
  const put = () => { const t = key(); if (!t) { out.textContent = w.empty; return; } const i = hash(t, size); if (tbl[i].includes(t)) { out.textContent = w.dup; hot.i = i; hot.k = tbl[i].indexOf(t); draw(); return; } const clash = tbl[i].length > 0; tbl[i].push(t); hot.i = i; hot.k = tbl[i].length - 1; draw(); out.textContent = exp(t) + (clash ? ' ' + w.crash : ''); };
  const get = () => { const t = key(); if (!t) { out.textContent = w.empty; return; } const i = hash(t, size), k = tbl[i].indexOf(t); hot.i = i; hot.k = k; draw(); out.textContent = exp(t) + ' ' + (k >= 0 ? w.hit(t, i, k + 1) : w.miss(t, i, tbl[i].length)); };
  el.append(st, row(inp, btn(w.add, put), btn(w.find, get)), h('div', { class: 'row' }, h('label', {}, w.size, sz), h('span', {}, w.load + ': ', ld)), out); draw();
};
export default mount;
