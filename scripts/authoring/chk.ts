import { run } from '../../src/sims/mini.ts';
import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) for (const les of readFileSync(f,'utf8').split(/^#slug /m).slice(1)) { const slug=les.split(' ')[0]; for (const m of les.matchAll(/^#code (\w+)\n([\s\S]*?)(?=^#(?:code|en|ar|refs))/gm)) { const r=run(m[2].trimEnd()); console.log(slug,m[1],'→',r.out.slice(0,14).join(' | ')+(r.out.length>14?' …':''),r.error?`✕ ${r.error.line}: ${r.error.msg[0]}`:''); } }
