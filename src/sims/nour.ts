// Nour's behaviour. Expressions are classes on the robot's svg (see global.css):
// idle happy oops think wow wink curious sleepy cheer, plus "talk" for a moving mouth.
// A robot has a base mood that it returns to, and short reactions that pass.
// Every robot has its own CSS clock (data/robot.ts); here we also stagger moods so a
// page of robots never wakes, sleeps or celebrates in unison.
const MOODS = ['idle', 'happy', 'oops', 'think', 'wow', 'wink', 'curious', 'sleepy', 'cheer'];
const timers = new WeakMap<Element, number>();
export const bots = () => [...document.querySelectorAll<SVGElement>('svg.rb')];
const put = (b: Element, m: string) => { b.classList.remove(...MOODS); b.classList.add(m); };
/** Change what the robot is like when nothing else is going on. */
export function setBase(b: Element, m: string) { clearTimeout(timers.get(b)); (b as SVGElement).dataset.base = m; put(b, m); }
/** Show a mood for a moment, then go back to the base mood. */
export function feel(b: Element, m: string, ms = 1500) {
  clearTimeout(timers.get(b)); put(b, m);
  timers.set(b, window.setTimeout(() => put(b, (b as SVGElement).dataset.base ?? 'idle'), ms));
}
/** Move the mouth as if speaking. */
export function talk(b: Element, ms = 1400) { b.classList.add('talk'); window.setTimeout(() => b.classList.remove('talk'), ms); }
const visible = (b: Element) => { const r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
let started = false, last = Date.now(), pending: number[] = [];
const later = (fn: () => void, ms: number) => { pending.push(window.setTimeout(fn, ms)); };
const cancelPending = () => { pending.forEach(clearTimeout); pending = []; };
/** Makes every robot on the page lively: blinking is in the css; this adds the rest. */
export function alive() {
  if (started) return; started = true;
  bots().forEach((b) => { if (!b.dataset.base) b.dataset.base = b.classList.contains('happy') ? 'happy' : 'idle'; });
  const wake = () => {
    const was = Date.now() - last > 40000; last = Date.now();
    if (!was) return;
    cancelPending();
    const vis = bots().filter(visible);
    // Only sleepy robots wake up, one after another, back to the mood they started with.
    vis.forEach((b, i) => { if (b.dataset.base === 'sleepy') later(() => setBase(b, b.dataset.rest ?? 'idle'), i * 220); });
    const one = pick(vis); if (one) feel(one, 'wow', 900);
  };
  ['pointermove', 'keydown', 'scroll', 'pointerdown', 'touchstart'].forEach((e) => addEventListener(e, wake, { passive: true }));
  // Something small now and then, on one robot at a time.
  const tick = () => {
    if (document.documentElement.classList.contains('calm')) { setTimeout(tick, 4000); return; }
    const all = bots().filter(visible);
    const idle = all.filter((b) => { const base = b.dataset.base ?? 'idle'; return base !== 'sleepy' && b.classList.contains(base); });
    if (Date.now() - last > 40000) all.forEach((b, i) => { b.dataset.rest = b.dataset.base === 'sleepy' ? 'idle' : b.dataset.base; later(() => setBase(b, 'sleepy'), i * 280); });
    else if (idle.length) { const b = pick(idle); const ds = document.documentElement.dataset; feel(b, pick(ds.night ? ['sleepy', 'curious', 'sleepy', 'happy'] : ds.hot ? ['cheer', 'wink', 'wow', 'happy', 'curious'] : ['wink', 'curious', 'curious', 'happy', 'wow']), ds.night ? 2300 : 1500); }
    setTimeout(tick, 3500 + Math.random() * 5000);
  };
  setTimeout(tick, 4000);
  // Poking a robot makes it react, without changing its base mood.
  document.addEventListener('click', (e) => { const b = (e.target as Element).closest?.('svg.rb'); if (b) feel(b, pick(['wink', 'cheer', 'wow', 'happy']), 1800); });
  // Nour greets you, and speaks when the mission appears.
  const hello = document.querySelector('.herohead svg.rb'); if (hello) setTimeout(() => { const ds = document.documentElement.dataset; feel(hello, ds.night ? 'sleepy' : ds.hot ? 'cheer' : 'wink', ds.night ? 2200 : 1400); talk(hello, 1800); }, 700);
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); const b = e.target.querySelector('svg.rb'); if (b) { feel(b, 'happy', 2200); talk(b, 2000); } } }), { threshold: 0.6 });
  document.querySelectorAll('.mission').forEach((m) => io.observe(m));
  // Other parts of the page can ask: window.dispatchEvent(new CustomEvent('nour:feel', { detail: { mood: 'happy', ms: 1500 } }))
  addEventListener('nour:feel', (e) => { const d = (e as CustomEvent).detail; const t = bots().filter(visible); (t.length ? t : bots().slice(0, 1)).forEach((b, i) => later(() => feel(b, d.mood, d.ms ?? 1600), i * 110)); });
}
