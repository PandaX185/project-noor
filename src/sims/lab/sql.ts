import { h, btn, row, say, type Mount } from '../dom';
// A tiny SQL engine that runs real queries on small in-memory tables, so the lessons can be tried for real.
// opts: { tables: { name: { cols: [...], rows: [[...]] } }, queries: ["SELECT ..."], show?: ["name"] }
type Row = Record<string, any>; type Tbl = { cols: string[]; rows: any[][] };
const S = {
  en: { label: 'Try SQL', preset: 'Examples', run: 'Run', reset: 'Reset the tables', rows: (n: number) => `${n} row${n === 1 ? '' : 's'}`, changed: (n: number) => `${n} row${n === 1 ? '' : 's'} changed`, none: 'No rows.', tables: 'The tables', err: 'Error: ' },
  ar: { label: 'جرّب SQL', preset: 'أمثلة', run: 'شغّل', reset: 'رجّع الجداول', rows: (n: number) => `${n} صف`, changed: (n: number) => `${n} صف اتغيّر`, none: 'مفيش صفوف.', tables: 'الجداول', err: 'خطأ: ' },
};
const tokens = (q: string) => q.match(/'[^']*'|<=|>=|<>|!=|[A-Za-z_][\w.]*|\d+(?:\.\d+)?|[(),*=<>;+\-/]/g) ?? [];
class P {
  i = 0; constructor(public t: string[]) {}
  peek(o = 0) { return this.t[this.i + o]; }
  isKw(...k: string[]) { const x = this.peek(); return x !== undefined && k.includes(x.toUpperCase()); }
  eat(k?: string) { const x = this.t[this.i++]; if (k && x?.toUpperCase() !== k) throw new Error(`expected ${k}`); return x; }
  maybe(k: string) { if (this.isKw(k)) { this.i++; return true; } return false; }
}
type Ctx = { row: Row; group?: Row[] };
const AGG = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];
const hasAgg = (src: string) => AGG.some((a) => new RegExp(`\\b${a}\\s*\\(`, 'i').test(src));
function operand(p: P): (c: Ctx) => any {
  const t = p.eat();
  if (t === undefined) throw new Error('unexpected end');
  if (t[0] === "'") return () => t.slice(1, -1);
  if (/^\d/.test(t)) return () => Number(t);
  if (AGG.includes(t.toUpperCase()) && p.peek() === '(') {
    p.eat('('); const star = p.peek() === '*'; const arg = p.eat().toLowerCase(); p.eat(')');
    const f = t.toUpperCase();
    return (c) => {
      const g = c.group ?? []; const vals = star ? g : g.map((r) => col(r, arg)).filter((v) => v !== null);
      if (f === 'COUNT') return vals.length;
      const nums = vals as number[]; if (!nums.length) return null;
      if (f === 'SUM') return nums.reduce((a, b) => a + b, 0);
      if (f === 'AVG') return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
      return f === 'MIN' ? nums.reduce((a, b) => (b < a ? b : a)) : nums.reduce((a, b) => (b > a ? b : a));
    };
  }
  if (t === '-') { const f = operand(p); return (c) => -f(c); }
  if (t.toUpperCase() === 'NULL') return () => null;
  const name = t.toLowerCase(); return (c) => col(c.group ? c.group[0] ?? {} : c.row, name);
}
function term(p: P): (c: Ctx) => any { let f = operand(p); while (p.peek() === '*' || p.peek() === '/') { const op = p.eat(), a = f, b = operand(p); f = (c) => (op === '*' ? a(c) * b(c) : a(c) / b(c)); } return f; }
function arith(p: P): (c: Ctx) => any { let f = term(p); while (p.peek() === '+' || p.peek() === '-') { const op = p.eat(), a = f, b = term(p); f = (c) => (op === '+' ? a(c) + b(c) : a(c) - b(c)); } return f; }
function col(r: Row, name: string) { if (!(name in r)) { if (Object.keys(r).length === 0) return null; throw new Error(`unknown column ${name}`); } return r[name]; }
const like = (v: any, pat: string) => new RegExp('^' + pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i').test(String(v));
function cmp(p: P): (c: Ctx) => boolean {
  const a = arith(p); const op = p.eat().toUpperCase();
  if (op === 'IS') { const neg = p.maybe('NOT'); p.eat('NULL'); return (c) => (a(c) === null) !== neg; }
  const b = arith(p);
  return (c) => { const x = a(c), y = b(c); if (x === null || y === null) return false; switch (op) { case '=': return x === y; case '!=': case '<>': return x !== y; case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y; case 'LIKE': return like(x, String(y)); default: throw new Error(`unknown operator ${op}`); } };
}
function and(p: P): (c: Ctx) => boolean { let f = cmp(p); while (p.maybe('AND')) { const a = f, b = cmp(p); f = (c) => a(c) && b(c); } return f; }
function cond(p: P): (c: Ctx) => boolean { let f = and(p); while (p.maybe('OR')) { const a = f, b = and(p); f = (c) => a(c) || b(c); } return f; }
const lit = (p: P): any => { const t = p.eat(); if (t === '-') return -lit(p); if (t[0] === "'") return t.slice(1, -1); if (/^-?\d/.test(t)) return Number(t); if (t.toUpperCase() === 'NULL') return null; throw new Error(`bad value ${t}`); };
type Db = Record<string, Tbl>;
const asRow = (t: Tbl, name: string, r: any[]): Row => { const o: Row = {}; t.cols.forEach((c, i) => { o[c] = r[i]; o[`${name}.${c}`] = r[i]; }); return o; };
function exec(db: Db, q: string): { cols: string[]; rows: any[][] } | { changed: number } {
  const p = new P(tokens(q.replace(/;\s*$/, ''))); const cmd = p.eat().toUpperCase();
  const table = (n: string) => { const t = db[n.toLowerCase()]; if (!t) throw new Error(`no table ${n}`); return t; };
  if (cmd === 'INSERT') {
    p.eat('INTO'); const name = p.eat().toLowerCase(), t = table(name); p.eat('VALUES'); let n = 0;
    do { p.eat('('); const v: any[] = []; do v.push(lit(p)); while (p.peek() === ',' && p.eat()); p.eat(')'); if (v.length !== t.cols.length) throw new Error(`${name} has ${t.cols.length} columns`); t.rows.push(v); n++; } while (p.peek() === ',' && p.eat());
    return { changed: n };
  }
  if (cmd === 'DELETE') {
    p.eat('FROM'); const name = p.eat().toLowerCase(), t = table(name); const f = p.maybe('WHERE') ? cond(p) : () => true; const keep = t.rows.filter((r) => !f({ row: asRow(t, name, r) }));
    const n = t.rows.length - keep.length; t.rows = keep; return { changed: n };
  }
  if (cmd === 'UPDATE') {
    const name = p.eat().toLowerCase(), t = table(name); p.eat('SET'); const sets: [number, (c: Ctx) => any][] = [];
    do { const c = p.eat().toLowerCase(), i = t.cols.indexOf(c); if (i < 0) throw new Error(`unknown column ${c}`); p.eat('='); sets.push([i, arith(p)]); } while (p.peek() === ',' && p.eat());
    const f = p.maybe('WHERE') ? cond(p) : () => true; let n = 0;
    for (const r of t.rows) { const ctx = { row: asRow(t, name, r) }; if (f(ctx)) { sets.forEach(([i, g]) => { r[i] = g(ctx); }); n++; } }
    return { changed: n };
  }
  if (cmd !== 'SELECT') throw new Error('try SELECT, INSERT, UPDATE or DELETE');
  const items: { f: (c: Ctx) => any; name: string; star?: boolean }[] = [];
  do {
    if (p.peek() === '*') { p.eat(); items.push({ f: () => null, name: '*', star: true }); continue; }
    const start = p.i; const f = arith(p); const text = p.t.slice(start, p.i).join('').toLowerCase();
    let name = text.includes('(') ? text.replace(/\(\*\)/, '(*)') : text.split('.').pop()!;
    if (p.maybe('AS')) name = p.eat(); items.push({ f, name });
  } while (p.peek() === ',' && p.eat());
  p.eat('FROM'); const base = p.eat().toLowerCase(); let rows: Row[] = table(base).rows.map((r) => asRow(table(base), base, r)); const order = [base]; let cols = [...table(base).cols];
  const joined: string[] = table(base).cols.map((c) => `${base}.${c}`);
  while (p.isKw('JOIN', 'INNER', 'LEFT')) {
    const left = p.maybe('LEFT'); p.maybe('INNER'); p.eat('JOIN'); const jn = p.eat().toLowerCase(), jt = table(jn); p.eat('ON'); const on = cond(p); order.push(jn);
    const next: Row[] = [];
    for (const r of rows) { let hit = false; for (const jr of jt.rows) { const m = { ...r, ...asRow(jt, jn, jr) }; if (on({ row: m })) { next.push(m); hit = true; } } if (!hit && left) { const m = { ...r }; jt.cols.forEach((c) => { m[c] = null; m[`${jn}.${c}`] = null; }); next.push(m); } }
    rows = next; cols = [...cols, ...jt.cols]; jt.cols.forEach((c) => joined.push(`${jn}.${c}`));
  }
  if (p.maybe('WHERE')) { const f = cond(p); rows = rows.filter((r) => f({ row: r })); }
  const groupBy: string[] = [];
  if (p.maybe('GROUP')) { p.eat('BY'); do groupBy.push(p.eat().toLowerCase()); while (p.peek() === ',' && p.eat()); }
  let having: ((c: Ctx) => boolean) | null = null; if (p.maybe('HAVING')) having = cond(p);
  const agg = groupBy.length > 0 || items.some((i) => /\(/.test(i.name)) || !!having;
  let ctxs: Ctx[];
  if (agg) { const m = new Map<string, Row[]>(); for (const r of rows) { const k = JSON.stringify(groupBy.map((g) => col(r, g))); m.set(k, [...(m.get(k) ?? []), r]); } if (!groupBy.length && !m.size) m.set('', []); ctxs = [...m.values()].map((g) => ({ row: g[0] ?? {}, group: g })); if (having) ctxs = ctxs.filter((c) => having!(c)); } else ctxs = rows.map((r) => ({ row: r }));
  let outCols: string[] = []; const star = items.some((i) => i.star);
  outCols = items.flatMap((i) => (i.star ? cols : [i.name]));
  let out = ctxs.map((c) => ({ c, v: items.flatMap((i) => (i.star ? cols.map((x, k) => c.row[joined[k]] ?? c.row[x]) : [i.f(c)])) }));
  if (p.maybe('ORDER')) {
    p.eat('BY'); const key = p.peek().toLowerCase(); const at = outCols.indexOf(key); const startAt = p.i; const f = at < 0 ? operand(p) : (p.eat(), null); let desc = false; if (p.maybe('DESC')) desc = true; else p.maybe('ASC'); void startAt;
    const val = (o: { c: Ctx; v: any[] }) => (f ? f(o.c) : o.v[at]); out.sort((a, b) => { const x = val(a), y = val(b); return (x < y ? -1 : x > y ? 1 : 0) * (desc ? -1 : 1); });
  }
  if (p.maybe('LIMIT')) out = out.slice(0, Number(p.eat()));
  if (p.peek() !== undefined) throw new Error(`unexpected ${p.peek()}`);
  void star; return { cols: outCols, rows: out.map((o) => o.v) };
}
const table = (cols: string[], rows: any[][], cls = '') => h('table', { class: `sqlt ${cls}` }, h('thead', {}, h('tr', {}, ...cols.map((c) => h('th', {}, c)))), h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((v) => h('td', { class: typeof v === 'number' ? 'num' : '' }, v === null ? 'NULL' : String(v)))))));
const mount: Mount = (el, lang, o) => {
  const w = S[lang]; const fresh = (): Db => JSON.parse(JSON.stringify(o.tables)); let db = fresh();
  const qs: string[] = o.queries ?? [], area = h('textarea', { class: 'sqlq ltr', rows: 4, spellcheck: false, 'aria-label': w.label, dir: 'ltr' }), result = h('div', { class: 'sqlr' }), msg = say(), state = h('div', { class: 'sqls' });
  area.value = qs[0] ?? ''; const sel = h('select', { 'aria-label': w.preset, onchange: () => { area.value = qs[Number(sel.value)]; } }, ...qs.map((q, i) => h('option', { value: String(i) }, q.length > 56 ? q.slice(0, 54) + '…' : q)));
  const show = () => state.replaceChildren(h('b', {}, w.tables), ...(o.show ?? Object.keys(db)).map((n: string) => h('div', { class: 'sqlt-wrap' }, h('code', { class: 'ltr' }, n), table(db[n].cols, db[n].rows))));
  const run = () => { try { const r = exec(db, area.value); msg.classList.remove('bad'); if ('changed' in r) { msg.textContent = w.changed(r.changed); result.replaceChildren(); show(); } else { msg.textContent = r.rows.length ? w.rows(r.rows.length) : w.none; result.replaceChildren(table(r.cols, r.rows, 'res')); } } catch (e) { msg.classList.add('bad'); msg.textContent = w.err + (e as Error).message; } };
  el.append(h('div', { class: 'sqlx' }, qs.length > 1 ? sel : '', area, row(btn(w.run, run), btn(w.reset, () => { db = fresh(); show(); result.replaceChildren(); msg.textContent = ''; })), msg, result, state)); show();
};
export default mount;
export { exec };
