import { setBase, feel, talk } from '../sims/nour';
import { robot } from '../data/robot';
import { h, say2, type Ctx, type Scene, type T } from './kit';
const U: Record<string, T> = {
  watch: ['I’m watching. Try it.', 'أنا معاك. جرّب.'], next: ['Next step', 'الخطوة اللي بعدها'], skip: ['Skip this step', 'عدّي الخطوة دي'], back: ['Back', 'ارجع'], hint: ['Give me a hint', 'ادّيني تلميح'], more: ['Explain it more', 'اشرحلي أكتر'], turn: ['Your turn: ', 'دورك: '], end: ['Now read how it works', 'اقرا بقى شغالة إزاي'], step: ['Step', 'خطوة'], good: ['That works.', 'تمام، اشتغلت.'],
};
/** Scene text marks code with `backticks`: show it as code, wherever a scene puts it (drawings and programs aside). */
function codify(root: HTMLElement) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found: Text[] = [];
  for (let n; (n = walk.nextNode() as Text | null); ) if (/`[^`]+`/.test(n.data) && !n.parentElement!.closest('code, pre, svg, textarea')) found.push(n);
  for (const n of found) n.replaceWith(...n.data.split(/`([^`]+)`/).map((x, i) => (i % 2 ? h('code', { class: 'tick', dir: 'ltr' }, x) : x)));
}
const all = import.meta.glob<{ default: Scene[] }>('./scenes/*.ts');
export async function mountGuide(root: HTMLElement) {
  const l: 0 | 1 = document.documentElement.lang === 'ar' ? 1 : 0, t = (x: T) => say2(l, x), slug = root.dataset.guide!;
  const scenes = (await all[`./scenes/${slug}.ts`]()).default, won = new Set<number>(); let at = 0, cur: Ctx;
  const stage = h('div', { class: 'gstage' }), dots = h('ol', { class: 'gdots' }), title = h('h3', { tabindex: -1 }), text = h('p'), task = h('p', { class: 'gtask' }), fb = h('p', { class: 'gfb', 'aria-live': 'polite' }), hint = h('button', { type: 'button', class: 'link' }, t(U.hint)), more = h('details', {}, h('summary', {}, t(U.more)), h('p')), next = h('button', { type: 'button', class: 'btn' }), back = h('button', { type: 'button', class: 'btn' }, t(U.back));
  const ds = scenes.map((x, i) => { const b = h('button', { type: 'button', 'aria-label': `${t(U.step)} ${i + 1}: ${t(x.h).replace(/`/g, '')}`, title: t(x.h).replace(/`/g, '') }, i + 1); b.addEventListener('click', () => show(i, true)); return b; });
  dots.append(...ds.map((d) => h('li', {}, d)));
  const face = h('div', { class: 'gbot' }); face.innerHTML = robot(root.dataset.story); const chat = h('div', { class: 'gtalk' }, face, fb), bot = face.firstElementChild as SVGElement;
  root.replaceChildren(dots, h('div', { class: 'gmain' }, stage, h('div', { class: 'gside' }, title, text, task, chat, hint, more, h('div', { class: 'gnav' }, back, next))));
  const label = () => { const last = at === scenes.length - 1, ok = won.has(at); next.textContent = t(last ? U.end : ok ? U.next : U.skip); next.classList.toggle('primary', ok); ds.forEach((d, i) => { d.classList.toggle('won', won.has(i)); d.toggleAttribute('aria-current', i === at); if (i === at) d.setAttribute('aria-current', 'step'); }); };
  const feed = (m: T, cls: string) => { fb.className = `gfb ${cls}`; fb.textContent = t(m); if (cls === 'good') { import('../sims/stats').then((m) => m.touch()); setBase(bot, won.size === scenes.length ? 'cheer' : 'happy'); if (won.size === scenes.length) feel(bot, 'cheer', 3000); } else if (cls === 'bad') feel(bot, 'oops', 1800); else if (cls === 'hint') { setBase(bot, 'think'); talk(bot, 1200); } else feel(bot, 'curious', 1500); };
  function show(i: number, focus = false) {
    at = i; const x = scenes[i], el = h('div', { class: 'gscene' }); let done = false; stage.replaceChildren(el); stage.classList.remove('done');
    title.textContent = t(x.h); text.textContent = t(x.p); task.hidden = !x.do; task.textContent = x.do ? t(U.turn) + t(x.do) : ''; fb.textContent = t(U.watch); fb.className = 'gfb'; setBase(bot, won.has(i) ? 'happy' : 'idle'); if (!won.has(i)) { feel(bot, 'curious', 1500); talk(bot, 1600); } hint.hidden = !x.hint; more.open = false; more.lastElementChild!.textContent = t(x.more); back.disabled = i === 0;
    const c: Ctx = { el, l, t, alive: () => cur === c, won: () => done, say: (m, bad) => { if (cur === c && !done) feed(m, bad ? 'bad' : ''); }, win: (m = U.good) => { if (done || cur !== c) return; done = true; won.add(at); stage.classList.add('done'); feed(m, 'good'); label(); } };
    cur = c; (root as any).guide = { get ctx() { return cur; }, scenes: scenes.length, show, won };
    x.stage(c); label(); if (focus) title.focus({ preventScroll: true });
  }
  hint.addEventListener('click', () => { feed(scenes[at].hint!, 'hint'); });
  back.addEventListener('click', () => show(at - 1, true));
  next.addEventListener('click', () => { if (at < scenes.length - 1) { show(at + 1, true); if (root.getBoundingClientRect().top < 0) root.scrollIntoView(); } else document.getElementById('read')!.scrollIntoView(); });
  // Scenes repaint themselves at any time, so watch for new text instead of hooking every place that writes it.
  new MutationObserver(() => codify(root)).observe(root, { childList: true, subtree: true });
  show(0);
}
