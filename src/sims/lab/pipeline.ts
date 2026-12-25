import { h, btn, choice, say, player, type Mount } from '../dom';
const S = {
  en: { m: { seq: 'One at a time', pipe: 'Pipeline', stall: 'Waiting for data', branch: 'Wrong guess' }, step: 'Next cycle', reset: 'Start over', cyc: 'Cycle', d: { seq: 'Each instruction finishes before the next begins. Six instructions take 30 cycles.', pipe: 'A new instruction enters every cycle. Six instructions take 10 cycles.', stall: 'The ADD needs the value LOAD is still fetching, so it waits one cycle. The total is 11.', branch: 'The CPU guessed the wrong path. Two instructions are thrown away, and the right path starts in cycle 5. The total is 12.' }, wrong: 'wrong path' },
  ar: { m: { seq: 'واحد واحد', pipe: 'Pipeline', stall: 'مستني بيانات', branch: 'تخمينة غلط' }, step: 'الـ cycle اللي بعدها', reset: 'من الأول', cyc: 'Cycle', d: { seq: 'كل أمر لازم يخلص قبل ما اللي بعده يبدأ. 6 أوامر خدوا 30 cycle.', pipe: 'كل cycle بيدخل أمر جديد. 6 أوامر خدوا 10 cycles.', stall: 'الـ ADD محتاج القيمة اللي الـ LOAD لسه بيجيبها، فاستنى cycle. المجموع 11.', branch: 'الـ CPU خمّن السكة الغلط. أمرين اترموا، والسكة الصح بدأت في cycle 5. المجموع 12.' }, wrong: 'سكة غلط' },
};
type R = { n: string; at: number; st: string[] };
const F = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const make = (m: string, wrong: string): R[] => {
  const N = ['SET R1', 'SUB R2', 'STORE R3', 'SET R0', 'ADD R2', 'OUT R1'];
  if (m === 'seq') return N.map((n, i) => ({ n, at: i * 5, st: F })); if (m === 'pipe') return N.map((n, i) => ({ n, at: i, st: F }));
  if (m === 'stall') return ['LOAD R1', 'ADD R2, R1', ...N.slice(2)].map((n, i) => (i === 1 ? { n, at: 1, st: ['IF', 'ID', '··', 'EX', 'MEM', 'WB'] } : i === 2 ? { n, at: 2, st: ['IF', '··', 'ID', 'EX', 'MEM', 'WB'] } : { n, at: i < 2 ? i : i + 1, st: F }));
  return [{ n: 'SUB R1', at: 0, st: F }, { n: 'JZ R1', at: 1, st: F }, { n: wrong, at: 2, st: ['IF', 'ID', '✕'] }, { n: wrong, at: 3, st: ['IF', '✕'] }, ...N.slice(2).map((n, i) => ({ n, at: 4 + i, st: F }))];
};
const mount: Mount = (el, lang) => {
  const w = S[lang]; let m: keyof typeof w.m = 'seq', c = 0, rows = make(m, w.wrong), total = 30; const box = h('div', { class: 'scroll', tabindex: 0, role: 'group', 'aria-label': w.cyc }), out = say(), cnt = h('b');
  const reset = () => { p.stop(); rows = make(m, w.wrong); total = Math.max(...rows.map((r) => r.at + r.st.length)); c = 0; out.textContent = w.d[m]; draw(); };
  const step = () => { if (c >= total) return false; c++; draw(); return c < total; };
  const p = player(lang, step, 480), nx = btn(w.step, () => { p.stop(); step(); });
  function draw() {
    cnt.textContent = `${w.cyc} ${c} / ${total}`; nx.disabled = c >= total;
    box.replaceChildren(h('div', { class: 'cells', style: `grid-template-columns:104px repeat(${total},minmax(${total > 12 ? 30 : 38}px,1fr));min-width:max-content` }, ...rows.flatMap((r) => [h('div', { style: 'font:500 .85rem/2 var(--mono);white-space:nowrap;text-align:left;position:sticky;left:0;background:var(--bg2);z-index:1' }, r.n), ...Array.from({ length: total }, (_, x) => { const v = r.st[x - r.at]; return h('div', { class: `cell${x >= c || !v ? '' : v === '✕' || v === '··' ? ' miss' : x === c - 1 ? ' on' : ' hit'}`, style: v && x < c ? '' : 'opacity:.45' }, x < c && v ? v : '\u00a0'); })])));
    const g = box.scrollWidth - box.clientWidth; if (g > 0) box.scrollLeft = (c / total) * g;
  }
  el.append(choice<any>(Object.entries(w.m), 'seq', (v) => { m = v; reset(); }), out, box, h('div', { class: 'row' }, nx, p.button, btn(w.reset, reset), cnt)); reset();
};
export default mount;
