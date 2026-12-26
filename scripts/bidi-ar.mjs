// After the build: in every Arabic page, wrap runs of English text in <bdi> so quotes, brackets and full stops
// next to English words stay on the correct side in right-to-left text. Skips code, scripts and attributes.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const RUN = /[A-Za-z][A-Za-z0-9_.+\-\/'’#]*(?:[ ]+[A-Za-z][A-Za-z0-9_.+\-\/'’#]*)*/g;
const TAG = /<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')*>/g;   // a whole tag, quoted attributes included (they may contain ">")
const RAW = new Set(['code', 'pre', 'script', 'style', 'textarea', 'svg', 'title', 'template', 'bdi', 'option']);
function fix(text) {
  return text.replace(RUN, (run) => { const t = run.match(/[.'’\-\/]+$/); const tail = t ? t[0] : ''; const core = tail ? run.slice(0, -tail.length) : run; return `<bdi>${core}</bdi>${tail}`; });
}
function page(html) {
  const bodyAt = html.indexOf('<body'); if (bodyAt < 0) return html;
  let out = html.slice(0, bodyAt), at = bodyAt, depth = 0;   // depth > 0 while inside an element whose text must stay untouched
  const stack = [];
  for (const m of html.slice(bodyAt).matchAll(TAG)) {
    const idx = bodyAt + m.index, text = html.slice(at, idx);
    out += stack.length || !/[A-Za-z]/.test(text) ? text : fix(text);
    out += m[0]; at = idx + m[0].length;
    const tag = m[0].match(/^<(\/?)([a-zA-Z][\w-]*)/);
    if (tag && RAW.has(tag[2].toLowerCase()) && !/\/>$/.test(m[0])) { if (tag[1]) { if (stack[stack.length - 1] === tag[2].toLowerCase()) stack.pop(); } else stack.push(tag[2].toLowerCase()); }
  }
  return out + html.slice(at);
}
let n = 0;
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) { const h = readFileSync(p, 'utf8'); const o = page(h); if (o !== h) { writeFileSync(p, o); n++; } } } })(join(process.argv[2] || 'dist', 'ar'));
console.log(`Bidi: isolated English runs in ${n} Arabic pages.`);
