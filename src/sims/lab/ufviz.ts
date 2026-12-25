import { h, s, svg, txt, btn, row, say, type Mount } from '../dom';
type T = [string, string];
const S = {
  en: { label: 'A union-find forest', root: 'root', next: 'Next union', reset: 'Reset', start: 'Press a box to find its group, or press Next union to join the next pair.', done: 'No pairs left. Press Reset to start again.', tip: 'box = item', parent: 'parent' },
  ar: { label: 'غابة union-find', root: 'جذر', next: 'الاتحاد اللي بعده', reset: 'ابدأ من الأول', start: 'دوس على أي صندوق عشان تعرف مجموعته، أو دوس الاتحاد اللي بعده عشان تضم الزوج الجاي.', done: 'مفيش أزواج فاضلة. دوس ابدأ من الأول.', tip: 'الصندوق = عنصر', parent: 'الأب' },
};
const MSG = {
  same: (a: number, b: number, r: number): T => [`${a} and ${b} already share the same root, ${r}. Joining them would make a loop, so skip this pair.`, `${a} و${b} ليهم نفس الجذر خلاص، ${r}. لو ضميتهم هتعمل دايرة، فسيب الزوج ده.`],
  unite: (a: number, b: number, ra: number, rb: number, sa: number, sb: number, big: number, small: number): T => [`Union(${a}, ${b}): the roots are ${ra} (tree size ${sa}) and ${rb} (tree size ${sb}). The smaller tree hangs under the bigger root: parent[${small}] = ${big}.`, `Union(${a}, ${b}): الجذور هما ${ra} (حجم الشجرة ${sa}) و${rb} (حجم الشجرة ${sb}). الشجرة الأصغر بتتعلّق تحت الجذر الأكبر: parent[${small}] = ${big}.`],
  find: (i: number, chain: string, r: number): T => [`find(${i}): follow the parents ${chain}. The root is ${r}, so ${i} belongs to group ${r}.`, `find(${i}): امشي ورا الآباء ${chain}. الجذر هو ${r}، يعني ${i} تابع لمجموعة ${r}.`],
  flat: (r: number): T => [`Shortcut: every box on that path now points straight to ${r}.`, `اختصار: كل صندوق على المسار ده بقى يشاور على ${r} على طول.`],
};
// opts: { n?: number, ops?: [number, number][] }  A forest of items: each one points to a parent, and a root points to nothing.
const mount: Mount = (el, lang, o) => {
  const w = S[lang], li = lang === 'ar' ? 1 : 0, n = Math.max(2, Math.min(10, Number(o?.n ?? 8))), ops: [number, number][] = (o?.ops ?? []).map((p: number[]) => [Number(p[0]), Number(p[1])]);
  let parent: number[] = [], size: number[] = [], idx = 0, path: number[] = [], hot: [number, number] | null = null;
  const init = () => { parent = Array.from({ length: n }, (_, i) => i); size = Array(n).fill(1); idx = 0; path = []; hot = null; };
  const root = (x: number) => { const c: number[] = [x]; while (parent[c[c.length - 1]] !== c[c.length - 1]) c.push(parent[c[c.length - 1]]); return c; };
  const st = h('div'), out = say(), tip = h('p', { class: 'muted', style: 'font-size:.88rem;margin:0 0 6px;direction:ltr;text-align:start' }, `${w.tip}  ·  ${w.parent}:  x → parent(x)`);
  const nextBtn = btn(w.next, () => unite());
  const X = (i: number) => 240 + (i - (n - 1) / 2) * Math.min(54, 440 / n), Y = 150, BW = Math.min(44, 440 / n - 8), BH = 36;
  const arrow = (x: number, y: number, ux: number, uy: number, on: boolean) => s('polygon', { points: `${x},${y} ${x - ux * 11 - uy * 5},${y - uy * 11 + ux * 5} ${x - ux * 11 + uy * 5},${y - uy * 11 - ux * 5}`, style: `fill:${on ? 'var(--accent)' : 'var(--line)'}` });
  function draw() {
    const kids: SVGElement[] = [], on = new Set(path), hotSet = new Set(hot ?? []);
    for (let i = 0; i < n; i++) {
      const p = parent[i]; if (p === i) continue;
      const x1 = X(i), x2 = X(p), y = Y - BH / 2 - 4, onE = on.has(i) && on.has(p);
      const cx = (x1 + x2) / 2, cy = y - 76; const px = x2 + (cx - x2) * 0.25, py = y + (cy - y) * 0.25;
      const dx = px - cx, dy = py - cy, L = Math.hypot(dx, dy) || 1;
      kids.push(s('path', { d: `M ${x1} ${y} Q ${cx} ${cy} ${px - (dx / L) * 9} ${py - (dy / L) * 9}`, class: `wire${onE ? ' on' : ''}`, style: 'fill:none' }), arrow(px, py, dx / L, dy / L, onE));
    }
    for (let i = 0; i < n; i++) {
      const x = X(i), isRoot = parent[i] === i, c = on.has(i) ? 'box on' : hotSet.has(i) ? 'box on' : 'box';
      kids.push(s('g', { class: 'tap', role: 'button', tabindex: '0', 'aria-label': String(i) }, s('rect', { x: x - BW / 2, y: Y - BH / 2, width: BW, height: BH, rx: 8, class: c }), txt(x, Y + 6, i, { class: 'm', style: 'font-size:16px' })));
      kids.push(txt(x, Y + BH / 2 + 20, isRoot ? w.root : `→ ${parent[i]}`, { class: 'm', style: `font-size:12px;fill:${isRoot ? 'var(--good)' : 'var(--muted)'}` }));
    }
    kids.push(txt(240, Y + 92, `find(i)  ·  union(a, b)  ·  parent[x]`, { class: 'm dim', style: 'font-size:12px' }));
    st.replaceChildren(svg(480, Y + 110, w.label, ...kids));
    nextBtn.disabled = idx >= ops.length;
  }
  const sayIt = (m: T) => { out.textContent = m[li]; };
  function unite() {
    if (idx >= ops.length) return;
    const [a, b] = ops[idx]; idx++;
    const pa = root(a), pb = root(b), ra = pa[pa.length - 1], rb = pb[pb.length - 1];
    path = [...new Set([...pa, ...pb])]; hot = [a, b];
    if (ra === rb) sayIt(MSG.same(a, b, ra));
    else {
      let big = ra, small = rb; if (size[big] < size[small]) { big = rb; small = ra; }
      const sa = size[ra], sb = size[rb];
      parent[small] = big; size[big] += size[small];
      sayIt(MSG.unite(a, b, ra, rb, sa, sb, big, small));
    }
    draw();
  }
  function pick(i: number) {
    const c = root(i), r = c[c.length - 1]; path = c; hot = null;
    for (const x of c) parent[x] = r;
    out.textContent = MSG.find(i, c.join(' → '), r)[li] + (c.length > 2 ? ' ' + MSG.flat(r)[li] : '');
    draw();
  }
  st.addEventListener('click', (e) => { const g = (e.target as Element).closest('g.tap'); const a = g?.getAttribute('aria-label'); if (a !== null && a !== undefined) pick(Number(a)); });
  st.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k !== 'Enter' && k !== ' ') return; const g = (e.target as Element).closest('g.tap'); const a = g?.getAttribute('aria-label'); if (a !== null && a !== undefined) { e.preventDefault(); pick(Number(a)); } });
  init();
  el.append(tip, st, row(nextBtn, btn(w.reset, () => { init(); sayIt([w.start, w.start]); draw(); })), out);
  sayIt([w.start, w.start]); draw();
};
export default mount;
