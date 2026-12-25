import { rtl, h, s, still, bin } from '../sims/dom';
import { isolate } from '../bidi';
import { run } from '../sims/mini';
import { tracer, codeView, mark, screen } from '../sims/tracer';
export type T = [en: string, ar: string];
export interface Ctx {
  el: HTMLElement; l: 0 | 1; t(x: T): string;
  /** Mark the scene complete, with optional feedback. */ win(msg?: T): void;
  /** Give feedback without completing. */ say(msg: T, bad?: boolean): void;
  alive(): boolean; won(): boolean;
  /** Finish the task through the real controls. Used by the smoke test. */ solve?: () => void | Promise<void>;
}
export interface Scene { h: T; p: T; more: T; do?: T; hint?: T; stage: (c: Ctx) => void }
export const say2 = (l: 0 | 1, x: T) => (l ? isolate(x[1]) : x[0]);
type Kid = Node | string | number | null | undefined | false;
export const W = 480;

/* ---------- drawing ---------- */
export const board = (c: Ctx, hgt: number, ...kids: Kid[]) => { const v = s('svg', { viewBox: `0 0 ${W} ${hgt}`, class: 'board' }, ...kids); c.el.append(v); return v; };
export const label = (x: number, y: number, t: string | number, cls = '', size = 18) => s('text', { x, y, 'text-anchor': 'middle', class: cls, style: `font-size:${size}px` }, rtl(t));
export const path = (d: string, on = false, extra = '') => s('path', { d, class: `wire${on ? ' on flow' : ''} ${extra}` });
export const lamp = (x: number, y: number, on: boolean, r = 26) => s('g', { class: `bulb${on ? ' on' : ''}` }, ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const k = (a * Math.PI) / 180; return s('line', { class: 'ray', x1: x + Math.cos(k) * (r + 7), y1: y + Math.sin(k) * (r + 7), x2: x + Math.cos(k) * (r + 17), y2: y + Math.sin(k) * (r + 17) }); }), s('circle', { cx: x, cy: y, r, class: 'glass' }), s('path', { d: `M${x - 9} ${y + 4}l5-10 4 10 4-10 5 10`, class: 'coil' }));
export const chip = (x: number, y: number, t: string, on = false, w = 92, hh = 54) => s('g', { class: `chip${on ? ' on' : ''}` }, ...[-0.28, 0, 0.28].flatMap((k) => [s('rect', { x: x + k * w - 4, y: y - hh / 2 - 7, width: 8, height: 8, class: 'pin' }), s('rect', { x: x + k * w - 4, y: y + hh / 2 - 1, width: 8, height: 8, class: 'pin' })]), s('rect', { x: x - w / 2, y: y - hh / 2, width: w, height: hh, rx: 6, class: 'body' }), label(x, y + 6, t, 'm', t.length > 9 ? 14 : 17));
/** Make any SVG group behave like a button. */
export function tap(g: SVGElement, name: string, fn: () => void, pressed?: boolean) {
  g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', name); g.classList.add('tap');
  if (pressed !== undefined) g.setAttribute('aria-pressed', String(pressed));
  g.addEventListener('click', fn); g.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); fn(); } });
  return g;
}
export const lever = (x: number, y: number, on: boolean, name: string, fn: () => void) => tap(s('g', { class: `lever${on ? ' on' : ''}` }, s('rect', { x: x - 24, y: y - 38, width: 48, height: 76, rx: 10, class: 'plate' }), s('rect', { x: x - 15, y: on ? y - 30 : y, width: 30, height: 30, rx: 6, class: 'knob' }), label(x, y + 60, name, 'm', 17)), name, fn, on);
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms));
/** Move a node along a path. */
export function ride(node: SVGElement, d: string, ms: number) {
  const p = s('path', { d }) as unknown as SVGPathElement, len = p.getTotalLength();
  const at = (k: number) => { const q = p.getPointAtLength(len * k); node.setAttribute('transform', `translate(${q.x} ${q.y})`); };
  if (still()) { at(1); return Promise.resolve(); }
  return new Promise<void>((ok) => { const t0 = performance.now(); const f = (t: number) => { const k = Math.min(1, (t - t0) / ms); at(k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); k < 1 && node.isConnected ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
}
export const spark = (t = '') => s('g', { class: 'spark' }, s('circle', { r: t ? 19 : 10 }), t ? label(0, 6, t, 'm', 16) : null);
export const button = (t: string, fn: () => void, a: Record<string, unknown> = {}) => h('button', { type: 'button', class: 'btn', onclick: fn, ...a }, t);
export const bar = (c: Ctx, ...k: Kid[]) => { const r = h('div', { class: 'gbar' }, ...k); c.el.append(r); return r; };

/* ---------- scene builders ---------- */
/** Switches the learner flips; draw() repaints; goal() decides. */
export function rig(o: { n: number; names?: string[]; start?: number[]; h?: number; pos: [number, number][]; draw: (v: number[]) => Kid[]; goal: (v: number[], seen: Set<string>) => boolean; ok?: T; steps: number[]; note?: (v: number[]) => T }) {
  return (c: Ctx) => {
    const v = o.start?.slice() ?? Array(o.n).fill(0), seen = new Set([v.join('')]), box = h('div'); c.el.append(box);
    const flip = (i: number) => { v[i] ^= 1; seen.add(v.join('')); paint(i); if (o.note && !c.won()) c.say(o.note(v)); if (!c.won() && o.goal(v, seen)) c.win(o.ok); };
    const paint = (focus = -1) => {
      const ls = v.map((x, i) => lever(...o.pos[i], !!x, o.names?.[i] ?? String.fromCharCode(65 + i), () => flip(i)));
      box.replaceChildren(s('svg', { viewBox: `0 0 ${W} ${o.h ?? 300}`, class: 'board' }, ...(o.draw(v).filter(Boolean) as Node[]), ...ls)); if (focus >= 0) ls[focus].focus({ preventScroll: true });
    };
    paint(); c.solve = () => o.steps.forEach(flip);
  };
}
/** Bits with weights shown as stacked blocks, to reach a target. */
export function weigh(o: { w: number[]; target: number; fmt?: (n: number) => string; start?: number; ok?: T }) {
  return (c: Ctx) => {
    const n = o.w.length, on = Array.from({ length: n }, (_, i) => (((o.start ?? 0) >> (n - 1 - i)) & 1) === 1), f = o.fmt ?? String, box = h('div'); c.el.append(box);
    const flip = (i: number) => { on[i] = !on[i]; paint(i); if (sum() === o.target && !c.won()) c.win(o.ok); };
    const sum = () => o.w.reduce((a, x, i) => a + (on[i] ? x : 0), 0);
    const paint = (focus = -1) => {
      const step = Math.min(92, 440 / n), x0 = 240 - (step * (n - 1)) / 2, big = Math.max(...o.w.map(Math.abs)), sm = Math.min(...o.w.map(Math.abs)), hgt = (x: number) => 14 + (96 * Math.log2(Math.abs(x) / sm + 1)) / Math.log2(big / sm + 1);
      const gs = o.w.map((x, i) => tap(s('g', { class: `cell2${on[i] ? ' on' : ''}${x < 0 ? ' debt' : ''}` }, s('rect', { class: 'wblock', x: x0 + i * step - step * 0.38, y: 130 - hgt(x), width: step * 0.76, height: hgt(x), rx: 3 }), label(x0 + i * step, 152, f(x), 'm dim', n > 6 ? 15 : 18), s('rect', { class: 'key', x: x0 + i * step - step * 0.42, y: 164, width: step * 0.84, height: 56, rx: 6 }), label(x0 + i * step, 200, on[i] ? 1 : 0, 'm digit', 24)), `${f(x)}: ${on[i] ? 1 : 0}`, () => flip(i), on[i]));
      box.replaceChildren(s('svg', { viewBox: `0 0 ${W} 300`, class: 'board' }, ...gs, label(150, 266, f(sum()), `m total${sum() === o.target ? ' good' : ''}`, 36), label(240, 264, sum() === o.target ? '=' : '≠', 'dim', 28), label(330, 266, f(o.target), 'm total dim', 36))); if (focus >= 0) gs[focus].focus({ preventScroll: true });
    };
    paint();
    c.solve = () => { for (let m = 0; m < 2 ** n; m++) if (o.w.reduce((a, x, i) => a + ((m >> (n - 1 - i)) & 1 ? x : 0), 0) === o.target) { on.forEach((v, i) => { if (v !== (((m >> (n - 1 - i)) & 1) === 1)) flip(i); }); return; } };
  };
}
/** Predict first, then watch it happen. */
export function predict(o: { h?: number; draw?: (c: Ctx) => Kid[]; ask: T; opts: T[]; a: number; ok: T; no: T; reveal?: (v: SVGElement, c: Ctx) => void | Promise<void> }) {
  return (c: Ctx) => {
    const v = o.draw ? board(c, o.h ?? 240, ...o.draw(c)) : null; c.el.append(h('p', { class: 'ask' }, c.t(o.ask))); let busy = false;
    const pick = async (i: number) => { if (busy || c.won()) return; bs[i].classList.add(i === o.a ? 'yes' : 'no'); if (i !== o.a) return c.say(o.no, true); busy = true; bs.forEach((b) => { b.disabled = true; }); if (v && o.reveal) await o.reveal(v, c); if (c.alive()) c.win(o.ok); };
    const bs = o.opts.map((x, i) => button(c.t(x), () => pick(i), { dir: 'auto' })); bar(c, ...bs); c.solve = () => pick(o.a);
  };
}
/** Drag (or select, then choose) parts into slots. */
export function place(o: { h?: number; slots: { id: string; x: number; y: number }[]; parts: { id: string; t: string }[]; back?: (full: boolean) => Kid[]; ok: T; no: T; w?: number }) {
  return (c: Ctx) => {
    const H = o.h ?? 330, w = o.w ?? 96, put: (string | null)[] = o.slots.map(() => null), used = new Set<number>(); let sel = -1; const box = h('div'); c.el.append(box);
    const drop = (i: number, k: number) => { if (k < 0) return c.say(['Choose a part from the tray first.', 'اختار قطعة من الصينية الأول.']); if (o.parts[k].id !== o.slots[i].id) { sel = -1; paint(); return c.say(o.no, true); } put[i] = o.parts[k].t; used.add(k); sel = -1; paint(); if (put.every(Boolean)) c.win(o.ok); };
    const paint = () => {
      const full = put.every(Boolean), px = (k: number) => 240 + (k - (o.parts.length - 1) / 2) * Math.min(116, 460 / o.parts.length);
      const v = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'board' }, ...((o.back?.(full) ?? []).filter(Boolean) as Node[]), s('rect', { x: 6, y: H - 80, width: 468, height: 74, rx: 8, class: 'tray' }),
        ...o.slots.map((q, i) => (put[i] ? chip(q.x, q.y, put[i]!, true, w) : tap(s('g', { class: `slot${sel >= 0 ? ' open' : ''}` }, s('rect', { x: q.x - w / 2, y: q.y - 27, width: w, height: 54, rx: 6 }), label(q.x, q.y + 7, '?', 'dim', 22)), `${c.t(['Empty slot', 'مكان فاضي'])} ${i + 1}`, () => drop(i, sel)))));
      o.parts.forEach((p, k) => {
        if (used.has(k)) return; const g = tap(chip(px(k), H - 43, p.t, sel === k, Math.min(w, 440 / o.parts.length)), p.t, () => { sel = sel === k ? -1 : k; paint(); }, sel === k); g.classList.add('drag');
        g.addEventListener('pointerdown', (e0) => {
          const m = (v as unknown as SVGSVGElement).getScreenCTM()!.inverse(), P = (e: PointerEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(m), a = P(e0 as PointerEvent); let d = a, moved = false;
          const mv = (e: PointerEvent) => { d = P(e); if (Math.hypot(d.x - a.x, d.y - a.y) > 6) moved = true; if (moved) g.setAttribute('transform', `translate(${d.x - a.x} ${d.y - a.y})`); };
          const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!moved) return; const eat = (e: Event) => e.stopPropagation(); addEventListener('click', eat, true); setTimeout(() => { removeEventListener('click', eat, true); const i = o.slots.findIndex((q, j) => !put[j] && Math.hypot(q.x - d.x, q.y - d.y) < 62); i >= 0 ? drop(i, k) : paint(); }); };
          addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
        });
        v.append(g);
      });
      box.replaceChildren(v);
    };
    paint(); c.solve = () => o.slots.forEach((q, i) => drop(i, o.parts.findIndex((p, k) => p.id === q.id && !used.has(k))));
  };
}
/** Tap the cards in the right order. Items are given in the correct order; mix is how they are shown. */
export function order(o: { items: T[]; mix: number[]; ok: T; no: T }) {
  return (c: Ctx) => {
    let n = 0; const track = h('ol', { class: 'track' }), pool = h('div', { class: 'gbar' }); c.el.append(track, pool);
    const paint = () => track.replaceChildren(...o.items.map((x, i) => h('li', { class: i < n ? 'in' : '' }, i < n ? c.t(x) : '')));
    const bs = o.mix.map((i) => button(c.t(o.items[i]), () => go(i), { dir: 'auto' }));
    const go = (i: number) => { const b = bs[o.mix.indexOf(i)]; if (i !== n) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 600); return c.say(o.no, true); } b.hidden = true; n++; paint(); if (n === o.items.length) c.win(o.ok); };
    pool.append(...bs); paint(); c.solve = () => o.items.forEach((_, i) => go(i));
  };
}
/** One slider that drives a drawing. */
export function slide(o: { h?: number; name: T; min: number; max: number; start: number; step?: number; draw: (v: number, c: Ctx) => Kid[]; goal: (v: number) => boolean; ok: T; to: number; note?: (v: number) => T }) {
  return (c: Ctx) => {
    const box = h('div'); c.el.append(box);
    const r = h('input', { type: 'range', min: o.min, max: o.max, step: o.step ?? 1, value: o.start, oninput: () => { paint(); const v = Number(r.value); if (o.note && !c.won()) c.say(o.note(v)); if (o.goal(v) && !c.won()) c.win(o.ok); } });
    const paint = () => box.replaceChildren(s('svg', { viewBox: `0 0 ${W} ${o.h ?? 280}`, class: 'board' }, ...(o.draw(Number(r.value), c).filter(Boolean) as Node[])));
    bar(c, h('label', {}, c.t(o.name), r)); paint(); c.solve = () => { r.value = String(o.to); r.dispatchEvent(new Event('input')); };
  };
}
/** An animation the learner starts, and can replay. */
export function watch(o: { h?: number; go: T; draw: (c: Ctx) => Kid[]; run: (v: SVGElement, c: Ctx) => Promise<void>; ok: T }) {
  return (c: Ctx) => {
    const box = h('div'); c.el.append(box); let busy = false;
    const paint = () => { const v = s('svg', { viewBox: `0 0 ${W} ${o.h ?? 280}`, class: 'board' }, ...(o.draw(c).filter(Boolean) as Node[])); box.replaceChildren(v); return v; };
    const go = async () => { if (busy) return; busy = true; b.disabled = true; await o.run(paint(), c); busy = false; b.disabled = false; b.textContent = c.t(['Watch again', 'شوفها تاني']); if (c.alive() && !c.won()) c.win(o.ok); };
    const b = button(c.t(o.go), go, { class: 'btn primary' }); paint(); bar(c, b); c.solve = go;
  };
}
/** Buttons that each show something; done when all have been seen. */
export function explore(o: { h?: number; tabs: T[]; draw: (i: number, c: Ctx) => Kid[]; ok: T }) {
  return (c: Ctx) => {
    const box = h('div'), seen = new Set<number>(); c.el.append(box);
    const show = (i: number) => { if (i >= 0) seen.add(i); bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); box.replaceChildren(s('svg', { viewBox: `0 0 ${W} ${o.h ?? 260}`, class: 'board' }, ...(o.draw(i, c).filter(Boolean) as Node[]))); if (seen.size === o.tabs.length && !c.won()) c.win(o.ok); };
    const bs = o.tabs.map((x, i) => button(c.t(x), () => show(i), { dir: 'auto' })); bar(c, ...bs); show(-1); c.solve = () => o.tabs.forEach((_, i) => show(i));
  };
}
export { h, s, bin, still };

