import { h, btn, say, type Mount } from '../dom';
const S = { en: { neu: 'Save a new page', ed: 'Edit a saved page', gc: 'Clean up a block', reset: 'Start over', blk: 'Block', er: 'erased', idle: 'Twelve pages in three blocks, all empty.', w: 'The page went into the next empty slot.', e: 'Flash cannot overwrite in place. The new version went to an empty slot, and the old one is marked stale (✕).', full: 'No empty slots left. Clean up a block first.', none: 'There is no saved page to edit yet.', g: (n: number) => `${n} live page${n === 1 ? ' was' : 's were'} copied out, then the whole block was erased at once.`, ng: 'No block has stale pages to reclaim yet.', stuck: 'There is nowhere to copy the live pages. Real drives keep spare blocks hidden so this never happens.' }, ar: { neu: 'احفظ صفحة جديدة', ed: 'عدّل صفحة محفوظة', gc: 'نضّف بلوك', reset: 'من الأول', blk: 'Block', er: 'مرات المسح', idle: '12 صفحة في 3 blocks، كلهم فاضيين.', w: 'الصفحة راحت في أول مكان فاضي.', e: 'الـ flash مبيعرفش يكتب فوق القديم. النسخة الجديدة راحت مكان فاضي، والقديمة اتعلّم عليها إنها بايتة (✕).', full: 'مفيش أماكن فاضية. نضّف block الأول.', none: 'مفيش صفحة محفوظة تعدّلها لسه.', g: (n: number) => `اتنقل ${n} صفحة لسه شغالة، وبعدها الـ block كله اتمسح مرة واحدة.`, ng: 'مفيش block فيه صفحات بايتة تتنضّف لسه.', stuck: 'مفيش مكان ننقل فيه الصفحات الشغالة. الأجهزة الحقيقية مخبّية blocks احتياطي عشان ده ميحصلش.' } };
const mount: Mount = (el, lang) => {
  const w = S[lang]; let p: (string | null)[] = [], er = [0, 0, 0], id = 0, ver: Record<string, number> = {}, turn = 0; const box = h('div', { class: 'cols', style: 'grid-template-columns:repeat(3,1fr);direction:ltr;gap:14px' }), out = say();
  const free = (skip = -1) => p.findIndex((x, i) => x === null && i >> 2 !== skip), put = (n: string, at: number) => { p[at] = `${n}${ver[n]}`; };
  const live = () => Object.keys(ver);
  const draw = () => box.replaceChildren(...[0, 1, 2].map((b) => h('div', {}, h('h4', {}, `${w.blk} ${b}`), h('div', { class: 'cells', style: 'grid-template-columns:1fr 1fr' }, ...p.slice(b * 4, b * 4 + 4).map((x) => h('div', { class: `cell${x === null ? '' : x === '✕' ? ' miss' : ' on'}`, style: 'line-height:2.6' }, x ?? '\u00a0'))), h('small', { class: 'muted' }, `${w.er}: ${er[b]}`))));
  const reset = () => { p = Array(12).fill(null); er = [0, 0, 0]; id = turn = 0; ver = {}; out.textContent = w.idle; draw(); };
  const save = () => { const f = free(); if (f < 0) { out.textContent = w.full; return; } const n = String.fromCharCode(65 + (id++ % 26)); ver[n] = 1; put(n, f); out.textContent = w.w; draw(); };
  const edit = () => { const k = live(); if (!k.length) { out.textContent = w.none; return; } const f = free(); if (f < 0) { out.textContent = w.full; return; } const n = k[turn++ % k.length]; p[p.indexOf(`${n}${ver[n]}`)] = '✕'; ver[n]++; put(n, f); out.textContent = w.e; draw(); };
  const gc = () => {
    const st = [0, 1, 2].map((b) => p.slice(b * 4, b * 4 + 4).filter((x) => x === '✕').length), b = st.indexOf(Math.max(...st)); if (!st[b]) { out.textContent = w.ng; return; }
    const mv = p.slice(b * 4, b * 4 + 4).filter((x) => x && x !== '✕') as string[]; if (p.filter((x, i) => x === null && i >> 2 !== b).length < mv.length) { out.textContent = w.stuck; return; }
    mv.forEach((x) => { p[free(b)] = x; }); for (let i = 0; i < 4; i++) p[b * 4 + i] = null; er[b]++; out.textContent = w.g(mv.length); draw();
  };
  el.append(box, h('div', { class: 'row' }, btn(w.neu, save), btn(w.ed, edit), btn(w.gc, gc), btn(w.reset, reset)), out); reset();
};
export default mount;
