import { h, s, svg, txt, btn, row, say, still, type Mount } from '../dom';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms));
type N = { v: number; l: N | null; r: N | null; h: number };
const S = {
  en: { label: 'A tree of parcels', num: 'Number', ins: 'Insert', find: 'Find', reset: 'Reset', sorted: 'Insert 1 to 7 in order', pre: 'Pre-order', inn: 'In-order', post: 'Post-order', lvl: 'Level by level', order: 'Visited', cmp: (n: number) => `${n} comparison${n === 1 ? '' : 's'} on the way down.`, had: 'Already there.', no: 'Not in the tree.', yes: (n: number) => `Found after ${n} step${n === 1 ? '' : 's'}.`, rot: (k: string) => `Rotated (${k}) to keep it balanced.`, height: 'Height', full: 'The tree is full for this picture.', empty: 'The tree is empty.' },
  ar: { label: 'شجرة طرود', num: 'رقم', ins: 'ضيف', find: 'دوّر', reset: 'ابدأ من الأول', sorted: 'ضيف من 1 لـ 7 بالترتيب', pre: 'Pre-order', inn: 'In-order', post: 'Post-order', lvl: 'مستوى مستوى', order: 'اتزار', cmp: (n: number) => `${n} مقارنة في النزول.`, had: 'موجود قبل كده.', no: 'مش في الشجرة.', yes: (n: number) => `اتلاقى بعد ${n} خطوة.`, rot: (k: string) => `عملنا rotation (${k}) عشان تفضل متوازنة.`, height: 'الارتفاع', full: 'الشجرة مليانة للرسمة دي.', empty: 'الشجرة فاضية.' },
};
const ht = (n: N | null) => (n ? n.h : 0), fix = (n: N) => { n.h = 1 + Math.max(ht(n.l), ht(n.r)); return n; };
const rotR = (y: N) => { const x = y.l!; y.l = x.r; x.r = y; fix(y); return fix(x); }, rotL = (x: N) => { const y = x.r!; x.r = y.l; y.l = x; fix(x); return fix(y); };
// opts: { start?: number[], avl?: boolean, walks?: boolean }
const mount: Mount = (el, lang, o) => {
  const w = S[lang], avl = !!o?.avl; let root: N | null = null, hot = new Set<number>(), order: number[] = [], busy = false, note = '';
  const st = h('div'), out = say(), inp = h('input', { type: 'number', min: 0, max: 99, value: 50, 'aria-label': w.num, dir: 'ltr' }), seq = h('p', { class: 'ltr', dir: 'ltr' });
  function ins(n: N | null, v: number, c: { n: number; dup: boolean; rot: string }): N {
    if (!n) return { v, l: null, r: null, h: 1 };
    c.n++; if (v === n.v) { c.dup = true; return n; }
    if (v < n.v) n.l = ins(n.l, v, c); else n.r = ins(n.r, v, c);
    fix(n); if (!avl) return n;
    const b = ht(n.l) - ht(n.r);
    if (b > 1) { if (ht(n.l!.l) < ht(n.l!.r)) { n.l = rotL(n.l!); c.rot = 'left-right'; } else c.rot = 'right'; return rotR(n); }
    if (b < -1) { if (ht(n.r!.r) < ht(n.r!.l)) { n.r = rotR(n.r!); c.rot = 'right-left'; } else c.rot = 'left'; return rotL(n); }
    return n;
  }
  const add = (v: number) => { const c = { n: 0, dup: false, rot: '' }; root = ins(root, v, c); return c; };
  for (const v of o?.start ?? []) add(v);
  const pos = new Map<N, [number, number]>(); let k = 0;
  const lay = (n: N | null, d: number) => { if (!n) return; lay(n.l, d + 1); pos.set(n, [k++, d]); lay(n.r, d + 1); };
  function draw() {
    pos.clear(); k = 0; lay(root, 0); const depth = Math.max(1, ...[...pos.values()].map((p) => p[1] + 1)), W = 480, dx = Math.min(44, (W - 40) / Math.max(k, 1)), dy = Math.min(54, 200 / depth), X = (i: number) => 20 + dx * (i + 0.5) + (W - 40 - dx * k) / 2, Y = (d: number) => 30 + d * dy;
    const edges: SVGElement[] = [], dots: SVGElement[] = [];
    for (const [n, [i, d]] of pos) { for (const c of [n.l, n.r]) if (c) { const [j, e] = pos.get(c)!; edges.push(s('line', { x1: X(i), y1: Y(d), x2: X(j), y2: Y(e), class: `wire${hot.has(n.v) && hot.has(c.v) ? ' on' : ''}` })); } dots.push(s('g', {}, s('circle', { cx: X(i), cy: Y(d), r: 16, class: `box${hot.has(n.v) ? ' on' : ''}` }), txt(X(i), Y(d) + 5, n.v, { class: 'm', style: 'font-size:14px' }))); }
    st.replaceChildren(svg(480, Math.max(80, depth * dy + 40), w.label, ...edges, ...dots));
    seq.textContent = order.length ? `${w.order}: ${order.join(' → ')}` : `${w.height}: ${ht(root)}`;
  }
  const doIns = (v: number) => { const c = add(v); hot = new Set([v]); order = []; out.textContent = c.dup ? w.had : (c.rot ? w.rot(c.rot) + ' ' : '') + w.cmp(c.n); draw(); };
  const find = async () => { if (busy) return; busy = true; const v = +inp.value; let n = root, steps = 0; order = []; const path: number[] = []; while (n) { steps++; path.push(n.v); hot = new Set(path); draw(); await wait(350); if (v === n.v) break; n = v < n.v ? n.l : n.r; } out.textContent = n ? w.yes(steps) : w.no; busy = false; };
  const walk = (kind: string) => async () => { if (busy || !root) { if (!root) out.textContent = w.empty; return; } busy = true; order = []; hot = new Set(); const seen: number[] = [];
    const go = async (n: N | null) => { if (!n) return; if (kind === 'pre') seen.push(n.v), hot = new Set(seen), order = [...seen], draw(), await wait(380); await go(n.l); if (kind === 'in') seen.push(n.v), hot = new Set(seen), order = [...seen], draw(), await wait(380); await go(n.r); if (kind === 'post') seen.push(n.v), hot = new Set(seen), order = [...seen], draw(), await wait(380); };
    if (kind === 'lvl') { const q: N[] = [root]; while (q.length) { const n = q.shift()!; seen.push(n.v); hot = new Set(seen); order = [...seen]; draw(); await wait(380); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } } else await go(root);
    out.textContent = ''; busy = false; };
  const bar = [h('label', {}, w.num + ' ', inp), btn(w.ins, () => { if (!busy) doIns(+inp.value); }), btn(w.find, find), btn(w.sorted, () => { if (busy) return; root = null; for (let i = 1; i <= 7; i++) add(i); hot = new Set(); order = []; out.textContent = ''; draw(); }), btn(w.reset, () => { if (busy) return; root = null; for (const v of o?.start ?? []) add(v); hot = new Set(); order = []; out.textContent = ''; draw(); })];
  el.append(st, row(...bar), ...(o?.walks ? [row(btn(w.pre, walk('pre')), btn(w.inn, walk('in')), btn(w.post, walk('post')), btn(w.lvl, walk('lvl')))] : []), seq, out); draw();
};
export default mount;
