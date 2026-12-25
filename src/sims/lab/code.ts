import { h, btn, say, choice, player, type Mount } from '../dom';
import { run } from '../mini';
import { tracer, words, type Tracer } from '../tracer';
// opts: { programs: { name, src }[], heap?, edit? }. Run a small program line by line, forwards and backwards.
const S = { en: { n: 'Next line', b: 'Back', e: 'Run to the end', z: 'Start again', ed: 'Edit the code', use: 'Use this code', at: 'Line' }, ar: { n: 'السطر الجاي', b: 'ارجع', e: 'نفّذ للآخر', z: 'من الأول', ed: 'عدّل الكود', use: 'استخدم الكود ده', at: 'سطر' } };
const mount: Mount = (el, lang, o) => {
  const w = S[lang], l = lang === 'ar' ? 1 : 0; let src: string = o.programs[0].src, t: Tracer; const box = h('div'), out = say(), area = h('textarea', { class: 'codein', dir: 'ltr', spellcheck: 'false', 'aria-label': w.ed, hidden: true });
  const nx = btn(w.n, () => { p.stop(); step(); }), bk = btn(w.b, () => { p.stop(); t.go(t.at() - 1); ctl(); }), end = btn(w.e, () => { p.stop(); t.go(t.trace.snaps.length - 1); ctl(); }), zero = btn(w.z, () => { p.stop(); load(); });
  const step = () => { if (t.at() >= t.trace.snaps.length - 1) return false; t.go(t.at() + 1); ctl(); return t.at() < t.trace.snaps.length - 1; };
  const ctl = () => { const last = t.at() >= t.trace.snaps.length - 1; nx.disabled = end.disabled = last; bk.disabled = t.at() < 0; if (t.at() < 0) out.textContent = ''; else if (last && !t.trace.error) out.textContent += ` ${words.end[l]}`; };
  const load = () => { t = tracer(l, src, { heap: o.heap, note: (x, bad) => { out.textContent = x; out.classList.toggle('bad', bad); } }); box.replaceChildren(t.el); out.classList.remove('bad'); ctl(); };
  const p = player(lang, step, o.ms ?? 900);
  const ed = btn(w.ed, () => { p.stop(); if (area.hidden) { area.value = src; area.rows = Math.max(6, src.split('\n').length + 1); area.hidden = false; box.hidden = true; ed.textContent = w.use; return; } const r = run(area.value); if (r.error && !r.snaps.length) { out.textContent = `${w.at} ${r.error.line}: ${r.error.msg[l]}`; out.classList.add('bad'); return; } src = area.value; close(); load(); });
  const close = () => { area.hidden = true; box.hidden = false; ed.textContent = w.ed; };
  if (o.programs.length > 1) el.append(choice(o.programs.map((x: any, i: number) => [i, x.name] as [number, string]), 0, (i: number) => { p.stop(); src = o.programs[i].src; close(); load(); }));
  el.append(box, area, out, h('div', { class: 'row' }, nx, bk, p.button, end, zero, o.edit !== false && ed)); load();
};
export default mount;
