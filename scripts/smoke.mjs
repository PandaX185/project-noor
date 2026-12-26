// Opens every lesson in both languages at phone and desktop width, runs its simulations, and reports problems.
// Usage: npm run build && npm test
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { availableParallelism } from 'node:os';
import { ARENA_CHALLENGES } from '../src/data/arena.ts';
import { ARENA_SOLUTIONS } from '../src/data/arena-solutions.ts';
const root = new URL('../dist', import.meta.url).pathname, base = (process.env.SITE_BASE || '').replace(/\/$/, '');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.startsWith(base)) p = p.slice(base.length); if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(0);
await new Promise((ok) => server.once('listening', ok));
const origin = `http://localhost:${server.address().port}${base}/`;
const pages = readdirSync(root, { recursive: true }).filter((f) => /^(en|ar)\/.*index\.html$/.test(f)).map((f) => f.replace('index.html', ''));
const browser = await chromium.launch(), problems = []; let sims = 0, steps = 0;
const jobs = pages.flatMap((p) => [[p, 360], [p, 1280]]);
async function worker() {
  for (let j; (j = jobs.shift()); ) {
    const [p, width] = j, tag = `${p} @${width}`, page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('nour:tour', '1'));
    page.on('pageerror', (e) => problems.push(`${tag}: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && problems.push(`${tag}: console ${m.text()}`));
    await page.goto(origin + p);
    const guide = page.locator('.guide');
    if (await guide.count()) {
      await guide.scrollIntoViewIfNeeded(); await page.waitForFunction(() => document.querySelector('.guide').guide, null, { timeout: 5000 }).catch(() => problems.push(`${tag}: guide did not start`));
      const r = await guide.evaluate(async (g) => {
        const bad = [], G = g.guide; if (!G) return { n: 0, bad };
        for (let i = 0; i < G.scenes; i++) {
          G.show(i); const c = G.ctx, at = `guide step ${i + 1}`;
          if (c.won()) bad.push(`${at} is solved before the learner starts`);
          if (!c.solve) { bad.push(`${at} has no solution`); continue; }
          const check = () => { if (/NaN|undefined/.test(g.innerHTML)) bad.push(`${at} shows NaN or undefined`); const v = g.querySelector('.gstage svg.board'); if (v) { const V = v.getBoundingClientRect(); for (const t of v.querySelectorAll('text')) { const b = t.getBoundingClientRect(); if (b.width && (b.left < V.left - 2 || b.right > V.right + 2 || b.top < V.top - 2 || b.bottom > V.bottom + 4)) bad.push(`${at}: “${t.textContent}” leaves the drawing`); } } };
          check(); await c.solve(); await new Promise((ok) => setTimeout(ok, 40)); check();
          if (!c.won()) bad.push(`${at} was not accepted`);
          if (g.innerText.includes('`')) bad.push(`${at} shows a raw backtick`);
        }
        return { n: G.scenes, bad };
      });
      steps += r.n; r.bad.forEach((b) => problems.push(`${tag}: ${b}`));
    }
    const list = await page.locator('.sim').all();
    for (const s of list) {
      const name = await s.getAttribute('data-sim'); await s.scrollIntoViewIfNeeded();
      try { await page.waitForFunction((e) => e.dataset.ready, await s.elementHandle(), { timeout: 5000 }); } catch { problems.push(`${tag}: ${name} did not start`); continue; }
      sims++;
      if (name === 'terminal') { // the lesson's own solution must tick every task
        const left = await s.evaluate((e) => { const t = [e, ...e.querySelectorAll('*')].find((x) => x.term)?.term; if (!t) return 'no hook'; for (const c of t.solve) t.run(c); return t.all() ? '' : [...e.querySelectorAll('.tasks li:not(.done), .term-tasks li:not(.done)')].map((x) => x.textContent).join(' | ') || 'tasks not all done'; });
        if (left) problems.push(`${tag}: terminal solution leaves tasks open: ${left}`);
      }
      const n = await s.locator('.stage button').count();
      // Click in the page so buttons that a click removes or disables are simply skipped.
      for (let i = 0; i < n; i++) await s.evaluate((e, k) => e.querySelectorAll('.stage button')[k]?.click(), i);
      await s.locator('input[type=range]').evaluateAll((es) => es.forEach((e) => [e.min, e.max].forEach((v) => { e.value = v; e.dispatchEvent(new Event('input')); })));
      const html = await s.innerHTML(); if (/NaN|undefined/.test(html)) problems.push(`${tag}: ${name} shows NaN or undefined`);
    }
    if (await page.locator('#b-term').count()) { // a terminal boss: start the fight, play the solution, the boss must fall
      await page.waitForFunction(() => [document.getElementById('b-term'), ...document.querySelectorAll('#b-term *')].some((x) => x.term), null, { timeout: 5000 }).catch(() => problems.push(`${tag}: boss terminal did not start`));
      await page.click('#b-start');
      const won = await page.evaluate(() => { const t = [document.getElementById('b-term'), ...document.querySelectorAll('#b-term *')].find((x) => x.term)?.term; if (!t) return false; for (const c of t.solve) t.run(c); return document.getElementById('b-banner').classList.contains('ok'); });
      if (!won) problems.push(`${tag}: the terminal boss was not defeated by its own solution`);
      if (await page.locator('#b-locked').isVisible()) problems.push(`${tag}: boss still says it is locked after winning`);
    }
    if (await page.locator('.quiz output:visible').count()) problems.push(`${tag}: quiz answers visible before answering`);
      for (const q of await page.locator('.quiz').all()) { const a = Number(await q.getAttribute('data-a')); await q.locator('button').nth(a).click(); if (!(await q.locator('button.yes').count())) problems.push(`${tag}: quiz answer not accepted`); }
    if (await page.evaluate(() => [...document.querySelectorAll('.code code')].some((e) => getComputedStyle(e).whiteSpace !== 'pre'))) problems.push(`${tag}: code has lost its indentation`);
    // Backticks inside code are real code (MySQL quotes names with them); anywhere else they are markup that leaked.
    if (await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode()); ) if (n.data.includes('`') && !n.parentElement.closest('code, pre, script, style, textarea')) return true; return false; })) problems.push(`${tag}: shows a raw backtick`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) problems.push(`${tag}: page is ${over}px too wide`);
    await page.close();
  }
}
await Promise.all(Array.from({ length: Math.min(12, Math.max(4, Math.floor(availableParallelism() * 0.75))) }, worker));
const page = await browser.newPage(); await page.addInitScript(() => localStorage.setItem('nour:tour', '1')); await page.goto(`${origin}en/machine/why-binary/`); await page.click('#done'); await page.goto(`${origin}ar/`);
if ((await page.locator('#bench a.part.lit').count()) !== 1) problems.push('progress did not install one part');
if (!(await page.locator('#go').getAttribute('href')).includes('/numbers/')) problems.push('home button does not lead to the next part');
// Real mouse drag, then real keyboard.
await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(`${origin}en/machine/logic-gates/`); await page.waitForFunction(() => document.querySelector('.guide').guide);
await page.evaluate(() => { const g = document.querySelector('.guide'); g.guide.show(4); g.scrollIntoView({ behavior: 'instant' }); });
const mid = async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
for (const [part, n] of [['OR', 1], ['AND', 2]]) { const a = await mid(`.gstage .drag[aria-label="${part}"]`), z = await mid(`.gstage [aria-label="Empty slot ${n}"]`); await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...z, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(80); }
if (!(await page.locator('.gfb.good').count())) problems.push('dragging parts into slots failed');
await page.goto(`${origin}en/machine/why-binary/`); await page.waitForFunction(() => document.querySelector('.guide').guide);
await page.locator('.gstage [role=button]').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Space');
if (!(await page.locator('.gfb.good').count())) problems.push('keyboard control of a switch failed');
for (const [l, q] of [['en', 'noise'], ['ar', 'مفتاح']]) { await page.goto(`${origin}${l}/search/`); await page.fill('#q', q); try { await page.waitForSelector('.result', { timeout: 5000 }); } catch { problems.push(`search found nothing for ${q}`); } }
// Arena: every starter must fail, every reference solution must pass and be saved, and progress must survive a reload.
for (const lang of ['en', 'ar']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('nour:tour', '1'));
  page.on('pageerror', (e) => problems.push(`arena ${lang}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`arena ${lang}: console ${m.text()}`));
  await page.goto(`${origin}${lang}/arena/`);
  if (!(await page.locator(`nav a[href$="/${lang}/arena/"]`).count())) problems.push(`arena ${lang}: no link in the main menu`);
  for (const ch of ARENA_CHALLENGES) {
    await page.locator(`.ch-item[data-id="${ch.id}"]`).click();
    if ((await page.locator('#arena-code').inputValue()) !== ch.starter) problems.push(`arena ${lang}: editor does not show the starter for ${ch.id}`);
    await page.locator('#arena-run').click();
    const first = await page.locator('.test-row.pass').count();
    if (first === ch.tests.length) problems.push(`arena ${lang}: starter for ${ch.id} already passes`);
    if (!(await page.locator('.test-row.fail').count())) problems.push(`arena ${lang}: starter for ${ch.id} shows no failing test`);
    await page.locator('#arena-code').fill(ARENA_SOLUTIONS[ch.id]);
    await page.locator('#arena-run').click();
    const pass = await page.locator('.test-row.pass').count();
    if (pass !== ch.tests.length) problems.push(`arena ${lang}: solution for ${ch.id} passed ${pass}/${ch.tests.length}`);
    if (!(await page.locator('.arena-banner.ok').count())) problems.push(`arena ${lang}: no success banner for ${ch.id}`);
    if (!(await page.locator(`.ch-badge[data-badge="${ch.id}"].done`).count())) problems.push(`arena ${lang}: no done badge for ${ch.id}`);
  }
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('nour:arena:done') || '[]'));
  if (!ARENA_CHALLENGES.every((c) => stored.includes(c.id))) problems.push(`arena ${lang}: progress was not saved`);
  await page.reload();
  if ((await page.locator('#arena-count').textContent()) !== String(ARENA_CHALLENGES.length)) problems.push(`arena ${lang}: solved count not restored after reload`);
  await page.locator('#arena-reset').click();
  if ((await page.locator('#arena-code').inputValue()) !== ARENA_CHALLENGES[0].starter) problems.push(`arena ${lang}: reset does not bring back the starter`);
  await page.close();
}
// Field tour: auto-opens on a first visit, its hands-on tasks work, and it does not come back.
for (const lang of ['en', 'ar']) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  p.on('pageerror', (e) => problems.push(`tour ${lang}: ${e.message}`));
  await p.goto(`${origin}${lang}/`);
  await p.waitForSelector('.tour-card', { timeout: 5000 });
  const phases = await p.locator('.stages li > svg.rb').evaluateAll((es) => es.map((e) => e.style.getPropertyValue('--rb-p')));
  if (phases.length !== 8 || new Set(phases).size !== 8) problems.push(`tour ${lang}: stage robots share an animation phase`);
  if (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth > 1)) problems.push(`tour ${lang}: tour overflows the page`);
  await p.click('#tnext');
  await p.click('.herohead svg.rb');
  await p.waitForFunction(() => document.querySelector('.tour-foot span')?.textContent?.startsWith('3 /'), null, { timeout: 4000 }).catch(() => problems.push(`tour ${lang}: poking Nour did not unlock the next step`));
  // Clicking a highlighted link must not navigate away or dismiss the tour.
  const at = p.url(); await p.click('#go'); await p.waitForTimeout(120);
  if (p.url() !== at || !(await p.locator('#tn').isVisible()) || !(await p.locator('.tour-foot span').textContent())?.startsWith('3 /')) problems.push(`tour ${lang}: clicking a highlighted link broke the tour`);
  for (let k = 0; k < 4; k++) await p.click('#tnext');
  const lens = await p.locator('.tlens').boundingBox(), tcard = await p.locator('.tour-card').boundingBox();
  if (lens && tcard && !(lens.y + lens.height <= tcard.y || tcard.y + tcard.height <= lens.y || lens.x + lens.width <= tcard.x || tcard.x + tcard.width <= lens.x)) problems.push(`tour ${lang}: card covers the highlighted part`);
  await p.click('#tnext');
  const before = await p.locator('.tour-map-about').textContent();
  await p.locator('.tour-map button').nth(2).click();
  if ((await p.locator('.tour-map-about').textContent()) === before) problems.push(`tour ${lang}: site map does not respond`);
  await p.click('#tnext');
  await p.keyboard.press('Control+k');
  if (!(await p.locator('#pal[open]').count())) problems.push(`tour ${lang}: Ctrl+K did not open the palette`);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => document.querySelector('.tour-foot span')?.textContent?.startsWith('10 /'), null, { timeout: 4000 }).catch(() => problems.push(`tour ${lang}: palette task did not finish`));
  await p.keyboard.press('Escape');
  if (await p.locator('.tour-card').count()) problems.push(`tour ${lang}: Escape did not close the tour`);
  if ((await p.evaluate(() => localStorage.getItem('nour:tour'))) !== '1') problems.push(`tour ${lang}: visit was not remembered`);
  await p.reload(); await p.waitForTimeout(1200);
  if (await p.locator('.tour-card').count()) problems.push(`tour ${lang}: re-opened after being skipped`);
  await p.click('#tour-open');
  if (!(await p.locator('.tour-card').count())) problems.push(`tour ${lang}: replay button did not open the tour`);
  // Away from home none of the tour's targets exist: it must not open there, and replay goes home first.
  await p.evaluate(() => localStorage.removeItem('nour:tour'));
  await p.goto(`${origin}${lang}/machine/why-binary/`); await p.waitForTimeout(1400);
  if (await p.locator('.tour-card').count()) problems.push(`tour ${lang}: auto-opened away from home`);
  await p.click('#tour-open');
  await p.waitForSelector('.tour-card', { timeout: 6000 }).catch(() => problems.push(`tour ${lang}: replay from a lesson did not open the tour`));
  if (new URL(p.url()).pathname !== new URL(`${origin}${lang}/`).pathname) problems.push(`tour ${lang}: replay from a lesson did not go home`);
  await p.close();
}
await browser.close(); server.close();
console.log(`${pages.length} pages × 2 widths, ${sims} simulation runs, ${steps} guided steps solved.`);
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
console.log('No problems found.');
