// A boss fight: a timed fix-it puzzle. Every passing test is a hit on the boss's health bar.
import { run } from './mini';
import { runJs } from './jsrun';
import { codeLang, setCodeLang, langInfo, type Code } from './code-lang';
import { markBoss, bossDone } from './stats';
import { done } from './progress';
import { celebrate, nourCheer } from './celebrate';
import { talk, feel } from './nour';

const BEST = 'nour:bossbest';
const best = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(BEST) || '{}'); } catch { return {}; } };
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.max(0, Math.ceil(s) % 60)).padStart(2, '0')}`;

export function mountBoss(root: HTMLElement) {
  const $ = (id: string) => document.getElementById(id)!;
  const D = JSON.parse($('b-data').textContent!), copy = JSON.parse(root.dataset.copy!);
  const code = $('b-code') as HTMLTextAreaElement, clock = $('b-clock').querySelector('b')!, hp = [...$('b-hp').children] as HTMLElement[];
  const start = $('b-start') as HTMLButtonElement, runBtn = $('b-run') as HTMLButtonElement, reset = $('b-reset') as HTMLButtonElement;
  const banner = $('b-banner'), results = $('b-results'), say = $('b-say'), hint = $('b-hint') as HTMLButtonElement, hintText = $('b-hint-text');
  const face = document.querySelector('#b-buddy svg.rb') as SVGElement | null;
  let state: 'idle' | 'fight' | 'won' | 'lost' = 'idle', endsAt = 0, began = 0, tick = 0, hints = 0;
  let mode: Code = codeLang();
  const starter = () => (mode === 'js' ? D.jsStarter : D.starter);
  const hintsFor = () => (mode === 'js' && !D.terminal ? D.jsHints : D.hints);
  // A boss fought in the practice terminal: its tasks are the health, and the event below is how we hear about them.
  let termHook: { lock: (on: boolean) => void; reset: () => void } | null = null;
  const sw = document.querySelector<HTMLElement>('.cswitch')!, swBtns = [...sw.querySelectorAll<HTMLButtonElement>('[data-code]')], swNote = sw.querySelector<HTMLElement>('.cs-note')!;
  const paintSwitch = () => {
    swBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.code === mode))); swNote.textContent = swNote.dataset[mode] || '';
    $('b-file').textContent = `${D.id}-boss.${langInfo(mode).ext}`; code.setAttribute('aria-label', `${langInfo(mode).label} code`);
  };
  paintSwitch(); code.value = starter();
  const left = () => Math.max(0, (endsAt - Date.now()) / 1000);
  const speak = (t: string) => { say.textContent = t; if (face) talk(face, 1300); };
  const lessonsDone = D.slugs.filter((s: string) => done().includes(s)).length;
  if (lessonsDone < D.slugs.length) $('b-soft').hidden = false;
  const b = best()[D.id];
  if (b) banner.textContent = `${copy.best}: ${fmt(b)}`;
  if (bossDone().includes(D.id)) banner.classList.add('ok');

  function setHp(passed: number) { hp.forEach((el, i) => el.classList.toggle('hit', i < passed)); }
  function lock(on: boolean) { termHook?.lock(on); swBtns.forEach((b) => { b.disabled = state === 'fight'; }); code.readOnly = on; runBtn.disabled = on; $('b-locked').hidden = !on || state === 'won'; }
  function begin() {
    state = 'fight'; began = Date.now(); endsAt = began + D.seconds * 1000; if (D.terminal) { termHook?.reset(); setHp(0); } lock(false); start.disabled = true; hint.disabled = false; results.replaceChildren(); banner.textContent = ''; banner.className = 'bossbanner';
    code.focus(); speak(copy.say); document.documentElement.classList.add('fighting');
    clearInterval(tick); tick = window.setInterval(() => {
      const s = left(); clock.textContent = fmt(s); $('b-clock').classList.toggle('low', s < 30);
      if (s <= 0) lose();
    }, 250);
  }
  function stop() { clearInterval(tick); document.documentElement.classList.remove('fighting'); }
  function lose() {
    stop(); state = 'lost'; lock(true); start.disabled = false; start.textContent = start.dataset.retry!; clock.textContent = '00:00';
    banner.textContent = banner.dataset.lost || ''; banner.className = 'bossbanner bad'; speak(copy.lost); if (face) feel(face, 'oops', 2500); hint.disabled = true;
  }
  function win() {
    stop(); state = 'won'; lock(true); hint.disabled = true;
    const took = (Date.now() - began) / 1000, gold = took <= D.seconds / 2, prev = best()[D.id];
    if (!prev || took < prev) localStorage.setItem(BEST, JSON.stringify({ ...best(), [D.id]: Math.round(took) }));
    markBoss(D.id);
    banner.className = 'bossbanner ok'; banner.textContent = `${gold ? copy.gold : copy.silver} · ${copy.time} ${fmt(took)}`;
    const r = banner.getBoundingClientRect(); for (let i = 0; i < 4; i++) setTimeout(() => celebrate(r.left + r.width * (0.15 + 0.23 * i), r.top + 10), i * 220);
    nourCheer(4000); speak(copy.won); $('b-after').hidden = false; start.disabled = false; start.textContent = start.dataset.retry!;
  }
  let checking = false;
  async function check() {
    if (checking) return; checking = true; runBtn.disabled = true;
    const asked = mode;
    let rows: { got: string; error: string | null }[];
    if (asked === 'js') rows = (await runJs(code.value, D.tests.map((t: { call: string }) => t.call))).map((r) => ({ got: r.out, error: r.timeout ? copy.timeout : r.error }));
    else rows = D.tests.map((t: { call: string }) => { const tr = run(`${code.value}\n${t.call}`); return { got: tr.out[tr.out.length - 1] ?? '', error: tr.error ? `${copy.error} (L${tr.error.line}): ${tr.error.msg[root.dataset.lang === 'ar' ? 1 : 0]}` : null }; });
    checking = false; if (state !== 'fight') return; runBtn.disabled = false;
    results.replaceChildren(); let passed = 0;
    D.tests.forEach((t: { label: string; expected: string }, i: number) => {
      const { got, error } = rows[i], ok = !error && got === t.expected; if (ok) passed++;
      const row = document.createElement('div'); row.className = `test-row ${ok ? 'pass' : 'fail'}`;
      const badge = document.createElement('span'); badge.className = 'test-badge'; badge.textContent = ok ? copy.pass : copy.fail;
      const label = document.createElement('span'); label.className = 'test-label'; label.textContent = t.label;
      const det = document.createElement('span'); det.className = 'test-detail';
      if (error) det.textContent = error; else if (!ok) det.textContent = `${copy.expected}: ${t.expected} · ${copy.got}: ${got || '—'}`;
      row.append(badge, label, det); results.append(row);
    });
    setHp(passed);
    if (passed === D.tests.length) win(); else { speak(passed ? copy.hit : copy.miss); if (face) feel(face, passed ? 'wink' : 'curious', 1500); }
  }
  start.dataset.retry = (document.getElementById('b-start') as HTMLElement).textContent!.replace(/·.*$/, '').trim();
  banner.dataset.lost = '';
  const first = start.textContent!;
  start.addEventListener('click', () => { if (state === 'fight') return; if (state !== 'idle') { setHp(0); } begin(); });
  runBtn.addEventListener('click', () => state === 'fight' && check());
  reset.addEventListener('click', () => { stop(); state = 'idle'; termHook?.reset(); code.value = starter(); setHp(0); results.replaceChildren(); banner.textContent = ''; banner.className = 'bossbanner'; lock(true); start.disabled = false; start.textContent = first; clock.textContent = fmt(D.seconds); hint.disabled = true; hints = 0; hintText.hidden = true; speak(copy.say); $('b-after').hidden = true; });
  code.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = code.selectionStart; code.setRangeText('    ', s, code.selectionEnd, 'end'); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && state === 'fight') { e.preventDefault(); check(); }
  });
  hint.addEventListener('click', () => { if (hints >= D.hints.length) { hint.disabled = true; return; } hintText.textContent = hintsFor()[hints++]; hintText.hidden = false; if (face) talk(face, 1400); if (hints >= D.hints.length) { hint.textContent = copy.used; hint.disabled = true; } });
  if (D.terminal) {
    runBtn.hidden = true;
    const holder = $('b-term');
    import('./lab/terminal').then(({ default: mountTerm }) => {
      mountTerm(holder, root.dataset.lang === 'ar' ? 'ar' : 'en', D.terminal);
      termHook = [holder, ...holder.querySelectorAll<HTMLElement>('*')].map((x) => (x as any).term).find(Boolean); termHook?.lock(state !== 'fight');
    });
    holder.addEventListener('nour:term', (e) => {
      const d = (e as CustomEvent).detail as { done: number; total: number }; if (state !== 'fight') return;
      setHp(d.done); if (d.done === d.total) win(); else if (d.done > 0) speak(copy.hit);
    });
  }
  swBtns.forEach((b) => b.addEventListener('click', () => {
    if (state === 'fight' || b.dataset.code === mode) return;
    mode = b.dataset.code as Code; setCodeLang(mode); paintSwitch(); code.value = starter(); results.replaceChildren(); setHp(0);
    hintText.hidden = true;
  }));
  lock(true); clock.textContent = fmt(D.seconds);
  // the lost banner text comes from the page
  banner.dataset.lost = document.documentElement.lang === 'ar' ? 'الوقت خلص. الكود لسه مكانه، جرّب مرة كمان.' : 'Time is up. Your code is still here, try once more.';
}
