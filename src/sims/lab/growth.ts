import { h, s, svg, txt, say, type Mount } from '../dom';
const S = {
  en: { n: 'Items (n)', label: 'How the work grows with the number of items', out: (n: number, a: string) => `With ${n.toLocaleString('en')} items: ${a}`, t: (v: string) => `At a billion steps per second that takes ${v}`, names: ['Constant', 'Log', 'Linear', 'n log n', 'Quadratic', 'Doubling'], hint: 'Pick a growth to highlight it.' },
  ar: { n: 'عدد العناصر (n)', label: 'الشغل بيزيد إزاي مع عدد العناصر', out: (n: number, a: string) => `مع ${n.toLocaleString('en')} عنصر: ${a}`, t: (v: string) => `لو الجهاز بيعمل مليار خطوة في الثانية ده بياخد ${v}`, names: ['ثابت', 'Log', 'خطي', 'n log n', 'تربيعي', 'بيتضاعف'], hint: 'اختار منحنى عشان يتلوّن.' },
};
const F: ((n: number) => number)[] = [() => 1, (n) => Math.log2(n), (n) => n, (n) => n * Math.log2(n), (n) => n * n, (n) => 2 ** n];
const big = (v: number) => (!isFinite(v) ? '10^300+' : v >= 1e15 ? '10^' + Math.floor(Math.log10(v)) : v >= 1e6 ? v.toExponential(1).replace('e+', '×10^') : Math.round(v).toLocaleString('en'));
const time = (steps: number, l: 'en' | 'ar') => { const sec = steps / 1e9, u = l === 'en' ? [['years', 31557600], ['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1], ['ms', 1e-3], ['µs', 1e-6], ['ns', 1e-9]] : [['سنة', 31557600], ['يوم', 86400], ['ساعة', 3600], ['دقيقة', 60], ['ثانية', 1], ['ms', 1e-3], ['µs', 1e-6], ['ns', 1e-9]]; if (sec > 1.4e10 * 31557600) return l === 'en' ? 'longer than the age of the universe' : 'أطول من عمر الكون'; const k = u.find(([, d]) => sec >= (d as number)) ?? u[7]; return `${(sec / (k[1] as number)).toFixed(sec / (k[1] as number) < 10 ? 1 : 0)} ${k[0]}`; };
const mount: Mount = (el, lang, o) => {
  const w = S[lang], st = h('div'), out = say(), nl = h('span', { class: 'ltr' }), N = h('input', { type: 'range', min: 1, max: 40, value: o?.start ?? 10, oninput: () => draw() }), tab = h('div', { class: 'row' });
  let pick = 2; const cols = ['var(--muted)', 'var(--accent)', 'var(--text)', 'var(--accent)', 'var(--bad, #ff7a59)', 'var(--bad, #ff7a59)'];
  const bs = w.names.map((nm, i) => h('button', { type: 'button', 'aria-pressed': String(i === pick), onclick: () => { pick = i; bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); draw(); } }, nm)); tab.append(...bs);
  function draw() {
    const n = Math.max(1, Math.round(10 ** ((+N.value / 40) * 6.2))), M = Math.max(n, 3), top = 1.1 * M * Math.max(2, Math.log2(M)), X = (k: number) => 40 + ((k - 1) / (M - 1)) * 420, Y = (v: number) => 220 - Math.min(1, v / top) * 190;
    nl.textContent = String(n);
    const lines = F.map((f, i) => s('polyline', { points: Array.from({ length: 81 }, (_, j) => { const k = 1 + (j / 80) * (M - 1); return `${X(k)},${Y(f(k))}`; }).join(' '), fill: 'none', stroke: cols[i], 'stroke-width': i === pick ? 5 : 2, opacity: i === pick ? 1 : 0.45, 'stroke-dasharray': i > 3 ? '' : i === 3 ? '8 4' : '' }));
    st.replaceChildren(svg(480, 250, w.label, s('line', { x1: 40, x2: 460, y1: 220, y2: 220, stroke: 'var(--line)' }), s('line', { x1: 40, x2: 40, y1: 20, y2: 220, stroke: 'var(--line)' }), ...lines, txt(250, 244, `1 … ${M.toLocaleString('en')}  (n)`, { class: 'm dim', style: 'font-size:13px' })));
    const v = F[pick](n), pretty = v;
    out.textContent = w.out(n, `${big(pretty)} ${lang === 'en' ? 'steps' : 'خطوة'}. ${w.t(time(pretty, lang))}.`);
  }
  el.append(st, tab, h('div', { class: 'row' }, h('label', {}, w.n, N, nl)), out); draw();
};
export default mount;
