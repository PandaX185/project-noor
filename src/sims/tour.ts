// Nour's field tour: dims the site and lights one real part at a time, with small hands-on tasks.
import { pick, tourSteps, tourText } from '../data/tour';
import { t } from '../data/ui';
import { robot } from '../data/robot';
import { feel, talk } from './nour';

export interface TourLinks { home: string; first: string; arena: string; paths: string; journey: string }
const KEY = 'nour:tour', PAUSE = 'nour:tour-pause', GO = 'nour:tour-go';
let root: HTMLElement | null = null;
let i = 0, lang = 'en', links: TourLinks;
let stepCleanup: (() => void)[] = [], globalCleanup: (() => void)[] = [];
let advanceTimer = 0, scrollTimer = 0, frame = 0, nudgeTimer = 0;
let target: Element | null = null;

const calm = () => document.documentElement.classList.contains('calm');
const L = (b: { en: string; ar: string }) => pick(b, lang);
const U = () => t(lang === 'ar' ? 'ar' : 'en');
const clearStep = () => { stepCleanup.forEach((f) => f()); stepCleanup = []; clearTimeout(advanceTimer); };
const clearGlobal = () => { globalCleanup.forEach((f) => f()); globalCleanup = []; };
const on = <E extends Event = Event>(el: EventTarget | null, ev: string, fn: (e: E) => void, opts?: AddEventListenerOptions) => {
  if (!el) return;
  const handler = fn as EventListener;
  el.addEventListener(ev, handler, opts);
  stepCleanup.push(() => el.removeEventListener(ev, handler, opts));
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// Every part the tour points at lives on the home page, so it only ever runs there.
const onHome = (ls: TourLinks) => location.pathname.replace(/index\.html$/, '') === new URL(ls.home, location.href).pathname;

/** Open automatically once, on a first visit to the home page. Also opens if a replay sent the learner home. */
export function maybeTour(l: string, ls: TourLinks) {
  if (!onHome(ls)) return;
  if (sessionStorage.getItem(GO)) { sessionStorage.removeItem(GO); setTimeout(() => openTour(l, ls), 400); return; }
  if (localStorage.getItem(KEY) || sessionStorage.getItem(PAUSE)) return;
  setTimeout(() => { if (!localStorage.getItem(KEY) && !sessionStorage.getItem(PAUSE)) openTour(l, ls); }, 900);
}

export function openTour(l: string, ls: TourLinks) {
  if (!onHome(ls)) { sessionStorage.setItem(GO, '1'); location.assign(ls.home); return; }
  closeTour(false);
  scrollTo(0, 0);
  lang = l === 'ar' ? 'ar' : 'en'; links = ls; i = 0;
  root = document.createElement('div');
  root.className = 'tour';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', L(tourText.title));
  root.innerHTML = `<div class="tp tp-top"></div><div class="tp tp-bot"></div><div class="tp tp-left"></div><div class="tp tp-right"></div><div class="tlens" aria-hidden="true"><i></i><b class="c1"></b><b class="c2"></b><b class="c3"></b><b class="c4"></b></div><div class="tour-card" tabindex="-1"></div>`;
  document.body.append(root);
  target = null;
  document.documentElement.classList.add('touring');
  const bind = <E extends Event = Event>(el: EventTarget | null, ev: string, fn: (e: E) => void, opts?: boolean | AddEventListenerOptions) => {
    if (!el) return;
    const handler = fn as EventListener;
    el.addEventListener(ev, handler, opts);
    globalCleanup.push(() => el.removeEventListener(ev, handler, opts));
  };
  bind<KeyboardEvent>(document, 'keydown', keys);
  bind<MouseEvent>(document, 'click', blockNav, true);
  bind(window, 'resize', reposition);
  bind(window, 'scroll', reposition, { passive: true });
  bind(window, 'pagehide', () => { if (!localStorage.getItem(KEY)) sessionStorage.setItem(PAUSE, '1'); });
  render();
}

/** Keep the tour on screen while the learner clicks things outside the field note. */
function blockNav(e: MouseEvent) {
  if (!root) return;
  const el = e.target as Element | null;
  if (!el || el.closest('.tour-card')) return;
  if (!el.closest('a[href], #tour-open, #tour-menu, #tour-foot')) return;
  e.preventDefault(); e.stopPropagation();
  const nudge = root.querySelector<HTMLElement>('#tn');
  if (nudge) {
    nudge.hidden = false;
    clearTimeout(nudgeTimer);
    nudgeTimer = window.setTimeout(() => { nudge.hidden = true; }, 2800);
  }
}

export function closeTour(remember = true) {
  if (remember) { localStorage.setItem(KEY, '1'); sessionStorage.removeItem(PAUSE); }
  clearStep(); clearGlobal();
  clearTimeout(scrollTimer); clearTimeout(nudgeTimer); cancelAnimationFrame(frame);
  target?.classList.remove('tour-lit');
  root?.remove(); root = null; target = null;
  document.documentElement.classList.remove('touring');
}

function keys(e: KeyboardEvent) {
  if (!root) return;
  if (document.getElementById('pal')?.hasAttribute('open')) return;
  if (e.key === 'Escape') { e.preventDefault(); closeTour(true); return; }
  const nextKey = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
  const backKey = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
  if (e.key === nextKey) { e.preventDefault(); go(i + 1); }
  else if (e.key === backKey) { e.preventDefault(); go(i - 1); }
}

function go(n: number) {
  if (n < 0 || n >= tourSteps.length) { if (n >= tourSteps.length) closeTour(true); return; }
  clearStep();
  clearTimeout(scrollTimer);
  target?.classList.remove('tour-lit');
  i = n;
  render();
}

function render() {
  if (!root) return;
  const s = tourSteps[i], card = root.querySelector<HTMLElement>('.tour-card')!;
  const u = U();
  const find = (sel?: string) => {
    if (!sel) return null;
    const e = document.querySelector(sel);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width > 4 && r.height > 4 ? e : null;
  };
  target = s.finish ? null : (find(s.target) ?? find(s.fallback) ?? find('.top') ?? document.querySelector('main'));
  const progress = tourSteps.map((_, k) => `<i class="${k < i ? 'past' : k === i ? 'now' : ''}"></i>`).join('');
  const map = s.map ? `<div class="tour-map">${tourText.map.map((m, k) => `<button type="button" data-m="${k}" class="${k === 0 ? 'on' : ''}">${esc(u[m.key as keyof typeof u] as string)}</button>`).join('')}</div><p class="tour-map-about" aria-live="polite">${esc(L(tourText.map[0].about))}</p>` : '';
  const dest = s.finish ? `<div class="tour-dest">${tourText.destinations.map((d) => `<a class="btn" href="${esc(links[d.key as keyof TourLinks])}">${esc(L(d.label))}</a>`).join('')}</div>` : '';
  const quiet = s.quiet ? `<button type="button" class="tour-quiet" id="tq">${calm() ? esc(L(tourText.quietOn)) : esc(L(tourText.quiet))}</button>` : '';
  const task = s.task ? `<p class="tour-task" id="tt" role="status"><span class="pip"></span><span>${esc(L(s.task.prompt))}</span></p>` : '';
  card.innerHTML = `<div class="tour-top"><div class="tour-face">${robot('', 'happy', '')}</div><div class="tour-meta"><small>${esc(L(s.sector))}</small><div class="tour-dots" aria-hidden="true">${progress}</div></div><button type="button" class="tour-x" id="tx" aria-label="${esc(L(tourText.skip))}">×</button></div>
    <h2>${esc(L(s.title))}</h2><p class="tour-body" aria-live="polite">${esc(L(s.body))}</p>
    ${task}${map}${dest}${quiet}
    <p class="tour-nudge" id="tn" role="status" hidden>${esc(L(tourText.hold))}</p>
    <div class="tour-foot"><button type="button" class="btn ghost" id="tskip">${esc(L(tourText.skip))}</button><span dir="ltr">${i + 1} / ${tourSteps.length}</span>${i > 0 ? `<button type="button" class="btn" id="tback">${esc(L(tourText.back))}</button>` : ''}<button type="button" class="btn primary" id="tnext">${esc(L(s.finish ? tourText.doneBtn : tourText.next))}</button></div>`;
  const face = card.querySelector<SVGElement>('.tour-face svg.rb')!;
  on(card.querySelector('#tx'), 'click', () => closeTour(true));
  on(card.querySelector('#tskip'), 'click', () => closeTour(true));
  on(card.querySelector('#tnext'), 'click', () => go(i + 1));
  on(card.querySelector('#tback'), 'click', () => go(i - 1));
  feel(face, 'curious', 1000); talk(face, 900);
  if (quiet) {
    const q = card.querySelector<HTMLButtonElement>('#tq')!;
    if (calm()) q.disabled = true;
    else on(q, 'click', () => { document.documentElement.classList.add('calm'); localStorage.setItem('nour:calm', '1'); q.disabled = true; q.textContent = L(tourText.quietOn); });
  }
  if (map) {
    const about = card.querySelector<HTMLElement>('.tour-map-about')!;
    card.querySelectorAll<HTMLButtonElement>('.tour-map button').forEach((b, k) => on(b, 'click', () => {
      card.querySelectorAll('.tour-map button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on'); about.textContent = L(tourText.map[k].about); feel(face, 'wink', 900);
    }));
  }
  if (s.task) wireTask(s.task.kind, s.task.count ?? 1, face);
  root.classList.toggle('full', !target);
  if (target) {
    target.classList.add('tour-lit');
    const r = target.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight - 20) {
      target.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
      scrollTimer = window.setTimeout(reposition, calm() ? 30 : 420);
    }
  }
  reposition();
  card.focus({ preventScroll: true });
}

