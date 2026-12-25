const KEY = 'nour:done';
export function done(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}
export function save(list: string[]) { localStorage.setItem(KEY, JSON.stringify([...new Set(list)])); paint(); }
export function toggle(slug: string) {
  const d = done();
  save(d.includes(slug) ? d.filter((x) => x !== slug) : [...d, slug]);
}
export function paint() {
  document.querySelectorAll<SVGElement>('[data-pair]').forEach((e) => { const k = done(); e.classList.toggle('live', e.dataset.pair!.split(' ').every((x) => k.includes(x))); });
  const d = done();
  document.querySelectorAll<HTMLElement | SVGElement>('[data-slug]').forEach((e) => e.classList.toggle('lit', d.includes(e.dataset.slug!)));
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((e) => { e.textContent = String(d.length); });
}
