import { h, btn, choice, say, player, type Mount } from '../dom';
const S = {
  en: { r: 'Row by row', c: 'Column by column', step: 'Next access', reset: 'Start over', arr: 'Array in memory (8 × 8)', ca: 'Cache (4 lines of 4 numbers)', idle: 'The program will read all 64 numbers. Choose an order and press Play.', hit: (a: number) => `Number ${a}: hit. It was already in the cache.`, miss: (a: number, b: number) => `Number ${a}: miss. Fetch the whole line, ${b} to ${b + 3}.`, tot: (x: number, m: number) => `${x} hits, ${m} misses, about ${x * 4 + m * 200} cycles`, empty: 'empty' },
  ar: { r: 'صف صف', c: 'عمود عمود', step: 'القراية اللي بعدها', reset: 'من الأول', arr: 'الـ Array في الذاكرة (8 × 8)', ca: 'الـ Cache (4 سطور، كل سطر 4 أرقام)', idle: 'البرنامج هيقرا الـ 64 رقم كلهم. اختار الترتيب ودوس شغّل.', hit: (a: number) => `الرقم ${a}: hit. كان موجود أصلًا في الـ cache.`, miss: (a: number, b: number) => `الرقم ${a}: miss. هات السطر كله، من ${b} لحد ${b + 3}.`, tot: (x: number, m: number) => `${x} hit و ${m} miss، يعني حوالي ${x * 4 + m * 200} cycle`, empty: 'فاضي' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang]; let col = false, i = 0, H = 0, M = 0, lines = [-1, -1, -1, -1], state: string[] = []; let now = -1;
  const arr = h('div', { class: 'cells', style: 'grid-template-columns:repeat(8,1fr)' }), ca = h('div', { class: 'cells' }), out = say(), tot = h('p', { style: 'margin:0;font-weight:600' });
  const reset = () => { p.stop(); i = H = M = 0; now = -1; lines = [-1, -1, -1, -1]; state = Array(64).fill(''); out.textContent = w.idle; draw(); };
  const step = () => {
    if (i >= 64) return false; now = col ? (i % 8) * 8 + Math.floor(i / 8) : i; i++;
    const b = now >> 2, k = b % 4, hit = lines[k] === b; hit ? H++ : M++; lines[k] = b; state[now] = hit ? ' hit' : ' miss';
    out.textContent = hit ? w.hit(now) : w.miss(now, b * 4); draw(); return i < 64;
  };
  const p = player(lang, step, 170), nx = btn(w.step, () => { p.stop(); step(); });
  function draw() {
    arr.replaceChildren(...state.map((c, a) => h('div', { class: `cell${c}`, style: a === now ? 'outline:3px solid var(--text)' : '' }, a)));
    ca.replaceChildren(...lines.map((b) => h('div', { class: 'cells', style: 'grid-template-columns:repeat(4,1fr)' }, ...[0, 1, 2, 3].map((n) => h('div', { class: `cell${b >= 0 ? ' on' : ' muted'}`, style: now >= 0 && b * 4 + n === now ? 'outline:3px solid var(--text)' : '' }, b < 0 ? '·' : b * 4 + n)))));
    tot.textContent = w.tot(H, M); nx.disabled = i >= 64;
  }
  el.append(choice<boolean>([[false, w.r], [true, w.c]], false, (v) => { col = v; reset(); }), h('div', { class: 'cols' }, h('div', {}, h('h4', {}, w.arr), arr), h('div', {}, h('h4', {}, w.ca), ca)), out, tot, h('div', { class: 'row' }, nx, p.button, btn(w.reset, reset))); reset();
};
export default mount;
