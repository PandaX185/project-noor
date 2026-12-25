// Every internal link and anchor in the built site must resolve.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('../dist', import.meta.url).pathname, base = (process.env.SITE_BASE || '').replace(/\/$/, '');
const pages = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'));
const cache = new Map(), read = (f) => cache.get(f) ?? cache.set(f, readFileSync(f, 'utf8')).get(f);
const bad = new Set(); let n = 0;
for (const p of pages) for (const [, u] of read(join(root, p)).matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
  if (/^(https?:|mailto:)/.test(u)) continue; n++;
  const [noq, hash] = u.split('#'), raw = noq.split('?')[0], path = raw && !raw.startsWith('/') ? new URL(raw, `http://x${base}/${p}`).pathname : raw;
  if (path && !path.startsWith(`${base}/`)) { bad.add(`${p} → ${u} (outside base)`); continue; }
  const f = path ? join(root, decodeURI(path.slice(base.length)), path.endsWith('/') ? 'index.html' : '') : join(root, p);
  if (!existsSync(f)) bad.add(`${p} → ${u}`); else if (hash && !read(f).includes(`id="${decodeURIComponent(hash)}"`)) bad.add(`${p} → ${u} (no such anchor)`);
}
if (bad.size) { console.error([...bad].join('\n')); process.exit(1); }
console.log(`Links OK: ${n} internal links on ${pages.length} pages.`);
