// Draws the app icons and the link-preview cards (Open Graph) with Playwright. Run it when stories or taglines change:
//   node scripts/make-assets.mjs
// The results live in public/ and are committed, so the normal build never needs a browser.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { districts } from '../src/data/curriculum.ts';

const root = new URL('../', import.meta.url).pathname;
const font = (p) => `file://${root}node_modules/${p}`;
const COLORS = { machine: '#ffc24b', programming: '#9ddb6a', math: '#f58bd3', dsa: '#ff9a76', os: '#6cc9ff', databases: '#cfa9ff', networking: '#58e0c2', tools: '#b9c8ff', home: '#ffc24b' };
const face = (accent, w) => `<svg width="${w}" viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="8" width="104" height="84" rx="26" fill="#071419" stroke="${accent}" stroke-width="4"/><rect x="34" y="32" width="13" height="24" rx="6.500" fill="#7be8ff"/><rect x="73" y="32" width="13" height="24" rx="6.500" fill="#7be8ff"/><path d="M44 68Q60 82 76 68" fill="none" stroke="#7be8ff" stroke-width="5" stroke-linecap="round"/></svg>`;
const CSS = `
@font-face{font-family:A;src:url(${font('@fontsource-variable/alexandria/files/alexandria-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:A;src:url(${font('@fontsource-variable/alexandria/files/alexandria-arabic-wght-normal.woff2')});font-weight:100 900;unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:P;src:url(${font('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-500-normal.woff2')});font-weight:500;unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:P;src:url(${font('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-500-normal.woff2')});font-weight:500;unicode-range:U+0000-00FF}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:linear-gradient(135deg,#0b1c22,#14313a);color:#e8f1ee;font:500 30px/1.45 P,A,sans-serif;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(108,201,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(108,201,255,.06) 1px,transparent 1px);background-size:40px 40px}
.frame{position:absolute;inset:26px;border:4px solid var(--c);border-radius:30px;opacity:.9}
.in{position:absolute;inset:26px;display:flex;align-items:center;gap:56px;padding:0 70px}
[dir=rtl] .in{flex-direction:row-reverse}
.txt{flex:1}.brand{font:700 34px A;color:var(--c);letter-spacing:.02em;margin-bottom:10px}
h1{font:750 78px/1.15 A;margin:0 0 18px}.sub{color:#9dbbbd;font-size:32px;max-width:640px}
.pill{position:absolute;bottom:56px;inset-inline-start:96px;border:2px solid var(--c);color:var(--c);border-radius:999px;padding:6px 22px;font-size:24px}`;
const card = (accent, brand, title, sub, pill, dir) => `<!doctype html><html dir="${dir}" lang="${dir === 'rtl' ? 'ar' : 'en'}"><style>${CSS}</style><body style="--c:${accent}"><div class="grid"></div><div class="frame"></div><div class="in"><div>${face(accent, 330)}</div><div class="txt"><div class="brand">${brand}</div><h1>${title}</h1><div class="sub">${sub}</div></div></div><div class="pill">${pill}</div></body></html>`;

const T = { en: { tag: 'Learn computer science from zero, with Nour as your guide.', hi: 'Hi, I’m Nour.', pill: 'Free · English & Egyptian Arabic', brand: 'NOUR' }, ar: { tag: 'اتعلم علوم الحاسب من الصفر، ونور معاك تمشّيك خطوة خطوة.', hi: 'أهلًا، أنا نور.', pill: 'مجاني · بالإنجليزي والمصري', brand: 'نور' } };
const tmp = `${root}node_modules/.cache-og.html`;
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const shot = async (html, out, w = 1200, h = 630) => { await page.setViewportSize({ width: w, height: h }); writeFileSync(tmp, html); await page.goto(`file://${tmp}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150); await page.screenshot({ path: out }); };
for (const lang of ['en', 'ar']) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr', t = T[lang];
  await shot(card(COLORS.home, t.brand, t.hi, t.tag, t.pill, dir), `${root}public/og/home-${lang}.png`);
  for (const d of districts) await shot(card(COLORS[d.id] ?? COLORS.home, `${t.brand} · ${d.n}/${districts.length}`, d.title[lang], d.place[lang] + ' — ' + d.about[lang].split(/(?<=[.!؟])\s/)[0], t.pill, dir), `${root}public/og/${d.id}-${lang}.png`);
}
const icon = (size, pad) => `<!doctype html><body style="margin:0;width:${size}px;height:${size}px;background:#0b1c22;display:grid;place-items:center">${face('#ffc24b', size * (1 - pad * 2))}</body>`;
await shot(icon(192, 0.14), `${root}public/icons/icon-192.png`, 192, 192);
await shot(icon(512, 0.14), `${root}public/icons/icon-512.png`, 512, 512);
await shot(icon(512, 0.26), `${root}public/icons/icon-maskable-512.png`, 512, 512); // extra margin: Android crops maskable icons
await browser.close();
console.log('assets written');