function complete(face: SVGElement, done: string) {
  const row = root?.querySelector<HTMLElement>('#tt');
  if (row?.classList.contains('done')) return;
  if (row) { row.classList.add('done'); row.innerHTML = `<span class="pip"></span><span>${esc(done)}</span>`; }
  feel(face, 'cheer', 1800); talk(face, 1400);
  advanceTimer = window.setTimeout(() => go(i + 1), 1000);
}

function wireTask(kind: NonNullable<(typeof tourSteps)[number]['task']>['kind'], count: number, face: SVGElement) {
  const s = tourSteps[i], task = s.task!;
  const row = root?.querySelector<HTMLElement>('#tt');
  const setPrompt = (text: string) => { if (row) row.querySelector('span:last-child')!.textContent = text; };
  if (kind === 'poke') on(target, 'click', () => complete(face, L(task.done)));
  else if (kind === 'tab') on(document, 'click', (e) => {
    const b = (e.target as Element).closest?.('.btabs button');
    if (b && b.getAttribute('aria-pressed') !== 'true') complete(face, L(task.done));
  });
  else if (kind === 'piece') on(document, 'pointerover', (e) => {
    const a = (e.target as Element).closest?.('[data-for]');
    if (a && a.closest('.bench:not([hidden])')) complete(face, L(task.done));
  });
  else if (kind === 'two-bots') {
    const touched = new Set<Element>();
    on(document, 'click', (e) => {
      const b = (e.target as Element).closest?.('.stages li > svg.rb');
      if (!b || touched.has(b)) return;
      touched.add(b);
      if (touched.size >= count) complete(face, L(task.done));
      else setPrompt(`${L(task.prompt)} · ${touched.size}/${count}`);
    });
  } else if (kind === 'palette') {
    let armed = false;
    const arm = () => { armed = true; setPrompt(lang === 'ar' ? 'دوس Esc عشان ترجع' : 'Press Esc to come back'); };
    on<KeyboardEvent>(document, 'keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') arm(); });
    on(document.querySelector('#pal-open'), 'click', arm);
    on(document.querySelector('#pal'), 'close', () => { if (armed) complete(face, L(task.done)); });
  }
}

