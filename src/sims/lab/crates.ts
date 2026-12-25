import { h, s, svg, txt, btn, row, say, type Mount } from '../dom';
const S = {
  en: { stack: 'A stack of crates', queue: 'A belt of crates', push: 'Push', pop: 'Pop', peek: 'Peek', enq: 'Enqueue (join the back)', deq: 'Dequeue (leave from the front)', fpush: 'Add at front', bpush: 'Add at back', fpop: 'Remove front', bpop: 'Remove back', empty: 'It is empty. There is nothing to take.', top: 'top', front: 'front', back: 'back', took: (x: string) => `Took ${x}.`, put: (x: string) => `Added ${x}.`, see: (x: string) => `The next one is ${x}. Nothing was taken.`, reset: 'Reset', full: 'The shelf is full.' },
  ar: { stack: 'عمود صناديق', queue: 'سير صناديق', push: 'Push', pop: 'Pop', peek: 'Peek', enq: 'Enqueue (ادخل ورا)', deq: 'Dequeue (اطلع من قدّام)', fpush: 'ضيف قدّام', bpush: 'ضيف ورا', fpop: 'شيل من قدّام', bpop: 'شيل من ورا', empty: 'فاضي. مفيش حاجة تتاخد.', top: 'فوق', front: 'قدّام', back: 'ورا', took: (x: string) => `خدنا ${x}.`, put: (x: string) => `ضفنا ${x}.`, see: (x: string) => `اللي جاي هو ${x}. ومخدناش حاجة.`, reset: 'ابدأ من الأول', full: 'الرف مليان.' },
};
// opts: { kind: 'stack' | 'queue' | 'deque' }
const mount: Mount = (el, lang, o) => {
  const w = S[lang], kind: string = o?.kind ?? 'stack', st = h('div'), out = say(); let items: string[] = o?.start ?? ['pens', 'tape'], n = 0, last = -1;
  const names = ['soap', 'rope', 'lamp', 'cups', 'fans', 'nuts', 'mugs', 'keys', 'cans'];
  function draw() {
    if (kind === 'stack') {
      const bh = 34, base = 230;
      st.replaceChildren(svg(480, 250, w.stack, s('path', { d: 'M150 236h180', class: 'wire' }), ...items.map((t, i) => s('g', { class: i === last ? 'new' : '' }, s('rect', { x: 170, y: base - (i + 1) * bh, width: 140, height: bh - 4, rx: 6, class: `box${i === items.length - 1 ? ' on' : ''}` }), txt(240, base - (i + 1) * bh + 22, t, { class: 'm' }))), items.length ? txt(370, base - items.length * bh + 22, '← ' + w.top, { class: 'm dim', style: 'font-size:14px;text-anchor:start' }) : null));
    } else {
      const bw = Math.min(70, 400 / Math.max(items.length, 1));
      st.replaceChildren(svg(480, 140, w.queue, s('path', { d: 'M10 100h460', class: 'wire' }), ...items.map((t, i) => s('g', { class: i === last ? 'new' : '' }, s('rect', { x: 20 + i * (bw + 6), y: 48, width: bw, height: 44, rx: 6, class: `box${i === 0 ? ' on' : ''}` }), txt(20 + i * (bw + 6) + bw / 2, 76, t, { class: 'm', style: 'font-size:14px' }))), txt(24, 30, '▶ ' + w.front, { class: 'm dim', style: 'font-size:13px;text-anchor:start' }), txt(470, 30, w.back + ' ◀', { class: 'm dim', style: 'font-size:13px;text-anchor:end' })));
    }
  }
  const add = (front = false) => { if (items.length >= 8) { out.textContent = w.full; return; } const t = names[n++ % names.length]; front ? items.unshift(t) : items.push(t); last = front ? 0 : items.length - 1; out.textContent = w.put(t); draw(); };
  const take = (front: boolean) => { if (!items.length) { out.textContent = w.empty; return; } const t = front ? items.shift()! : items.pop()!; last = -1; out.textContent = w.took(t); draw(); };
  const peek = () => { out.textContent = items.length ? w.see(items[kind === 'stack' ? items.length - 1 : 0]) : w.empty; };
  const b = kind === 'stack' ? [btn(w.push, () => add()), btn(w.pop, () => take(false)), btn(w.peek, peek)] : kind === 'queue' ? [btn(w.enq, () => add()), btn(w.deq, () => take(true)), btn(w.peek, peek)] : [btn(w.fpush, () => add(true)), btn(w.bpush, () => add()), btn(w.fpop, () => take(true)), btn(w.bpop, () => take(false))];
  el.append(st, row(...b, btn(w.reset, () => { items = o?.start ?? ['pens', 'tape']; n = 0; last = -1; out.textContent = ''; draw(); })), out); draw();
};
export default mount;
