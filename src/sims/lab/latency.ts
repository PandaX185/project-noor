import { h, choice, type Mount } from '../dom';
// Order-of-magnitude figures for a current desktop machine; the lesson says so.
const D: [Record<string, string>, number][] = [[{ en: 'Register', ar: 'Register' }, 0.3], [{ en: 'L1 cache', ar: 'L1 cache' }, 1], [{ en: 'L2 cache', ar: 'L2 cache' }, 4], [{ en: 'L3 cache', ar: 'L3 cache' }, 15], [{ en: 'RAM', ar: 'RAM' }, 80], [{ en: 'SSD read', ar: 'قراية من SSD' }, 80000], [{ en: 'Hard disk read', ar: 'قراية من Hard Disk' }, 8000000]];
const fmt = (n: number, l: string) => { const u = l === 'ar' ? ['ثانية', 'دقيقة', 'ساعة', 'يوم', 'سنة'] : ['seconds', 'minutes', 'hours', 'days', 'years'], v = [1, 60, 3600, 86400, 31557600]; let k = 0; while (k < 4 && n >= v[k + 1]) k++; const x = n / v[k]; return `${x < 10 ? Math.round(x * 10) / 10 : Math.round(x)} ${u[k]}`; };
const S = { en: { a: 'Real time', b: 'If one L1 read took a second', note: 'Each step in bar length is ten times longer.' }, ar: { a: 'الوقت الحقيقي', b: 'لو قراية L1 بثانية', note: 'كل درجة زيادة في طول العمود معناها عشر أضعاف الوقت.' } };
const mount: Mount = (el, lang) => {
  const w = S[lang], box = h('div'); let hum = false;
  const ns = (n: number) => (n < 1000 ? `${n} ns` : n < 1e6 ? `${n / 1000} µs` : `${n / 1e6} ms`);
  const draw = () => box.replaceChildren(...D.map(([t, n]) => h('div', { style: 'margin-bottom:11px' }, h('div', { style: 'display:flex;justify-content:space-between;gap:12px' }, h('span', {}, t[lang]), h('b', { class: hum ? '' : 'ltr' }, hum ? fmt(n, lang) : ns(n))), h('div', { style: `height:13px;background:var(--accent);width:${((Math.log10(n) + 1) / 8) * 100}%` }))));
  el.append(choice<boolean>([[false, w.a], [true, w.b]], false, (v) => { hum = v; draw(); }), box, h('p', { class: 'muted', style: 'margin:0' }, w.note)); draw();
};
export default mount;
