import { h, s, svg, txt, btn, row, say, still, type Mount } from '../dom';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms));
const S = {
  en: { label: 'A heap of parcels', num: 'Priority number', add: 'Add', take: 'Take the smallest', reset: 'Reset', arr: 'In the array', empty: 'The heap is empty.', up: (n: number) => `Moved up ${n} time${n === 1 ? '' : 's'}: it swapped with a bigger parent each time.`, stay: 'It stayed where it landed: its parent was already smaller.', gave: (v: number, n: number) => `Took ${v}. The last item moved to the top and sank ${n} level${n === 1 ? '' : 's'}.`, only: (v: number) => `Took ${v}. It was the last one.`, full: 'That is enough for this picture.' },
  ar: { label: 'heap من الطرود', num: 'رقم الأولوية', add: 'ضيف', take: 'خد الأصغر', reset: 'ابدأ من الأول', arr: 'جوّه الـ array', empty: 'الـ heap فاضية.', up: (n: number) => `طلع ${n} مرة: اتبدّل مع parent أكبر منه كل مرة.`, stay: 'فضل مكانه: الـ parent بتاعه كان أصغر بالفعل.', gave: (v: number, n: number) => `خدنا ${v}. آخر عنصر راح فوق ونزل ${n} مستوى.`, only: (v: number) => `خدنا ${v}. كان آخر واحد.`, full: 'كده كفاية للرسمة دي.' },
};
// opts: { start?: number[] }  A min-heap: the smallest value is always on top.
const mount: Mount = (el, lang, o) => {
  const w = S[lang]; let a: number[] = [], hot = new Set<number>();
  const up = (i: number) => { let n = 0; while (i > 0) { const p = (i - 1) >> 1; if (a[p] <= a[i]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; n++; } return [i, n]; };
  const down = (i: number) => { let n = 0; for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < a.length && a[l] < a[m]) m = l; if (r < a.length && a[r] < a[m]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; n++; } return [i, n]; };
  for (const v of o?.start ?? []) { a.push(v); up(a.length - 1); }
  const st = h('div'), out = say(), inp = h('input', { type: 'number', min: 1, max: 99, value: 7, 'aria-label': w.num, dir: 'ltr' });
  function draw() {
    const n = a.length, levels = Math.max(1, Math.ceil(Math.log2(n + 1))), pos = (i: number): [number, number] => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return [20 + ((k + 0.5) / 2 ** d) * 440, 28 + d * 52]; };
    const kids: SVGElement[] = [];
    for (let i = 1; i < n; i++) { const [x, y] = pos(i), [px, py] = pos((i - 1) >> 1); kids.push(s('line', { x1: px, y1: py, x2: x, y2: y, class: `wire${hot.has(i) && hot.has((i - 1) >> 1) ? ' on' : ''}` })); }
    for (let i = 0; i < n; i++) { const [x, y] = pos(i); kids.push(s('circle', { cx: x, cy: y, r: 16, class: `box${hot.has(i) ? ' on' : ''}` }), txt(x, y + 5, a[i], { class: 'm', style: 'font-size:14px' })); }
    const cw = Math.min(40, 440 / Math.max(n, 1)), base = levels * 52 + 36;
    for (let i = 0; i < n; i++) kids.push(s('rect', { x: 20 + i * cw, y: base, width: cw - 3, height: 28, rx: 4, class: `box${hot.has(i) ? ' on' : ''}` }), txt(20 + i * cw + (cw - 3) / 2, base + 19, a[i], { class: 'm', style: 'font-size:13px' }));
    st.replaceChildren(svg(480, base + 40, w.label, ...kids, txt(20, base - 6, w.arr + ':', { class: 'm dim', style: 'font-size:12px;text-anchor:start' })));
  }
  const add = () => { if (a.length >= 15) { out.textContent = w.full; return; } a.push(+inp.value); const [i, n] = up(a.length - 1); hot = new Set([i]); out.textContent = n ? w.up(n) : w.stay; draw(); };
  const take = () => { if (!a.length) { out.textContent = w.empty; return; } const v = a[0], last = a.pop()!; if (!a.length) { out.textContent = w.only(v); hot = new Set(); draw(); return; } a[0] = last; const [i, n] = down(0); hot = new Set([i]); out.textContent = w.gave(v, n); draw(); };
  el.append(st, row(h('label', {}, w.num + ' ', inp), btn(w.add, add), btn(w.take, take), btn(w.reset, () => { a = []; for (const v of o?.start ?? []) { a.push(v); up(a.length - 1); } hot = new Set(); out.textContent = ''; draw(); })), out); draw(); void wait;
};
export default mount;
