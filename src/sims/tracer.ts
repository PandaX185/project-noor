import { h } from './dom';
import { run, paint, type Snap, type Trace, type Cell, type T } from './mini';
const U: Record<string, T> = { mem: ['Memory', 'الذاكرة'], scr: ['Screen', 'الشاشة'], none: ['nothing yet', 'لسه مفيش'], main: ['main program', 'البرنامج الأساسي'], heap: ['The heap', 'الـ Heap'], end: ['The program is finished.', 'البرنامج خلص.'], line: ['Line', 'سطر'] };
export const codeView = (src: string, pick?: (n: number) => void) => h('ol', { class: 'code', dir: 'ltr' }, ...src.split('\n').map((l, i) => { const row = [h('i', {}, i + 1), h('code', {}, ...paint(l).map(([c, x]) => (c ? h('span', { class: c }, x) : x)))]; const li = h('li', { 'data-n': i + 1 }); if (pick && l.trim()) li.append(h('button', { type: 'button', 'aria-label': `${i + 1}: ${l.trim()}`, onclick: () => pick(i + 1) }, ...row)); else li.append(...row); return li; }));
export const mark = (code: HTMLElement, line: number, cls = 'at') => code.querySelectorAll<HTMLElement>('li').forEach((x) => { x.classList.remove('at', 'bad'); if (Number(x.dataset.n) === line) x.classList.add(cls); });
export const screen = (l: 0 | 1, out: string[]) => h('div', { class: 'con' }, h('b', {}, U.scr[l]), h('div', { class: 'conout', dir: 'auto' }, ...(out.length ? out.map((x) => h('div', { dir: 'auto' }, x)) : [h('span', { class: 'muted' }, U.none[l])])));
/** Draw one recorded step: stack frames, optional heap, screen. */
export function memory(l: 0 | 1, s: Snap | null, prev: Snap | null, heap: boolean) {
  const val = (c: Cell) => (heap && c.t === 'ref' ? h('span', { class: `cv ref r${(c.id! - 1) % 6}` }, `→ #${c.id}`) : h('span', { class: `cv ${c.t}`, dir: 'auto' }, c.v));
  const old = (f: number, k: string) => prev?.frames[f]?.vars.find(([n]) => n === k)?.[1].v;
  const frames = (s?.frames ?? [{ name: 'main', vars: [] }]).map((f, i, a) => h('div', { class: `frame${i === a.length - 1 ? ' top' : ''}${prev && prev.frames.length <= i ? ' new' : ''}` }, h('b', {}, f.name === 'main' ? U.main[l] : f.name), ...(f.vars.length ? f.vars.map(([k, c]) => h('div', { class: `var${old(i, k) !== c.v ? ' hot' : ''}` }, h('span', { class: 'vn' }, k), val(c))) : [h('span', { class: 'muted' }, U.none[l])]))).reverse();
  const seen = new Set(prev?.heap.map((o) => o.id + JSON.stringify(o.rows)));
  return h('div', { class: `mem${heap ? ' two' : ''}`, dir: 'ltr' }, h('div', { class: 'stack' }, ...frames), heap && h('div', { class: 'heap' }, h('b', { class: 'muted' }, U.heap[l]), ...(s?.heap ?? []).map((o) => h('div', { class: `obj r${(o.id - 1) % 6}${seen.has(o.id + JSON.stringify(o.rows)) ? '' : ' hot'}` }, h('b', {}, `#${o.id} ${o.kind}`), ...o.rows.map(([k, c]) => h('div', { class: 'var' }, h('span', { class: 'vn' }, k), val(c)))))));
}
export interface Tracer { el: HTMLElement; trace: Trace; at: () => number; go: (i: number) => void; code: HTMLElement }
/** Code on one side, live memory on the other. go(-1) is the state before the first line. */
export function tracer(l: 0 | 1, src: string, o: { heap?: boolean; note?: (t: string, bad: boolean) => void; mem?: boolean } = {}): Tracer {
  const trace = run(src), code = codeView(src), side = h('div', { class: 'side' }), el = h('div', { class: 'tr' }, code, side); let i = -1;
  const go = (n: number) => {
    const prev = trace.snaps[n - 1] ?? null, s = trace.snaps[n] ?? null; i = n; mark(code, s?.line ?? 0, s?.err ? 'bad' : 'at');
    side.replaceChildren(...[o.mem !== false && memory(l, s, prev, !!o.heap), screen(l, s?.out ?? [])].filter(Boolean) as Node[]);
    if (s) o.note?.(s.note[l], !!s.err); const li = code.querySelector<HTMLElement>('.at,.bad'); if (li && code.scrollHeight > code.clientHeight) code.scrollTop = li.offsetTop - code.clientHeight / 2;
  };
  go(-1); return { el, trace, at: () => i, go, code };
}
export const words = U;
