import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { run } from '../../src/sims/mini.ts';
const d = resolve(import.meta.dirname, '../../src/content/lessons/en') + '/';
for (const f of readdirSync(d)) { const t=readFileSync(d+f,'utf8'); const m=t.match(/<Fragment slot="solution">[\s\S]*?```text\n([\s\S]*?)```/); if(!m) continue; const r:any=run(m[1]); console.log(f, r.error?'ERR '+JSON.stringify(r.error).slice(0,120):r.out.join(' | ')); }
