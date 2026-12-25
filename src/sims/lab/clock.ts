import { h, s, svg, txt, btn, say, player, type Mount } from '../dom';
const S = { en: { d: 'Flip D', t: 'Advance time', label: 'Timing diagram: clock, D and Q', idle: 'Flip D whenever you like. Q only looks at it when the clock rises.', edge: (v: number) => `Rising edge: Q copied D and became ${v}.`, hold: 'No rising edge here, so Q ignores D and keeps its value.' }, ar: { d: 'اقلب D', t: 'مشّي الوقت', label: 'رسم زمني: clock و D و Q', idle: 'اقلب D في أي وقت. الـ Q مش بتبصلها غير لما الـ clock يطلع.', edge: (v: number) => `الـ clock طلع: Q نقلت من D وبقت ${v}.`, hold: 'مفيش طلوع للـ clock هنا، فالـ Q مطنّشة D وماسكة قيمتها.' } };
const mount: Mount = (el, lang) => {
  const w = S[lang]; let d = 0, q = 0, c = 0; const log: number[][] = [[0, 0, 0]], st = h('div'), out = say(); out.textContent = w.idle;
  const D = btn(w.d, () => { d ^= 1; draw(); });
  const tick = () => { c ^= 1; if (c) { q = d; out.textContent = w.edge(q); } else out.textContent = w.hold; log.push([c, d, q]); if (log.length > 16) log.shift(); draw(); return true; };
  const p = player(lang, tick, 800);
  function draw() {
    D.setAttribute('aria-pressed', String(!!d)); log[log.length - 1][1] = d;
    const X = (i: number) => 60 + i * 25, tr = (k: number, y: number, col: string) => s('path', { d: log.map((r, i) => `${i ? 'L' : 'M'}${X(i)} ${y - r[k] * 38}H${X(i + 1)}`).join(''), fill: 'none', stroke: col, 'stroke-width': 3.5 });
    const ups = log.flatMap((r, i) => (i && r[0] && !log[i - 1][0] ? [s('line', { x1: X(i), x2: X(i), y1: 20, y2: 220, stroke: 'var(--line)', 'stroke-dasharray': '4 5', 'stroke-width': 1.5 })] : []));
    st.replaceChildren(svg(480, 230, w.label, ...ups, tr(0, 65, 'var(--muted)'), tr(1, 140, 'var(--cold)'), tr(2, 215, 'var(--accent)'), txt(28, 52, 'clock', { class: 'm', style: 'font-size:14px' }), txt(28, 127, 'D', { class: 'm' }), txt(28, 202, 'Q', { class: 'm' })));
  }
  el.append(st, h('div', { class: 'row' }, D, btn(w.t, () => { p.stop(); tick(); }), p.button), out); draw();
};
export default mount;
