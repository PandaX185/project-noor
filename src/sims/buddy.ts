// Nour travels with the reader: the small robot shows which section you are in and lights up the phrase being read.
import { feel, talk } from './nour';
import { done } from './progress';
export function buddy(box: HTMLElement, text: { nudge: string; saved: string }) {
  const bot = box.querySelector('svg.rb')!, head = box.querySelector('small')!, say = box.querySelector('span')!;
  const body = document.querySelector('.body')!, read = document.getElementById('read')!, fin = document.querySelector('.finish')!;
  const heads = [...body.querySelectorAll<HTMLElement>('h2')];
  const cand = [...body.querySelectorAll<HTMLElement>('strong')].filter((e) => { const n = (e.textContent ?? '').trim().length; return n > 2 && n < 90; });
  let spot: HTMLElement | null = null, shown = '', busy = false;
  const set = (h: string, t: string) => { if (h + t === shown) return; shown = h + t; head.textContent = h; say.textContent = t; talk(bot, 700); };
  const update = () => {
    busy = false;
    const vh = innerHeight, rr = read.getBoundingClientRect(), fr = fin.getBoundingClientRect();
    box.classList.toggle('on', rr.top < vh * 0.5 && rr.bottom > vh * 0.3);
    if (fr.top < vh * 0.75) {
      spot?.classList.remove('spot'); spot = null;
      box.classList.add('nudge');
      const ok = done().includes(document.getElementById('done')!.dataset.id!);
      set('✓', ok ? text.saved : text.nudge);
      return;
    }
    box.classList.remove('nudge');
    const line = vh * 0.4;
    let best: HTMLElement | null = null, gap = vh * 0.4;
    for (const e of cand) { const r = e.getBoundingClientRect(); if (!r.height) continue; const d = Math.abs((r.top + r.bottom) / 2 - line); if (d < gap) { gap = d; best = e; } }
    if (best !== spot) { spot?.classList.remove('spot'); spot = best; best?.classList.add('spot'); if (best) feel(bot, 'curious', 900); }
    let h = heads[0];
    for (const x of heads) if (x.getBoundingClientRect().top < line) h = x;
    set(h?.textContent?.trim() ?? '', spot?.textContent?.trim() ?? '');
  };
  const queue = () => { if (!busy) { busy = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  update();
}
