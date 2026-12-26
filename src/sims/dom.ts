export type L = 'en' | 'ar';
export type Mount = (el: HTMLElement, lang: L, opts: any) => void;
type Kid = Node | string | number | null | undefined | false;
type Attrs = Record<string, any>;
function fill(e: Element, a: Attrs, kids: Kid[]) {
  for (const [k, v] of Object.entries(a)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, String(v));
  }
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false).map((k) => (k instanceof Node ? k : String(k))));
  return e;
}
export const h = <K extends keyof HTMLElementTagNameMap>(t: K, a: Attrs = {}, ...kids: Kid[]) => fill(document.createElement(t), a, kids) as HTMLElementTagNameMap[K];
export const s = (t: string, a: Attrs = {}, ...kids: Kid[]) => fill(document.createElementNS('http://www.w3.org/2000/svg', t), a, kids) as SVGElement;
export const svg = (w: number, hgt: number, label: string, ...kids: Kid[]) => s('svg', { viewBox: `0 0 ${w} ${hgt}`, role: 'img', 'aria-label': label }, ...kids);
/** Drawings are left-to-right, so Arabic text inside them needs its own direction. */
export const rtl = (t: string | number) => (/[\u0600-\u06ff]/.test(String(t)) ? `\u2067${t}\u2069` : t);
export const txt = (x: number, y: number, t: string | number, a: Attrs = {}) => s('text', { x, y, 'text-anchor': 'middle', ...a }, rtl(t));
export const wire = (d: string, on = false, flow = true) => s('path', { d, class: `wire${on ? ' on' : ''}${on && flow ? ' flow' : ''}` });
export const btn = (label: string, onclick: () => void, a: Attrs = {}) => h('button', { type: 'button', onclick, ...a }, label);
export const row = (...k: Kid[]) => h('div', { class: 'row' }, ...k);
export const say = () => h('p', { class: 'say', 'aria-live': 'polite' });
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
export const bin = (n: number, w = 8) => (n >>> 0).toString(2).padStart(w, '0').slice(-w);
export const hex = (n: number, w = 2) => (n >>> 0).toString(16).toUpperCase().padStart(w, '0').slice(-w);
/** A row of buttons where exactly one is pressed. */
export function choice<T>(items: [T, string][], start: T, pick: (v: T) => void) {
  const bs = items.map(([v, label]) => btn(label, () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', String(items[i][0] === v))); pick(v); }, { 'aria-pressed': String(v === start) }));
  return row(...bs);
}
/** Play/pause around a step function. step() returns false when there is nothing left. */
export function player(lang: L, step: () => boolean, ms: number) {
  const words = { en: ['Play', 'Pause'], ar: ['شغّل', 'وقّف'] }[lang];
  let timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; b.textContent = words[0]; };
  const b = btn(words[0], () => {
    if (timer) return stop();
    if (!step()) return;
    b.textContent = words[1];
    timer = window.setInterval(() => { if (!step()) stop(); }, ms);
  });
  return { button: b, stop };
}
