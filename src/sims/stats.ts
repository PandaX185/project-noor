// Streak, XP and levels. Everything lives in this browser (localStorage), like the rest of the progress.
// XP is worked out from what you have finished, so importing a backup brings it back too.
import { done } from './progress';

const K = { streak: 'nour:streak', arena: 'nour:arena:done', boss: 'nour:boss', nudged: 'nour:nudged', name: 'nour:name' };
const list = (k: string): string[] => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } };
export const arenaDone = () => list(K.arena);
export const bossDone = () => list(K.boss);
export function markBoss(id: string) { localStorage.setItem(K.boss, JSON.stringify([...new Set([...bossDone(), id])])); touch(); }

const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Whole days between two day keys (b - a), counted on the calendar so daylight saving cannot shift it. */
export const daysBetween = (a: string, b: string) => { const p = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };

interface Streak { days: string[]; best: number }
const load = (): Streak => { try { const v = JSON.parse(localStorage.getItem(K.streak) || '{}'); return { days: Array.isArray(v.days) ? v.days.filter((x: unknown) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x)) : [], best: Number(v.best) || 0 }; } catch { return { days: [], best: 0 }; } };
const store = (s: Streak) => localStorage.setItem(K.streak, JSON.stringify({ days: s.days.slice(-120), best: s.best }));

/** The run of days in a row that ends today (or yesterday: the flame is still lit until midnight passes). */
export function streak() {
  const s = load(), set = new Set(s.days), t = dayKey();
  const last = s.days.length ? [...s.days].sort().at(-1)! : '';
  const gap = last ? daysBetween(last, t) : 99;
  let n = 0;
  if (gap <= 1) { const c = new Date(); if (gap === 1) c.setDate(c.getDate() - 1); while (set.has(dayKey(c))) { n++; c.setDate(c.getDate() - 1); } }
  // The run that ended before the break, so Nour can say what was lost.
  let before = 0;
  if (gap > 1 && last) { const [y, m, d] = last.split('-').map(Number), c = new Date(y, m - 1, d); while (set.has(dayKey(c))) { before++; c.setDate(c.getDate() - 1); } }
  return { n, best: Math.max(s.best, n), today: set.has(t), gap, before, days: set, any: s.days.length > 0 };
}
/** Count today as a day you learned something. Returns the streak and whether today just joined it. */
export function touch() {
  const s = load(), t = dayKey();
  if (s.days.includes(t)) return { ...streak(), grew: false };
  s.days.push(t); store(s);
  const now = streak(); s.best = Math.max(s.best, now.n); store(s);
  window.dispatchEvent(new CustomEvent('nour:streak', { detail: now }));
  return { ...now, grew: true };
}

export const XP = { lesson: 100, arena: 40, boss: 250 };
export const xp = () => done().length * XP.lesson + arenaDone().length * XP.arena + bossDone().length * XP.boss;
/** Level n starts at 50·n·(n−1) XP: 0, 100, 300, 600, 1000, … */
export const levelFor = (x: number) => { let n = 1; while (x >= 50 * (n + 1) * n) n++; return n; };
export function level() {
  const x = xp(), n = levelFor(x), from = 50 * n * (n - 1), to = 50 * (n + 1) * n;
  return { xp: x, n, from, to, pct: Math.round(((x - from) / (to - from)) * 100) };
}

export const wasNudged = () => localStorage.getItem(K.nudged) === dayKey();
export const setNudged = () => localStorage.setItem(K.nudged, dayKey());
export const savedName = () => localStorage.getItem(K.name) ?? '';
export const saveName = (n: string) => localStorage.setItem(K.name, n.slice(0, 40));

/** Extra things the backup file carries besides finished lessons. */
export function backupExtra() { return { arena: arenaDone(), boss: bossDone(), days: load().days }; }
export function restoreExtra(v: any) {
  const ok = (a: unknown) => Array.isArray(a) && a.every((x) => typeof x === 'string');
  if (ok(v.arena)) localStorage.setItem(K.arena, JSON.stringify([...new Set([...arenaDone(), ...v.arena])]));
  if (ok(v.boss)) localStorage.setItem(K.boss, JSON.stringify([...new Set([...bossDone(), ...v.boss])]));
  if (ok(v.days)) { const s = load(); s.days = [...new Set([...s.days, ...v.days.filter((x: string) => /^\d{4}-\d\d-\d\d$/.test(x))])].sort(); store(s); s.best = Math.max(s.best, streak().n); store(s); }
}
