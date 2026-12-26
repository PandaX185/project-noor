// Things that happen on every page: the flame chip, Nour's nudges and cheers, the Ctrl+K palette and the install worker.
import { streak, level, touch, wasNudged, setNudged } from './stats';
import { celebrate } from './celebrate';

const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
const T = {
  en: {
    lapsed: (n: number) => `Your ${n}-day streak went to sleep. Five minutes today and we start a new one.`,
    evening: (n: number) => `Day ${n + 1} is waiting. One small lesson keeps the flame alive.`,
    miles: (n: number) => `${n} days in a row! That is a real habit now.`,
    lv: (n: number) => `Lv ${n}`, close: 'Close',
  },
  ar: {
    lapsed: (n: number) => `السلسلة بتاعتك (${n} يوم) نامت. خمس دقايق النهارده ونبدأ واحدة جديدة.`,
    evening: (n: number) => `اليوم ${n + 1} مستنيك. درس صغير يخلّي الشعلة منوّرة.`,
    miles: (n: number) => `${n} يوم ورا بعض! دي بقت عادة بجد.`,
    lv: (n: number) => `مستوى ${n}`, close: 'اقفل',
  },
}[lang];

/** A small speech bubble from Nour that sits in the corner for a few seconds. */
window.addEventListener('nour:toast', (e) => { const d = (e as CustomEvent).detail as { text: string; mood?: string; ms?: number }; if (d?.text) toast(d.text, d.mood, d.ms); });
export function toast(text: string, mood = 'happy', ms = 9000) {
  document.querySelector('.toast')?.remove();
  const box = document.createElement('div'); box.className = 'toast'; box.setAttribute('role', 'status');
  const tpl = document.getElementById('nt') as HTMLTemplateElement | null;
  const bot = tpl?.content.firstElementChild?.cloneNode(true) as SVGElement | undefined;
  const p = document.createElement('p'); p.textContent = text;
  const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', T.close);
  if (bot) box.append(bot); box.append(p, x); document.body.append(box);
  requestAnimationFrame(() => box.classList.add('on'));
  const bye = () => { box.classList.remove('on'); setTimeout(() => box.remove(), 400); };
  x.addEventListener('click', bye); setTimeout(bye, ms);
  window.dispatchEvent(new CustomEvent('nour:feel', { detail: { mood, ms: 2500 } }));
}

function chip() {
  const s = streak(), l = level(), el = document.getElementById('chip');
  if (!el) return;
  document.getElementById('chip-n')!.textContent = String(s.n);
  document.getElementById('chip-l')!.textContent = T.lv(l.n);
  el.classList.toggle('lit', s.today); el.classList.toggle('dim', s.n === 0);
}

export function shell() {
  chip();
  addEventListener('storage', chip);
  const h = new Date().getHours(), s = streak();
  document.documentElement.dataset.night = h >= 23 || h < 5 ? '1' : '';
  document.documentElement.dataset.hot = s.n >= 7 ? '1' : '';
  // A gentle nudge, at most once a day.
  if (!wasNudged() && s.any) {
    if (s.gap > 1 && s.before >= 2) { setNudged(); setTimeout(() => toast(T.lapsed(s.before), 'oops'), 1800); }
    else if (s.gap === 1 && s.n >= 1 && h >= 17) { setNudged(); setTimeout(() => toast(T.evening(s.n), 'curious'), 2500); }
  }
  addEventListener('nour:streak', (e) => {
    chip(); const n = (e as CustomEvent).detail.n;
    if ([3, 7, 14, 30, 50, 100, 365].includes(n)) { const c = document.getElementById('chip')!.getBoundingClientRect(); setTimeout(() => { celebrate(c.left + c.width / 2, c.bottom); toast(T.miles(n), 'cheer'); }, 900); }
  });
  // Command palette: Ctrl/Cmd+K, "/" outside text fields, or the search button.
  let pal: Promise<typeof import('./palette')> | undefined;
  const open = () => { pal ??= import('./palette'); pal.then((m) => m.openPalette()); };
  addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement, typing = /^(input|textarea|select)$/i.test(t.tagName) || t.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); }
  });
  document.getElementById('pal-open')?.addEventListener('click', open);
  (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1500)))(() => { pal ??= import('./palette'); });
  // Install as an app: the worker keeps pages you have opened, so they still load if the connection drops.
  if ('serviceWorker' in navigator && import.meta.env.DEV) {
    // While developing, a worker would serve stale files: remove any left from an earlier visit.
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
    caches?.keys().then((ks) => ks.filter((k) => k.startsWith('nour-')).forEach((k) => caches.delete(k))).catch(() => {});
  } else if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const b = import.meta.env.BASE_URL.replace(/\/$/, '');
    navigator.serviceWorker.register(`${b}/sw.js`, { scope: `${b}/` }).catch(() => {});
  }
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); (window as any).__install = e; window.dispatchEvent(new Event('nour:installable')); });
}
export { touch };
