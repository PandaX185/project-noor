// Every lesson must exist in both languages, with the same structure.
import { readdirSync, readFileSync } from 'node:fs';
const dir = new URL('../src/content/lessons/', import.meta.url);
const ls = (l) => readdirSync(new URL(`${l}/`, dir)).filter((f) => f.endsWith('.mdx')).sort();
const known = new Set([...readFileSync(new URL('../src/data/curriculum.ts', import.meta.url), 'utf8').matchAll(/L\('([^']+)'/g)].map((m) => m[1]));
const sims = new Set(readdirSync(new URL('../src/sims/lab/', import.meta.url)).map((f) => f.replace('.ts', '')));
const shape = (s) => {
  const body = s.split(/^---$/m).slice(2).join('---');
  const code = body.replace(/```[\s\S]*?```/g, '');
  return {
    minutes: s.match(/^minutes: (\d+)/m)?.[1], needs: s.match(/^needs: (.*)$/m)?.[1],
    links: [...s.matchAll(/url: "([^"]+)"/g)].map((m) => m[1]).join(),
    h2: (code.match(/^## /gm) || []).length, h3: (code.match(/^### /gm) || []).length,
    sims: [...body.matchAll(/<Sim name="([^"]+)"/g)].map((m) => m[1]).join(),
    answers: [...body.matchAll(/\ba: (\d+), why/g)].map((m) => m[1]).join(),
    rules: [...body.matchAll(/<Rules of="([^"]+)"/g)].map((m) => m[1]).join(),
    exercises: (body.match(/<Exercise /g) || []).length, notes: (body.match(/<Note /g) || []).length, code: (body.match(/^```/gm) || []).length,
  };
};
const errors = [], en = ls('en'), ar = ls('ar');
// Every part in the drawing needs its guided steps, and every guide needs a lesson.
const guides = new Set(readdirSync(new URL('../src/guides/scenes/', import.meta.url)).map((f) => f.replace('.ts', '')));
const parts = [...readFileSync(new URL('../src/data/build.ts', import.meta.url), 'utf8').matchAll(/^  '?([a-z-]+)'?: \{ name/gm)].map((m) => m[1]);
for (const p of parts) if (en.includes(`${p}.mdx`) && !guides.has(p)) errors.push(`${p}: missing guided steps`);
for (const g of guides) if (!en.includes(`${g}.mdx`)) errors.push(`${g}: guided steps without a lesson`);
const lessonCount = [...readFileSync(new URL('../src/data/curriculum.ts', import.meta.url), 'utf8').matchAll(/L\('([^']+)'/g)].length;
if (parts.length !== lessonCount) errors.push(`expected ${lessonCount} parts, found ${parts.length}`);
for (const f of new Set([...en, ...ar])) {
  if (!known.has(f.replace('.mdx', ''))) errors.push(`${f}: not in the curriculum`);
  if (!en.includes(f) || !ar.includes(f)) { errors.push(`${f}: missing a language`); continue; }
  const [a, b] = ['en', 'ar'].map((l) => shape(readFileSync(new URL(`${l}/${f}`, dir), 'utf8')));
  for (const k of Object.keys(a)) if (a[k] !== b[k]) errors.push(`${f}: ${k} differs (en ${a[k]}, ar ${b[k]})`);
  for (const s of a.sims.split(',').filter(Boolean)) if (!sims.has(s)) errors.push(`${f}: unknown simulation ${s}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Content OK: ${en.length} lessons in both languages.`);
