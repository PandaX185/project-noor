// Checks the JavaScript versions of the Arena and boss exercises: every solution passes all of its tests, every starter fails at least one.
// Run with: node --experimental-strip-types scripts/lang-check.mjs
import vm from 'node:vm';
import { CORE } from '../src/sims/jsrun.ts';
import { ARENA_CHALLENGES } from '../src/data/arena.ts';
import { BOSSES } from '../src/data/bosses.ts';
import { ARENA_JS_STARTERS, ARENA_JS_SOLUTIONS } from '../src/data/arena-js.ts';
import { BOSS_JS_STARTERS, BOSS_JS_SOLUTIONS } from '../src/data/bosses-js.ts';

const ctx = vm.createContext({}); vm.runInContext(CORE + '\nglobalThis.run1 = run1;', ctx);
const run1 = (code, call) => { ctx.code = code; ctx.call = call; return vm.runInContext('run1(code, call)', ctx, { timeout: 2000 }); };
let bad = 0;
const check = (kind, id, tests, starter, solution) => {
  if (!starter || !solution) { console.log(`MISSING ${kind} ${id}`); bad++; return; }
  for (const t of tests) { let r; try { r = run1(solution, t.call); } catch (e) { r = { out: '', error: 'timeout' }; } if (r.error || r.out !== t.expected) { bad++; console.log(`SOLUTION FAILS ${kind} ${id}: ${t.call} -> ${r.error ?? r.out} (want ${t.expected})`); } }
  const fails = tests.filter((t) => { try { const r = run1(starter, t.call); return r.error || r.out !== t.expected; } catch { return true; } }).length;
  if (!fails) { bad++; console.log(`STARTER ALREADY PASSES ${kind} ${id}`); }
};
for (const c of ARENA_CHALLENGES) check('arena', c.id, c.tests, ARENA_JS_STARTERS[c.id], ARENA_JS_SOLUTIONS[c.id]);
for (const b of BOSSES.filter((x) => !x.terminal)) check('boss', b.id, b.tests, BOSS_JS_STARTERS[b.id], BOSS_JS_SOLUTIONS[b.id]);
if (bad) { console.log(`${bad} problem(s).`); process.exit(1); }
console.log(`JavaScript exercises OK: ${ARENA_CHALLENGES.length} arena + ${BOSSES.length} boss.`);
