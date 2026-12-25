import { h, say, choice, btn, row, type Mount } from '../dom';
// opts.mode = 'encap': { layers: [{n:{en,ar}, hd:{en,ar}}] } top (app) to bottom (link). Wrap a message one header at a time, or unwrap it.
// opts.mode = 'path': { hops: [string], loss: percent } send packets over a lossy path, with or without retries. Deterministic.
const S = {
  en: { wrap: 'Add the next header', unwrap: 'Remove one header', reset: 'Start again', msg: 'Message', none: 'Just the message.', sent: 'Send a packet', once: 'Send once', retry: 'Retry until acknowledged', r: (n: number) => `Delivered after ${n} ${n === 1 ? 'try' : 'tries'}.`, lost: (p: string) => `Lost at ${p}. Nobody was told.`, ok: 'Delivered, first try.', tries: 'Tries', hdr: 'header' },
  ar: { wrap: 'ضيف الـ header اللي بعده', unwrap: 'شيل header', reset: 'ابدأ من الأول', msg: 'الرسالة', none: 'الرسالة لوحدها.', sent: 'ابعت packet', once: 'ابعت مرة واحدة', retry: 'أعد لحد ما يتأكد الاستلام', r: (n: number) => `وصلت بعد ${n} ${n === 1 ? 'محاولة' : 'محاولات'}.`, lost: (p: string) => `ضاعت عند ${p}. ومحدش اتقاله.`, ok: 'وصلت من أول مرة.', tries: 'المحاولات', hdr: 'header' },
};
const mount: Mount = (el, lang, o) => {
  const w = S[lang];
  if (o.mode === 'path') {
    const hops: string[] = o.hops, loss: number = o.loss ?? 20; let seed = 7, retry = false, n = 0; const out = say(), box = h('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin:10px 0' });
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) % 100);
    const paint = (at = -1) => box.replaceChildren(...hops.flatMap((p, i) => [h('span', { style: `padding:4px 10px;border:1px solid currentColor;border-radius:99px;${at === i ? 'background:var(--accent);color:#fff;' : ''}` }, p), ...(i < hops.length - 1 ? [h('span', {}, '→')] : [])]));
    const once = (): number => { for (let i = 1; i < hops.length; i++) if (rnd() < loss / hops.length * 1.5) return i; return -1; };
    const go = () => { let t = 0, at = -1; do { t++; at = once(); } while (retry && at >= 0 && t < 20); n++; paint(at); out.textContent = at < 0 ? (t === 1 ? w.ok : w.r(t)) : w.lost(hops[at]); };
    paint(); el.append(choice<boolean>([[false, w.once], [true, w.retry]], false, (v) => { retry = v; }), box, row(btn(w.sent, go)), out);
    return;
  }
  const L: { n: Record<string, string>; hd: Record<string, string> }[] = o.layers; let k = 0; const box = h('div'), out = say();
  const draw = () => {
    let inner: HTMLElement = h('div', { style: 'text-align:center;padding:10px;border:1px dashed currentColor;border-radius:6px' }, `${w.msg}: ${o.message ?? 'hello'}`);
    for (let i = 0; i < k; i++) inner = h('div', { style: `border:2px solid var(--accent);padding:8px;margin:4px 0;border-radius:6px;background:rgba(127,127,127,${0.04 + i * 0.04})` }, h('div', { class: 'muted', style: 'font-size:.85em' }, `${L[i].n[lang]}: ${L[i].hd[lang]}`), inner);
    box.replaceChildren(inner); out.textContent = k === 0 ? w.none : `${L[k - 1].n[lang]} ${w.hdr}`;
  };
  el.append(row(btn(w.wrap, () => { if (k < L.length) k++; draw(); }), btn(w.unwrap, () => { if (k > 0) k--; draw(); }), btn(w.reset, () => { k = 0; draw(); })), box, out); draw();
};
export default mount;