/* ---------- code scenes ---------- */
type Src = string | T;
const pickSrc = (c: Ctx, x: Src) => (typeof x === 'string' ? x : x[c.l]);
const noteT = (x: string): T => [x, x];
/** Step through a program line by line. */
export function trace(o: { src: Src; heap?: boolean; ok: T }) {
  return (c: Ctx) => {
    const t = tracer(c.l, pickSrc(c, o.src), { heap: o.heap, note: (x, bad) => c.say(noteT(x), bad) }), n = t.trace.snaps.length; c.el.append(t.el);
    const step = () => { if (t.at() >= n - 1) return; t.go(t.at() + 1); nx.disabled = t.at() >= n - 1; bk.disabled = false; if (t.at() === n - 1) c.win(o.ok); };
    const nx = button(c.t(['Next line', 'السطر الجاي']), step, { class: 'btn primary' }), bk = button(c.t(['Back', 'ارجع سطر']), () => { t.go(t.at() - 1); nx.disabled = false; bk.disabled = t.at() < 0; }, { disabled: true });
    bar(c, bk, nx); c.solve = () => { for (let i = 0; i < n; i++) step(); };
  };
}
/** Read the code, predict, then watch it run. */
export function guess(o: { src: Src; heap?: boolean; ask: T; opts: T[]; a: number; ok: T; no: T }) {
  return (c: Ctx) => {
    const t = tracer(c.l, pickSrc(c, o.src), { heap: o.heap, note: (x, bad) => c.say(noteT(x), bad) }); c.el.append(t.el, h('p', { class: 'ask' }, c.t(o.ask))); let busy = false;
    const pick = async (i: number) => { if (busy || c.won()) return; bs[i].classList.add(i === o.a ? 'yes' : 'no'); if (i !== o.a) return c.say(o.no, true); busy = true; bs.forEach((b) => { b.disabled = true; }); const n = t.trace.snaps.length, ms = Math.max(90, Math.min(750, 6500 / n)); for (let k = 0; k < n && c.alive(); k++) { t.go(k); await wait(ms); } if (c.alive()) c.win(o.ok); };
    const bs = o.opts.map((x, i) => button(c.t(x), () => pick(i), { dir: 'auto' })); bar(c, ...bs); c.solve = () => pick(o.a);
  };
}
/** Choose what goes into the blank (___). The program really runs with each choice. */
export function fill(o: { src: Src; opts: string[]; goal: string; ok: T; no: T; heap?: boolean }) {
  return (c: Ctx) => {
    const src = pickSrc(c, o.src), box = h('div'); c.el.append(box);
    const paint = (x?: string) => { const t = tracer(c.l, src.replace('___', x ?? '___'.replace(/_/g, '▢')).replace(/▢+/, x === undefined ? 'BLANK' : '$&'), { heap: o.heap }); if (x !== undefined) t.go(t.trace.snaps.length - 1); box.replaceChildren(t.el); if (x === undefined) t.code.querySelectorAll('code').forEach((e) => { e.innerHTML = e.innerHTML.replace('BLANK', '<span class="blank">?</span>'); }); return t.trace; };
    const pick = (i: number) => { if (c.won()) return; const r = paint(o.opts[i]); const good = !r.error && r.out.join('|') === o.goal; bs[i].classList.add(good ? 'yes' : 'no'); if (good) c.win(o.ok); else c.say(r.error ? r.error.msg : o.no, true); };
    const bs = o.opts.map((x, i) => button(x, () => pick(i), { dir: 'ltr', class: 'btn mono' })); paint(); bar(c, ...bs); c.solve = () => { for (let i = 0; i < o.opts.length; i++) pick(i); };
  };
}
/** Find the line with the mistake. */
export function bug(o: { src: Src; line: number; ok: T; no: T; heap?: boolean }) {
  return (c: Ctx) => {
    const src = pickSrc(c, o.src), r = run(src); const pick = (n: number) => { if (c.won()) return; mark(v, n, n === o.line ? 'at' : 'bad'); if (n === o.line) c.win(o.ok); else c.say(o.no, true); };
    const v = codeView(src, pick); c.el.append(h('div', { class: 'tr' }, v, h('div', { class: 'side' }, screen(c.l, r.error ? [...r.out, `✕ ${r.error.msg[c.l]}`] : r.out)))); c.solve = () => pick(o.line);
  };
}
/** Put lines of code in order; the finished program then runs. */
export function lines(o: { src: string; mix: number[]; ok: T; no: T }) {
  return (c: Ctx) => {
    const L = o.src.split('\n'); let n = 0; const box = h('div'), pool = h('div', { class: 'gbar col' }); c.el.append(box, pool);
    const paint = () => box.replaceChildren(h('div', { class: 'tr' }, codeView(L.map((x, i) => (i < n ? x : ' ')).join('\n')), h('div', { class: 'side' }, screen(c.l, n === L.length ? run(o.src).out : []))));
    const go = (i: number) => { if (L[i] !== L[n]) { bs[o.mix.indexOf(i)].classList.add('no'); setTimeout(() => bs[o.mix.indexOf(i)].classList.remove('no'), 600); return c.say(o.no, true); } bs[o.mix.indexOf(i)].hidden = true; n++; paint(); if (n === L.length) c.win(o.ok); };
    const bs = o.mix.map((i) => button(L[i].trim(), () => go(i), { dir: 'ltr', class: 'btn mono' })); pool.append(...bs); paint(); c.solve = () => L.forEach((_, i) => go(i));
  };
}
/** A picture story: each press shows the next frame and says what happened. */
export function tour(o: { h: number; n: number; draw: (i: number, c: Ctx) => Kid[]; says: T[]; ok: T; go?: T }) {
  return (c: Ctx) => {
    let i = 0; const box = h('div'); c.el.append(box); const paint = () => box.replaceChildren(s('svg', { viewBox: `0 0 ${W} ${o.h}`, class: 'board' }, ...(o.draw(i, c).filter(Boolean) as Node[])));
    const go = () => { if (i >= o.n - 1) { i = -1; b.textContent = c.t(o.go ?? NEXT); } i++; paint(); if (i === o.n - 1) { b.textContent = c.t(['From the start', 'من الأول']); if (!c.won()) c.win(o.ok); } else if (i) c.say(o.says[i - 1]); };
    const NEXT: T = ['Next', 'كمّل'], b = button(c.t(o.go ?? NEXT), go, { class: 'btn primary' }); paint(); bar(c, b); c.solve = () => { for (let k = 0; k < o.n - 1; k++) go(); };
  };
}
/** A plain labelled box. */
export const tile = (x: number, y: number, w: number, hh: number, t: string | number, cls = '', size = 18, tc = 'm') => s('g', {}, s('rect', { x: x - w / 2, y: y - hh / 2, width: w, height: hh, rx: 6, class: `box ${cls}` }), label(x, y + size * 0.35, t, tc, size));
/** Lines of code inside a drawing. «…» marks the part to highlight. */
export const listing = (x: number, y: number, src: string, size = 19, gap = 1.6) => s('g', {}, ...src.split('\n').map((ln, i) => s('text', { x, y: y + i * size * gap, class: 'listing', direction: 'ltr', style: `font-size:${size}px` }, ...ln.split(/(«[^»]*»)/).filter(Boolean).map((p) => s('tspan', { class: p[0] === '«' ? 'hl' : '' }, p.replace(/[«»]/g, ''))))));
