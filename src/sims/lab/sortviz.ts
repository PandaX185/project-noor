import { h, s, svg, txt, btn, row, say, still, type Mount } from '../dom';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms));
type T = [string, string];
type Step = { a: number[]; hot: number[]; say: T; c: number; w: number; buckets?: number[]; hotB?: number };
const S = {
  en: { label: 'Sorting bars', shuffle: 'Shuffle', reset: 'Back to the start', cmp: 'Comparisons', wr: 'Writes', pick: 'Pick a sort and watch the bars move. The counters show how much work it did.' },
  ar: { label: 'أعمدة الترتيب', shuffle: 'اخلط الأرقام', reset: 'رجّع البداية', cmp: 'مقارنات', wr: 'كتابات', pick: 'اختار نوع ترتيب وشوف الأعمدة بتتحرك. العدّادات بتوريك الشغل اللي اتعمل.' },
};
const NAMES: Record<string, T> = { bubble: ['Bubble sort', 'Bubble sort'], insertion: ['Insertion sort', 'Insertion sort'], selection: ['Selection sort', 'Selection sort'], merge: ['Merge sort', 'Merge sort'], quick: ['Quicksort', 'Quicksort'], counting: ['Counting sort', 'Counting sort'] };
const MSG = {
  done: (name: string): T => [`Sorted. ${name} is finished.`, `اترتّبت. ${name} خلص.`],
  bub: (x: number, y: number, sw: boolean): T => sw ? [`Compare ${x} and ${y}: out of order, swap them.`, `قارن ${x} و${y}: ترتيبهم غلط، بدّلهم.`] : [`Compare ${x} and ${y}: in order, leave them.`, `قارن ${x} و${y}: ترتيبهم صح، سيبهم.`],
  insSwap: (x: number, y: number): T => [`${x} is smaller than its left neighbour ${y}: swap them.`, `${x} أصغر من جاره اللي على الشمال ${y}: بدّلهم.`],
  insStop: (x: number, y: number): T => [`${x} is not smaller than its left neighbour ${y}: it stays here.`, `${x} مش أصغر من جاره اللي على الشمال ${y}: يفضل مكانه.`],
  selCmp: (y: number, cur: number, better: boolean): T => better ? [`Check ${y}: smaller than ${cur}, so it becomes the new smallest.`, `بُص على ${y}: أصغر من ${cur}، فبقى الأصغر الجديد.`] : [`Check ${y}: not smaller than ${cur}, so keep ${cur}.`, `بُص على ${y}: مش أصغر من ${cur}، فسيب ${cur}.`],
  selSwap: (v: number, i: number): T => [`Swap ${v} into position ${i + 1}.`, `بدّل ${v} للمكان ${i + 1}.`],
  selKeep: (v: number, i: number): T => [`${v} was already the smallest, so it stays at position ${i + 1}.`, `${v} كان أصغر واحد خلاص، ففضل في المكان ${i + 1}.`],
  mStart: (left: string, right: string): T => [`Merge [${left}] and [${right}]: two sorted runs become one.`, `ادمج [${left}] و[${right}]: جزئين مترتبين بيبقوا واحد.`],
  mTake: (v: number, k: number, side: number): T => [`Put ${v} at position ${k + 1}: the smaller front value, from the ${side ? 'right' : 'left'} half.`, `حط ${v} في المكان ${k + 1}: أصغر قيمة في المقدمة، جاية من النص ${side ? 'اليمين' : 'الشمال'}.`],
  qStart: (lo: number, hi: number, p: number): T => [`Sort positions ${lo + 1} to ${hi + 1}. The pivot is the last value, ${p}.`, `رتّب من المكان ${lo + 1} للمكان ${hi + 1}. الـ pivot هو آخر قيمة، ${p}.`],
  qCmp: (v: number, p: number, small: boolean): T => small ? [`${v} is smaller than the pivot ${p}: send it to the left side.`, `${v} أصغر من الـ pivot ${p}: ابعته للناحية الشمال.`] : [`${v} is bigger than the pivot ${p}: leave it.`, `${v} أكبر من الـ pivot ${p}: سيبه.`],
  qPlace: (p: number, i: number): T => [`Put the pivot ${p} at position ${i + 1}: everything left of it is smaller, everything right is bigger.`, `حط الـ pivot ${p} في المكان ${i + 1}: كل اللي شماله أصغر، وكل اللي يمينه أكبر.`],
  cntStart: (): T => [`Count how many times each value appears, then write them out in bucket order.`, `عُدّ كل قيمة ظهرت كام مرة، وبعدين اكتبهم بترتيب الجردل.`],
  cntHit: (v: number, c: number): T => [`Count ${v}: bucket ${v} now holds ${c}.`, `عُدّ ${v}: الجردل ${v} بقى فيه ${c}.`],
  cntWrite: (v: number, c: number): T => [`Write ${v} from bucket ${v} (it had ${c}).`, `اكتب ${v} من الجردل ${v} (كان فيه ${c}).`],
  cntEmpty: (v: number): T => [`Bucket ${v} is empty: skip it.`, `الجردل ${v} فاضي: عدّيه.`],
};
const rng = (hi: number) => 1 + Math.floor(Math.random() * hi);
const bubble = (src: number[]): Step[] => { const a = [...src], res: Step[] = [], st = { c: 0, w: 0 }, n = a.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1 - i; j++) { st.c++; const x = a[j], y = a[j + 1]; let sw = false; if (x > y) { a[j] = y; a[j + 1] = x; st.w += 2; sw = true; } res.push({ a: [...a], hot: [j, j + 1], say: MSG.bub(x, y, sw), ...st }); } res.push({ a: [...a], hot: [], say: MSG.done('Bubble sort'), ...st }); return res; };
const insertion = (src: number[]): Step[] => { const a = [...src], res: Step[] = [], st = { c: 0, w: 0 }, n = a.length; for (let i = 1; i < n; i++) { let j = i; while (j > 0) { st.c++; const y = a[j - 1], x = a[j]; if (y > x) { a[j - 1] = x; a[j] = y; st.w += 2; res.push({ a: [...a], hot: [j - 1, j], say: MSG.insSwap(x, y), ...st }); j--; } else { res.push({ a: [...a], hot: [j - 1, j], say: MSG.insStop(x, y), ...st }); break; } } } res.push({ a: [...a], hot: [], say: MSG.done('Insertion sort'), ...st }); return res; };
const selection = (src: number[]): Step[] => { const a = [...src], res: Step[] = [], st = { c: 0, w: 0 }, n = a.length; for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) { st.c++; const y = a[j], cur = a[m], better = y < cur; if (better) m = j; res.push({ a: [...a], hot: [j, m], say: MSG.selCmp(y, cur, better), ...st }); } if (m !== i) { const x = a[i]; a[i] = a[m]; a[m] = x; st.w += 2; res.push({ a: [...a], hot: [i, m], say: MSG.selSwap(x, i), ...st }); } else res.push({ a: [...a], hot: [i], say: MSG.selKeep(a[i], i), ...st }); } res.push({ a: [...a], hot: [], say: MSG.done('Selection sort'), ...st }); return res; };
const merge = (src: number[]): Step[] => {
  const a = [...src], res: Step[] = [], st = { c: 0, w: 0 };
  const go = (lo: number, hi: number) => {
    if (lo >= hi) return; const mid = (lo + hi) >> 1; go(lo, mid); go(mid + 1, hi);
    const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1);
    res.push({ a: [...a], hot: Array.from({ length: hi - lo + 1 }, (_, k) => lo + k), say: MSG.mStart(left.join(', '), right.join(', ')), ...st });
    let i = 0, j = 0, k = lo;
    while (i < left.length || j < right.length) { let v: number, side: number; if (j >= right.length || (i < left.length && left[i] <= right[j])) { v = left[i++]; side = 0; } else { v = right[j++]; side = 1; } a[k] = v; st.w++; res.push({ a: [...a], hot: [k], say: MSG.mTake(v, k, side), ...st }); k++; }
  };
  go(0, a.length - 1); res.push({ a: [...a], hot: [], say: MSG.done('Merge sort'), ...st }); return res;
};
const quick = (src: number[]): Step[] => {
  const a = [...src], res: Step[] = [], st = { c: 0, w: 0 };
  const go = (lo: number, hi: number) => {
    if (lo >= hi) return; const p = a[hi]; res.push({ a: [...a], hot: [hi], say: MSG.qStart(lo, hi, p), ...st });
    let i = lo;
    for (let j = lo; j < hi; j++) { st.c++; const v = a[j], small = v < p; if (small) { if (i !== j) { const x = a[i]; a[i] = a[j]; a[j] = x; st.w += 2; } i++; } res.push({ a: [...a], hot: [j, hi], say: MSG.qCmp(v, p, small), ...st }); }
    if (i !== hi) { a[hi] = a[i]; a[i] = p; st.w += 2; }
    res.push({ a: [...a], hot: [i], say: MSG.qPlace(p, i), ...st });
    go(lo, i - 1); go(i + 1, hi);
  };
  go(0, a.length - 1); res.push({ a: [...a], hot: [], say: MSG.done('Quicksort'), ...st }); return res;
};
const counting = (src: number[]): Step[] => {
  const a = [...src], res: Step[] = [], st = { c: 0, w: 0 }, n = a.length, mx = Math.max(9, ...a), bk = Array(mx + 1).fill(0);
  res.push({ a: [...a], hot: [], buckets: [], say: MSG.cntStart(), ...st });
  for (let i = 0; i < n; i++) { bk[a[i]]++; res.push({ a: [...a], hot: [i], buckets: bk.map((x, k) => (k === a[i] ? x : x)), hotB: a[i], say: MSG.cntHit(a[i], bk[a[i]]), ...st }); }
  let k = 0;
  for (let v = 0; v <= mx; v++) {
    if (!bk[v]) continue;
    for (let t = 0; t < bk[v]; t++) { a[k] = v; k++; st.w++; res.push({ a: [...a], hot: [k - 1], buckets: [...bk], hotB: v, say: MSG.cntWrite(v, bk[v]), ...st }); }
  }
  res.push({ a: [...a], hot: [], buckets: [...bk], say: MSG.done('Counting sort'), ...st }); return res;
};
const ALGOS: Record<string, (a: number[]) => Step[]> = { bubble, insertion, selection, merge, quick, counting };
// opts: { algos?: string[], start?: number[] }  Bars being sorted; the counters show the work done.
const mount: Mount = (el, lang, o) => {
  const w = S[lang], li = lang === 'ar' ? 1 : 0, algos: string[] = o?.algos?.length ? o.algos.map(String) : ['bubble', 'insertion', 'selection', 'merge', 'quick', 'counting'];
  const start: number[] = (o?.start ?? [5, 2, 8, 1, 9, 3, 7, 4]).map(Number);
  let cur = [...start], hot: number[] = [], buckets: number[] | undefined, hotB: number | undefined, c = 0, wr = 0, busy = false, gen = 0;
  const st = h('div'), out = say(), stat = h('p', { class: 'ltr', dir: 'ltr', style: 'font-family:var(--mono);font-size:.9rem;margin:10px 0 0' });
  const paint = () => {
    const n = cur.length, W = 480, base = 178, top = 18, slot = Math.min(52, 440 / n), bw = Math.min(42, slot - 8), mx = Math.max(9, ...cur);
    const kids: SVGElement[] = [];
    cur.forEach((v, i) => { const x = 240 + (i - (n - 1) / 2) * slot, hh = Math.max(6, ((base - top - 14) * v) / mx); kids.push(s('rect', { x: x - bw / 2, y: base - hh, width: bw, height: hh, rx: 5, class: `box${hot.includes(i) ? ' on' : ''}` }), txt(x, base - hh + 15, v, { class: 'm', style: 'font-size:13px' }), txt(x, base + 16, i, { class: 'm dim', style: 'font-size:11px' })); });
    kids.push(s('line', { x1: 16, y1: base, x2: 464, y2: base, class: 'wire' }));
    if (buckets) { const m = buckets.length, sx = Math.min(46, 452 / m), x0 = 240 - ((m - 1) / 2) * sx; buckets.forEach((v, k) => { const on = k === hotB; kids.push(s('rect', { x: x0 + k * sx - sx * 0.38, y: 206, width: sx * 0.76, height: 34, rx: 5, class: `box${on ? ' on' : ''}` }), txt(x0 + k * sx, 228, v, { class: 'm', style: 'font-size:13px' }), txt(x0 + k * sx, 254, k, { class: 'm dim', style: 'font-size:11px' })); }); }
    st.replaceChildren(svg(W, buckets ? 262 : 204, w.label, ...kids));
    stat.textContent = `${w.cmp}: ${c}  ·  ${w.wr}: ${wr}`;
  };
  const run = async (algo: string) => {
    if (busy || !ALGOS[algo]) return; busy = true; const g = ++gen;
    const list = ALGOS[algo](cur); hot = []; buckets = undefined; hotB = undefined;
    for (const step of list) { if (g !== gen) return; cur = step.a; hot = step.hot; buckets = step.buckets; hotB = step.hotB; c = step.c; wr = step.w; out.textContent = step.say[li]; paint(); await wait(algo === 'merge' || algo === 'quick' || algo === 'counting' ? 340 : 260); }
    if (g === gen) busy = false;
  };
  const reset = (a: number[]) => { gen++; busy = false; cur = [...a]; hot = []; buckets = undefined; hotB = undefined; c = 0; wr = 0; out.textContent = w.pick; paint(); };
  const shuffled = () => { const a: number[] = []; while (a.length < Math.min(8, cur.length)) { const v = rng(8); if (!a.includes(v)) a.push(v); } return a; };
  el.append(st, stat, row(...algos.map((a) => btn(NAMES[a]?.[li] ?? a, () => { void run(a); })), btn(w.shuffle, () => reset(shuffled())), btn(w.reset, () => reset(start))), out);
  out.textContent = w.pick; paint();
};
export default mount;
