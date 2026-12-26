const KEY = 'nour:done';
export function done(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}
export function save(list: string[]) {
  const before = done().length;
  localStorage.setItem(KEY, JSON.stringify([...new Set(list)])); paint();
  // Finishing something new counts as a day of learning. Undoing does not.
  if (new Set(list).size > before) import('./stats').then((m) => m.touch());
}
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

/** Download the progress as a small file the reader can keep. */
export async function exportFile() {
  const { backupExtra } = await import('./stats');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ nour: 1, done: done(), ...backupExtra() })], { type: 'application/json' }));
  a.download = 'nour-progress.json'; a.click(); URL.revokeObjectURL(a.href);
}
/** Merge a file made by exportFile. Returns false when the file is not one of ours. */
export async function importFile(f: File) {
  try {
    const v = JSON.parse(await f.text());
    if (v.nour !== 1 || !Array.isArray(v.done) || !v.done.every((x: unknown) => typeof x === 'string')) return false;
    (await import('./stats')).restoreExtra(v); save([...done(), ...v.done]); return true;
  } catch { return false; }
}