function reposition() {
  if (!root) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    if (!root) return;
    const card = root.querySelector<HTMLElement>('.tour-card')!;
    const mobile = innerWidth < 860;
    if (mobile) card.style.cssText = '';
    if (!target) { root.style.setProperty('--lx', '0px'); root.style.setProperty('--ly', '0px'); root.style.setProperty('--lw', '0px'); root.style.setProperty('--lh', '0px'); return; }
    const r = target.getBoundingClientRect();
    const pad = 8, m = 12, gap = 16;
    let x = Math.max(6, r.left - pad), y = Math.max(6, r.top - pad);
    let w = Math.min(innerWidth - 12, r.width + pad * 2), h = Math.min(innerHeight - 12, r.height + pad * 2);
    const cw = card.offsetWidth, ch = card.offsetHeight;
    if (mobile) h = Math.min(h, Math.max(60, innerHeight - ch - 26 - y));
    else {
      const rightSpace = innerWidth - (x + w), leftSpace = x;
      const below = innerHeight - (y + h), above = y;
      const fitY = Math.max(70, Math.min(innerHeight - ch - m, y + (h - ch) / 2));
      const fitX = Math.max(m, Math.min(innerWidth - cw - m, x + (w - cw) / 2));
      let cx = fitX, cy = fitY;
      if (rightSpace >= cw + gap + m) cx = x + w + gap;
      else if (leftSpace >= cw + gap + m) cx = x - cw - gap;
      else if (below >= ch + gap + m) { cx = fitX; cy = y + h + gap; }
      else if (above >= ch + gap + m) { cx = fitX; cy = above - ch - gap; }
      else { // Tall or wide target: shrink the lens rather than let the card cover it.
        const bottom = innerHeight - ch - m;
        h = Math.max(60, Math.min(h, bottom - gap - y));
        y = Math.max(6, Math.min(y, bottom - gap - h));
        cx = fitX; cy = bottom;
      }
      card.style.left = `${cx}px`; card.style.top = `${cy}px`; card.style.right = 'auto'; card.style.bottom = 'auto';
    }
    root.style.setProperty('--lx', `${x}px`); root.style.setProperty('--ly', `${y}px`);
    root.style.setProperty('--lw', `${w}px`); root.style.setProperty('--lh', `${h}px`);
  });
}
