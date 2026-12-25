import { h, s, svg, txt, btn, row, say, still, type Mount } from '../dom';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms));
const S = {
  en: { label: 'A list of crates', front: 'Add at the front', end: 'Add at the end', mid: 'Add in the middle', del: 'Remove the first', find: 'Find "Z"', reset: 'Reset', work: 'Steps of work', moves: (n: number) => `${n} crates had to shift one place.`, none: 'Nothing had to move.', link: 'Only two links changed.', walk: (n: number) => `Walked ${n} crates to get there.`, found: (n: number) => `Found it after looking at ${n} crates.`, head: 'head', empty: 'The list is empty.' },
  ar: { label: 'ليستة صناديق', front: 'ضيف في الأول', end: 'ضيف في الآخر', mid: 'ضيف في النص', del: 'امسح الأول', find: 'دوّر على "Z"', reset: 'ابدأ من الأول', work: 'خطوات الشغل', moves: (n: number) => `${n} صندوق اضطروا يتزحزحوا مكان.`, none: 'ولا حاجة اتحركت.', link: 'اتغيّر رابطين بس.', walk: (n: number) => `مشينا على ${n} صندوق عشان نوصل.`, found: (n: number) => `لقيناه بعد ما بصّينا على ${n} صندوق.`, head: 'head', empty: 'الليستة فاضية.' },
};
// opts: { kind: 'array' | 'linked' }
const mount: Mount = (el, lang, o) => {
  const w = S[lang], linked = o?.kind === 'linked', start = () => ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  let items = start(), work = 0, hot = new Set<number>(), fresh = -1, next = 0; const st = h('div'), out = say(), cnt = h('b', { class: 'ltr' }, '0'), names = 'PQRSTUVWXYZ';
  const nm = () => (next < 10 ? names[next++] : 'N' + next++);
  function draw() {
    const n = items.length, bw = Math.min(54, 440 / Math.max(n, 1)), gap = linked ? 16 : 0, step = bw + gap, x0 = 20;
    const cells = items.map((t, i) => { const x = x0 + i * step, on = hot.has(i), nw = i === fresh; return s('g', { class: nw ? 'new' : '' }, s('rect', { x, y: 60, width: bw, height: 50, rx: linked ? 8 : 3, class: `box${on ? ' on' : ''}${nw ? ' on' : ''}` }), txt(x + bw / 2, 92, t, { class: 'm' }), linked ? null : txt(x + bw / 2, 132, i, { class: 'm dim', style: 'font-size:12px' }), linked && i < n - 1 ? s('path', { d: `M${x + bw} 85h${gap - 4}`, class: `wire${on ? ' on' : ''}`, 'marker-end': '' }) : null); });
    st.replaceChildren(svg(480, 150, w.label, linked ? txt(x0 + 14, 40, w.head, { class: 'm dim', style: 'font-size:13px' }) : null, linked ? s('path', { d: `M${x0 + 14} 46v10`, class: 'wire' }) : null, ...cells)); cnt.textContent = String(work);
  }
  const run = async (kind: string) => {
    hot = new Set(); fresh = -1; let msg = '';
    if (kind === 'front' || kind === 'mid') {
      const at = kind === 'front' ? 0 : Math.floor(items.length / 2);
      if (linked) { if (kind === 'mid') { for (let i = 0; i <= at; i++) { hot = new Set([i]); draw(); work++; await wait(160); } msg = w.walk(at + 1) + ' ' + w.link; work += 2; } else { work += 2; msg = w.link; } items.splice(at, 0, nm()); }
      else { const shift = items.length - at; for (let i = items.length - 1; i >= at; i--) { hot = new Set([i]); work++; draw(); await wait(140); } items.splice(at, 0, nm()); work++; msg = shift ? w.moves(shift) : w.none; }
      fresh = at;
    } else if (kind === 'end') {
      if (linked) { for (let i = 0; i < items.length; i++) { hot = new Set([i]); draw(); work++; await wait(120); } msg = w.walk(items.length) + ' ' + w.link; work += 2; } else { work++; msg = w.none; }
      items.push(nm()); fresh = items.length - 1;
    } else if (kind === 'del') {
      if (!items.length) msg = w.empty; else { if (linked) { work += 1; msg = w.link; items.shift(); } else { const shift = items.length - 1; for (let i = 1; i < items.length; i++) { hot = new Set([i]); work++; draw(); await wait(140); } items.shift(); work++; msg = shift ? w.moves(shift) : w.none; } }
    } else if (kind === 'find') {
      let i = 0; for (; i < items.length; i++) { hot = new Set([i]); work++; draw(); await wait(150); if (items[i] === 'Z') break; } msg = w.found(Math.min(i + 1, items.length));
    }
    hot = new Set(); out.textContent = msg; draw(); setTimeout(() => { fresh = -1; draw(); }, 600);
  };
  let busy = false; const go = (k: string) => async () => { if (busy) return; busy = true; await run(k); busy = false; };
  el.append(st, row(btn(w.front, go('front')), btn(w.mid, go('mid')), btn(w.end, go('end')), btn(w.del, go('del')), btn(w.find, go('find')), btn(w.reset, () => { if (busy) return; items = start(); work = 0; next = 0; hot = new Set(); fresh = -1; out.textContent = ''; draw(); })), h('p', {}, w.work + ': ', cnt), out); draw();
};
export default mount;
