// The Ctrl+K palette: type a few letters and jump to a lesson, a term, an Arena problem, a page or a setting.
import { exportFile } from './progress';
const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
interface Item { k: string; t: string; s: string; u?: string; w?: string; run?: () => void }
const W = {
  en: { lesson: 'Lesson', term: 'Term', arena: 'Arena', page: 'Page', act: 'Action', ph: 'Search lessons, terms, challenges, settings…', keys: '↑ ↓ move · Enter open · Esc close', none: 'Nothing found. Press Enter to search the full text.', full: 'Search the full text for', recent: 'Where you stopped', hint: 'Try “cache”, “sql”, “dark” or “git”' },
  ar: { lesson: 'درس', term: 'مصطلح', arena: 'ساحة', page: 'صفحة', act: 'إجراء', ph: 'دوّر على درس أو مصطلح أو تحدّي أو إعداد…', keys: '↑ ↓ تحرّك · Enter افتح · Esc اقفل', none: 'مفيش نتايج. دوس Enter تدوّر في النص كله.', full: 'دوّر في النص كله على', recent: 'المكان اللي وقفت عنده', hint: 'جرّب «cache» أو «sql» أو «dark» أو «git»' },
}[lang];
const tr = (en: string, ar: string) => (lang === 'ar' ? ar : en);
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Lower-case, and treat Arabic letter variants and accents as the same letter. */
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0300-\u036F]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

const actions = (): Item[] => [
  { k: 'act', t: tr('Switch day and night', 'بدّل بين النهار والليل'), s: 'theme dark light day night', run: () => document.getElementById('theme')?.click() },
  { k: 'act', t: tr('Reduce motion on or off', 'شغّل أو اقفل الحركة الأقل'), s: 'calm motion animation', run: () => document.getElementById('calm')?.click() },
  { k: 'act', t: tr('Download your progress', 'نزّل تقدّمك'), s: 'export backup save', run: () => exportFile() },
  { k: 'act', t: tr('Switch to Arabic', 'غيّر للإنجليزي'), s: 'language arabic english عربي', run: () => { location.href = document.querySelector<HTMLAnchorElement>('a.tool[hreflang]')?.href ?? location.href; } },
  { k: 'act', t: tr('Open your journey: streak, level, certificates', 'افتح رحلتك: السلسلة والمستوى والشهادات'), s: 'streak xp level certificate badge', u: `${base}/${lang}/journey/` },
  { k: 'act', t: tr('Install Nour as an app', 'ثبّت نور كتطبيق'), s: 'pwa install app home screen', u: `${base}/${lang}/journey/#offline` },
];

let data: Item[] | undefined, dlg: HTMLDialogElement, q: HTMLInputElement, list: HTMLUListElement, shown: Item[] = [], at = 0, wired = false;
async function load() {
  if (data) return data;
  try { const r = await fetch(dlg.dataset.src!); data = (await r.json()) as Item[]; } catch { data = []; }
  data = [...actions(), ...data]; for (const i of data) (i as any).h = norm(`${i.t} ${i.s} ${i.w ?? ''}`), (i as any).n = norm(i.t); return data;
}
const sub = (hay: string, needle: string) => { let i = 0; for (const c of hay) if (c === needle[i] && ++i === needle.length) return true; return false; };
function score(i: any, toks: string[]) {
  let s = 0;
  for (const tk of toks) {
    if (i.n === tk) s += 100; else if (i.n.startsWith(tk)) s += 60; else if (i.n.split(/[\s\-_/]+/).some((w: string) => w.startsWith(tk))) s += 45; else if (i.n.includes(tk)) s += 30; else if (i.h.includes(tk)) s += 12; else if (tk.length > 2 && sub(i.n, tk)) s += 4; else return 0;
  }
  return s + (i.k === 'lesson' ? 2 : 0);
}
function draw() {
  list.replaceChildren();
  shown.forEach((it, n) => {
    const li = document.createElement('li'); li.role = 'option'; li.id = `pal-${n}`; li.setAttribute('aria-selected', String(n === at));
    const tag = document.createElement('small'); tag.textContent = (W as any)[it.k] ?? it.k;
    const b = document.createElement('b'); b.textContent = it.t;
    const sp = document.createElement('span'); sp.textContent = it.k === 'act' || it.k === 'term' ? (it.k === 'term' ? it.s : '') : it.s;
    li.append(tag, b, sp); li.addEventListener('click', () => go(n)); li.addEventListener('pointermove', () => { if (at !== n) { at = n; mark(); } });
    list.append(li);
  });
  if (!shown.length) { const li = document.createElement('li'); li.className = 'none'; li.textContent = W.none; list.append(li); }
  q.setAttribute('aria-activedescendant', shown.length ? `pal-${at}` : '');
}
const mark = () => { list.querySelectorAll('li').forEach((li, n) => li.setAttribute('aria-selected', String(n === at))); list.children[at]?.scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', `pal-${at}`); };
async function update() {
  const all = await load(), term = norm(q.value.trim()), toks = term.split(/\s+/).filter(Boolean);
  if (!toks.length) {
    const last = localStorage.getItem('nour:last'), here = last ? all.find((i) => i.k === 'lesson' && i.u?.endsWith(`/${last}/`)) : undefined;
    shown = [...(here ? [{ ...here, k: 'lesson', s: W.recent }] : []), ...all.filter((i) => i.k === 'act').slice(0, 6), ...all.filter((i) => i.k === 'page').slice(-8)];
  } else {
    shown = all.map((i) => [i, score(i, toks)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([i]) => i);
  }
  at = 0; draw();
}
function go(n: number) {
  const it = shown[n];
  if (!it) { if (q.value.trim()) location.href = `${base}/${lang}/search/?q=${encodeURIComponent(q.value.trim())}`; return; }
  dlg.close(); if (it.run) it.run(); else if (it.u) location.href = it.u;
}
export function openPalette() {
  dlg ??= document.getElementById('pal') as HTMLDialogElement; if (!dlg) return;
  if (!wired) {
    wired = true; q = document.getElementById('pal-q') as HTMLInputElement; list = document.getElementById('pal-list') as HTMLUListElement;
    q.placeholder = W.ph; document.getElementById('pal-keys')!.textContent = W.keys;
    q.addEventListener('input', update);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); at = Math.min(shown.length - 1, at + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(0, at - 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(at); }
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }
  if (dlg.open) { dlg.close(); return; }
  q.value = ''; dlg.showModal(); q.focus(); update();
}
