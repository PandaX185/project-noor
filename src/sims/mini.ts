// A small teaching language. It runs a program and records every step, so a page can move forwards and backwards through it.
export type T = [en: string, ar: string];
type Env = { vars: Map<string, Val>; up: Env | null; self?: Rec; cls?: Cls };
export class List { id = 0; constructor(public items: Val[]) {} }
export class Rec { id = 0; constructor(public map: Map<string, Val>, public cls: Cls | null) {} }
class Fn { constructor(public name: string, public params: string[], public body: Node[] | Ex, public env: Env, public line: number, public self?: Rec, public cls?: Cls) {} }
class Cls { constructor(public name: string, public up: Cls | null, public fns: Map<string, Fn>) {} find(n: string): Fn | undefined { return this.fns.get(n) ?? this.up?.find(n); } }
class Builtin { constructor(public name: string, public run: (a: Val[], r: Runner, line: number) => Generator<void, Val>) {} }
export type Val = number | string | boolean | null | List | Rec | Fn | Cls | Builtin;
type Tok = { t: 'num' | 'str' | 'id' | 'op'; v: string; at: number; end: number };
type Line = { toks: Tok[]; line: number; text: string; ind: number; kids: Line[] };
type Ex = { k: string; [x: string]: any };
type Node = { k: string; line: number; [x: string]: any };
export class Fail extends Error { constructor(public line: number, public msg: T, public val?: Val) { super(msg[0]); } }
const iso = (x: unknown) => `\u2066${x}\u2069`;
const say = (en: string, ar: string, ...a: unknown[]): T => [en, ar].map((s, l) => s.replace(/%(\d)/g, (_, i) => (l ? iso(a[+i]) : String(a[+i])))) as T;

/* ---------- reading ---------- */
const RE = /\s*(?:(\d+(?:\.\d+)?)|("[^"]*")|([\p{L}_][\p{L}\p{M}\p{N}_]*)|(->|\/\/|==|!=|<=|>=|[-+*/%<>=()[\]{}.,:]))/uy;
const KEY = new Set('if else while for in function return class extends try catch throw break continue and or not true false nothing this super is'.split(' '));
export function lex(text: string, line = 1): Tok[] {
  const out: Tok[] = []; let i = 0; const cut = text.replace(/("[^"]*")|#.*$/g, (_, s) => s ?? '').trimEnd();
  while (i < cut.length) {
    RE.lastIndex = i; const m = RE.exec(cut);
    if (!m) throw new Fail(line, say('I cannot read this part: %0', 'مش عارف أقرا الحتة دي: %0', cut.slice(i).trim()));
    const v = m[1] ?? m[2] ?? m[3] ?? m[4]; out.push({ t: m[1] ? 'num' : m[2] ? 'str' : m[3] ? 'id' : 'op', v, at: RE.lastIndex - v.length, end: RE.lastIndex }); i = RE.lastIndex;
  }
  return out;
}
class Parser {
  i = 0; constructor(public ts: Tok[], public line: number) {}
  get v() { return this.ts[this.i]?.t === 'str' ? '' : this.ts[this.i]?.v; }
  bad(): never { const x = this.ts[this.i]; throw new Fail(this.line, x ? say('Something is wrong near %0', 'فيه حاجة غلط عند %0', x.v) : ['This line is not finished', 'السطر ده ناقص']); }
  eat(v: string) { if (this.v !== v) this.bad(); this.i++; }
  is(v: string) { if (this.v === v) { this.i++; return true; } return false; }
  name() { const x = this.ts[this.i]; if (x?.t !== 'id' || KEY.has(x.v)) this.bad(); this.i++; return x.v; }
  end() { if (this.i < this.ts.length) this.bad(); }
  expr(): Ex {
    const s = this.i;
    if (this.ts[s]?.t === 'id' && this.ts[s + 1]?.v === '->') { const p = this.name(); this.i++; return { k: 'lam', params: [p], body: this.expr() }; }
    if (this.v === '(') { let j = s + 1; while (this.ts[j]?.t === 'id' || this.ts[j]?.v === ',') j++; if (this.ts[j]?.v === ')' && this.ts[j + 1]?.v === '->') { const params = this.ts.slice(s + 1, j).filter((x) => x.t === 'id').map((x) => x.v); this.i = j + 2; return { k: 'lam', params, body: this.expr() }; } }
    return this.lvl(0);
  }
  lvl(n: number): Ex {
    const L = [['or'], ['and'], ['not'], ['==', '!=', '<', '>', '<=', '>=', 'is', 'in'], ['+', '-'], ['*', '/', '//', '%']];
    if (n === 2) return this.is('not') ? { k: 'not', a: this.lvl(2) } : this.lvl(3);
    if (n === 6) return this.is('-') ? { k: 'neg', a: this.lvl(6) } : this.post();
    let a = this.lvl(n + 1); while (this.v && L[n].includes(this.v)) { const op = this.v; this.i++; a = { k: 'bin', op, a, b: this.lvl(n + 1) }; if (n === 3) break; } return a;
  }
  args(close: string) { const out: Ex[] = []; if (this.is(close)) return out; do out.push(this.expr()); while (this.is(',')); this.eat(close); return out; }
  post(): Ex {
    let a = this.prim();
    for (;;) { if (this.is('(')) a = { k: 'call', f: a, args: this.args(')') }; else if (this.is('[')) { a = { k: 'idx', a, i: this.expr() }; this.eat(']'); } else if (this.is('.')) { const x = this.ts[this.i++]; if (x?.t !== 'id') { this.i--; this.bad(); } a = { k: 'dot', a, n: x.v }; } else return a; }
  }
  prim(): Ex {
    const x = this.ts[this.i]; if (!x) this.bad();
    if (x.t === 'num') { this.i++; return { k: 'lit', v: Number(x.v) }; }
    if (x.t === 'str') { this.i++; return { k: 'lit', v: x.v.slice(1, -1) }; }
    if (this.is('(')) { const e = this.expr(); this.eat(')'); return e; }
    if (this.is('[')) return { k: 'list', a: this.args(']') };
    if (this.is('{')) { const m: [string, Ex][] = []; if (this.is('}')) return { k: 'rec', m }; do { const y = this.ts[this.i++]; if (!y || y.t === 'op') { this.i--; this.bad(); } this.eat(':'); m.push([y.t === 'str' ? y.v.slice(1, -1) : y.v, this.expr()]); } while (this.is(',')); this.eat('}'); return { k: 'rec', m }; }
    const c: Record<string, Val> = { true: true, false: false, nothing: null }; if (x.v in c && x.t === 'id') { this.i++; return { k: 'lit', v: c[x.v] }; }
    if (this.is('this')) return { k: 'this' }; if (this.is('super')) return { k: 'super' };
    return { k: 'var', n: this.name() };
  }
}
export const parseExpr = (src: string) => { const p = new Parser(lex(src), 1), e = p.expr(); p.end(); return e; };
function tree(src: string): Line[] {
  const root: Line = { toks: [], line: 0, text: '', ind: -1, kids: [] }, st = [root];
  src.split('\n').forEach((text, i) => { const toks = lex(text, i + 1); if (!toks.length) return; const ind = text.length - text.trimStart().length; while (st[st.length - 1].ind >= ind) st.pop(); const up = st[st.length - 1]; if (up.kids.length && up.kids[0].ind !== ind) throw new Fail(i + 1, ['The spaces at the start of this line do not match its neighbours', 'المسافات اللي في أول السطر مش زي السطور اللي جنبه']); const n = { toks, line: i + 1, text, ind, kids: [] }; up.kids.push(n); st.push(n); });
  return root.kids;
}
function block(ls: Line[], inClass = false): Node[] {
  const out: Node[] = [];
  for (let i = 0; i < ls.length; i++) {
    const l = ls[i], p = new Parser(l.toks, l.line), v = p.v, node = (k: string, x = {}) => out.push({ k, line: l.line, ...x });
    const open = () => { if (p.v !== ':') throw new Fail(l.line, ['A colon ( : ) is missing at the end of this line', 'ناقص نقطتين ( : ) في آخر السطر ده']); p.i++; p.end(); if (!l.kids.length) throw new Fail(l.line, ['The lines inside this block must be indented', 'السطور اللي جوّه البلوك ده لازم يبقى قبلها مسافات']); return block(l.kids); };
    const cond = () => { const a = p.i, c = p.expr(); return { c, txt: l.text.slice(l.toks[a].at, l.toks[p.i - 1].end) }; };
    if (v === 'if') { p.i++; const arms = [{ ...cond(), line: l.line, body: open() }]; let els: Node[] | undefined; while (ls[i + 1]?.toks[0].v === 'else' && !els) { const e = ls[++i], q = new Parser(e.toks, e.line); q.i = 1; const save = p; void save; if (q.is('if')) { const a = q.i, c = q.expr(); const txt = e.text.slice(e.toks[a].at, e.toks[q.i - 1].end); q.eat(':'); arms.push({ c, txt, line: e.line, body: block(e.kids) }); } else { q.eat(':'); els = block(e.kids); (els as any).line = e.line; } } node('if', { arms, els }); continue; }
    if (v === 'else') throw new Fail(l.line, ['This else has no if above it', 'الـ else دي مفيش if فوقها']);
    if (v === 'while') { p.i++; node('while', { ...cond(), body: open() }); continue; }
    if (v === 'for') { p.i++; const n = p.name(); p.eat('in'); const e = p.expr(); node('for', { n, e, body: open() }); continue; }
    if (v === 'function') { p.i++; const n = p.name(); p.eat('('); const params: string[] = []; if (!p.is(')')) { do params.push(p.name()); while (p.is(',')); p.eat(')'); } node('fn', { n, params, body: open() }); continue; }
    if (v === 'class') { p.i++; const n = p.name(), up = p.is('extends') ? p.name() : null; node('class', { n, up, body: open() }); continue; }
    if (v === 'try') { p.i++; const body = open(), c = ls[++i]; if (c?.toks[0].v !== 'catch') throw new Fail(l.line, ['A try needs a catch below it', 'الـ try محتاجة catch تحتها']); const q = new Parser(c.toks, c.line); q.i = 1; const n = q.name(); q.eat(':'); node('try', { body, n, cl: c.line, h: block(c.kids) }); continue; }
    if (l.kids.length) throw new Fail(l.kids[0].line, ['This line has extra spaces in front of it', 'السطر ده قدامه مسافات زيادة']);
    if (inClass) p.bad();
    if (v === 'return') { p.i++; node('ret', { e: p.i < l.toks.length ? p.expr() : null }); } else if (v === 'throw') { p.i++; node('throw', { e: p.expr() }); } else if (v === 'break' || v === 'continue') { p.i++; node(v); } else { const a = p.expr(); if (p.is('=')) { if (!['var', 'idx', 'dot'].includes(a.k)) { p.i--; p.bad(); } node('set', { a, e: p.expr(), txt: l.text.slice(l.toks[0].at, l.toks.find((t) => t.v === '=' && t.t === 'op')!.at).trim() }); } else node('ex', { e: a }); }
    p.end();
  }
  return out;
}

/* ---------- running ---------- */
export type Cell = { t: 'num' | 'txt' | 'yes' | 'none' | 'ref'; v: string; id?: number };
export type Obj = { id: number; kind: string; rows: [string, Cell][] };
export interface Snap { line: number; note: T; frames: { name: string; vars: [string, Cell][] }[]; heap: Obj[]; out: string[]; err?: boolean; tag: string }
let depth = 0;
/** Shows a value. Chains that loop back on themselves are cut off instead of shown forever. */
export function show(v: Val, inner = false): string {
  if (depth > 4 && (v instanceof List || v instanceof Rec)) return '…';
  depth++; try { return show0(v, inner); } finally { depth--; }
}
function show0(v: Val, inner = false): string {
  if (v === null) return 'nothing'; if (typeof v === 'string') return inner ? `"${v}"` : v; if (v instanceof List) return `[${v.items.map((x) => show(x, true)).join(', ')}]`;
  if (v instanceof Rec) return `${v.cls ? v.cls.name : ''}{${[...v.map].map(([k, x]) => `${k}: ${x instanceof Rec && x.cls ? x.cls.name : show(x, true)}`).join(', ')}}`; if (v instanceof Fn) return `function ${v.name}`; if (v instanceof Cls) return `class ${v.name}`; if (v instanceof Builtin) return v.name; return String(v);
}
const kind = (v: Val) => (v === null ? 'nothing' : typeof v === 'number' ? 'number' : typeof v === 'string' ? 'text' : typeof v === 'boolean' ? 'boolean' : v instanceof List ? 'list' : v instanceof Rec ? v.cls?.name ?? 'record' : 'function');
const same = (a: Val, b: Val): boolean => a === b || (a instanceof List && b instanceof List && a.items.length === b.items.length && a.items.every((x, i) => same(x, b.items[i]))) || (a instanceof Rec && b instanceof Rec && !a.cls && a.map.size === b.map.size && [...a.map].every(([k, x]) => b.map.has(k) && same(x, b.map.get(k)!)));
type Done = undefined | { k: 'ret'; v: Val } | { k: 'break' | 'continue' };
class Runner {
  snaps: Snap[] = []; out: string[] = []; ids = 0; top: Env = { vars: new Map(), up: null }; frames: { name: string; env: Env }[] = [{ name: 'main', env: this.top }]; env = this.top; max = 1500; depth = 40;
  fail(line: number, en: string, ar: string, ...a: unknown[]): never { throw new Fail(line, say(en, ar, ...a)); }
  obj<X extends List | Rec>(o: X) { o.id = ++this.ids; return o; }
  cell(v: Val): Cell { return v instanceof List || v instanceof Rec ? { t: 'ref', v: show(v), id: v.id } : { t: v === null ? 'none' : typeof v === 'number' ? 'num' : typeof v === 'boolean' ? 'yes' : 'txt', v: show(v, true) }; }
  snap(line: number, tag: string, note: T, err = false) {
    if (this.snaps.length >= this.max) throw new Fail(line, ['Stopped after too many steps. This loop probably never ends', 'وقّفته بعد خطوات كتير جدًا. غالبًا اللفّة دي عمرها ما بتخلص']);
    const heap = new Map<number, Obj>(); const visit = (v: Val) => { if (!(v instanceof List || v instanceof Rec) || heap.has(v.id)) return; const o: Obj = { id: v.id, kind: v instanceof List ? 'list' : v.cls?.name ?? 'record', rows: [] }; heap.set(v.id, o); const es: [string, Val][] = v instanceof List ? v.items.map((x, i) => [String(i), x]) : [...v.map]; o.rows = es.map(([k, x]) => [k, this.cell(x)]); es.forEach(([, x]) => visit(x)); };
    const frames = this.frames.map((f) => { const vars: [string, Val][] = [...f.env.vars].filter(([, v]) => !(v instanceof Cls || (v instanceof Fn && v.name !== '→'))); if (f.env.self) vars.unshift(['this', f.env.self]); vars.forEach(([, v]) => visit(v)); return { name: f.name, vars: vars.map(([k, v]) => [k, this.cell(v)] as [string, Cell]) }; });
    this.snaps.push({ line, tag, note, frames, heap: [...heap.values()].sort((a, b) => a.id - b.id), out: [...this.out], err });
  }
  look(n: string, line: number): Val { for (let e: Env | null = this.env; e; e = e.up) if (e.vars.has(n)) return e.vars.get(n)!; if (n in BUILT) return BUILT[n]; return this.fail(line, 'There is no variable called %0 here', 'مفيش هنا variable اسمه %0', n); }
  *call(f: Val, args: Val[], line: number, self?: Rec): Generator<void, Val> {
    if (f instanceof Builtin) return yield* f.run(args, this, line);
    if (f instanceof Cls) { const o = this.obj(new Rec(new Map(), f)), c = f.find('new'); if (c) yield* this.call(c, args, line, o); else if (args.length) this.fail(line, '%0 takes no values', '%0 مبياخدش قيم', f.name); return o; }
    if (!(f instanceof Fn)) return this.fail(line, 'This is not a function, so it cannot be called', 'دي مش function، فمينفعش تتنادى');
    if (args.length !== f.params.length) this.fail(line, '%0 expects %1 values but got %2', '%0 مستنية %1 قيم ووصلها %2', f.name, f.params.length, args.length);
    if (this.frames.length > this.depth) this.fail(line, 'Stack overflow: too many calls are waiting', 'Stack overflow: نداءات كتير قوي مستنية بعض');
    const env: Env = { vars: new Map(f.params.map((p, i) => [p, args[i]])), up: f.env, self: self ?? f.self ?? f.env.self, cls: f.cls ?? f.env.cls }, back = this.env; const label = f.cls ? `${(self ?? f.self)?.cls?.name ?? f.cls.name}.${f.name}` : f.name === '→' ? `${f.params.join(', ')} -> …` : f.name;
    this.frames.push({ name: label, env }); this.env = env;
    try {
      this.snap(f.line, 'call', args.length ? say('Go into %0 with %1', 'ادخل %0 ومعاك %1', label, f.params.map((p, i) => `${p} = ${show(args[i], true)}`).join(', ')) : say('Go into %0', 'ادخل %0', label)); yield;
      let r: Val = null, at = f.line; if (Array.isArray(f.body)) { const d: Done = yield* this.body(f.body); if (d?.k === 'ret') { r = d.v; at = this.last; } } else r = yield* this.ev(f.body, f.line);
      if (r !== null || (Array.isArray(f.body) && f.name !== 'new')) { this.snap(at, 'ret', r === null ? say('%0 is finished', '%0 خلصت', label) : say('%0 gives back %1', '%0 رجّعت %1', label, show(r, true))); yield; }
      return r;
    } finally { this.frames.pop(); this.env = back; }
  }
  last = 0;
  *ev(e: Ex, line: number): Generator<void, Val> {
    switch (e.k) {
      case 'lit': return e.v;
      case 'var': return this.look(e.n, line);
      case 'this': { for (let x: Env | null = this.env; x; x = x.up) if (x.self) return x.self; return this.fail(line, '“this” only means something inside a class', 'الـ this ليها معنى جوّه class بس'); }
      case 'list': { const a: Val[] = []; for (const x of e.a) a.push(yield* this.ev(x, line)); return this.obj(new List(a)); }
      case 'rec': { const m = new Map<string, Val>(); for (const [k, x] of e.m) m.set(k, yield* this.ev(x, line)); return this.obj(new Rec(m, null)); }
      case 'lam': return new Fn('→', e.params, e.body, this.env, line);
      case 'not': return !this.yes(yield* this.ev(e.a, line), line);
      case 'neg': { const a = yield* this.ev(e.a, line); return typeof a === 'number' ? -a : this.fail(line, 'Only numbers can be negative', 'الأرقام بس اللي ينفع تبقى سالبة'); }
      case 'idx': return this.at(yield* this.ev(e.a, line), yield* this.ev(e.i, line), line);
      case 'dot': { if (e.a.k === 'super') { const p = this.env.cls?.up?.find(e.n), me = yield* this.ev({ k: 'this' }, line); return p ? new Fn(p.name, p.params, p.body, p.env, p.line, me as Rec, p.cls) : this.fail(line, 'The parent has no %0', 'الأب مفيهوش %0', e.n); } const a = yield* this.ev(e.a, line); if (a instanceof Rec) { if (a.map.has(e.n)) return a.map.get(e.n)!; const f = a.cls?.find(e.n); if (f) return new Fn(f.name, f.params, f.body, f.env, f.line, a, f.cls); if (e.n === 'copy' && !a.cls) return new Builtin('copy', function* (_, r) { return r.obj(new Rec(new Map(a.map), null)); }); return this.fail(line, 'This %0 has nothing called %1', 'الـ %0 ده مفيهوش حاجة اسمها %1', kind(a), e.n); } return this.method(a, e.n, line); }
      case 'call': { const f = yield* this.ev(e.f, line), a: Val[] = []; for (const x of e.args) a.push(yield* this.ev(x, line)); return yield* this.call(f, a, line, f instanceof Fn ? f.self : undefined); }
      case 'bin': {
        const a = yield* this.ev(e.a, line); if (e.op === 'and') return this.yes(a, line) && this.yes(yield* this.ev(e.b, line), line); if (e.op === 'or') return this.yes(a, line) || this.yes(yield* this.ev(e.b, line), line);
        const b = yield* this.ev(e.b, line); if (e.op === '==') return same(a, b); if (e.op === '!=') return !same(a, b); if (e.op === 'is') return a === b;
        if (e.op === 'in') return b instanceof List ? b.items.some((x) => same(x, a)) : b instanceof Rec ? b.map.has(show(a)) : typeof b === 'string' ? b.includes(show(a)) : this.fail(line, 'Cannot look inside a %0', 'مينفعش ندوّر جوّه %0', kind(b));
        if (e.op === '+' && typeof a === 'string' && typeof b === 'string') return a + b; if (e.op === '+' && a instanceof List && b instanceof List) return this.obj(new List([...a.items, ...b.items]));
        if (typeof a === 'string' && typeof b === 'string' && '<>='.includes(e.op[0])) return e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b;
        if (typeof a !== 'number' || typeof b !== 'number') return this.fail(line, 'Cannot use %0 between %1 and %2', 'مينفعش %0 بين %1 و %2', e.op, kind(a), kind(b));
        if (b === 0 && (e.op === '/' || e.op === '//' || e.op === '%')) return this.fail(line, 'Division by zero', 'قسمة على صفر');
        return ({ '+': () => a + b, '-': () => a - b, '*': () => a * b, '/': () => a / b, '//': () => Math.floor(a / b), '%': () => a - b * Math.floor(a / b), '<': () => a < b, '>': () => a > b, '<=': () => a <= b, '>=': () => a >= b } as Record<string, () => Val>)[e.op]();
      }
    }
    return this.fail(line, 'I do not understand this', 'مش فاهم دي');
  }
  yes(v: Val, line: number): boolean { return typeof v === 'boolean' ? v : this.fail(line, 'A condition must be true or false, not %0', 'الشرط لازم يبقى true أو false، مش %0', kind(v)); }
  at(a: Val, i: Val, line: number): Val {
    if (a instanceof Rec) { const k = show(i); return a.map.has(k) ? a.map.get(k)! : this.fail(line, 'There is no key %0', 'مفيش مفتاح اسمه %0', k); }
    if (!(a instanceof List) && typeof a !== 'string') return this.fail(line, 'A %0 has no positions', 'الـ %0 ملوش أماكن', kind(a)); const s = a instanceof List ? a.items : [...a];
    if (typeof i !== 'number' || i % 1 || i < 0 || i >= s.length) return s.length === 0 ? this.fail(line, 'It is empty, so there is no position %0', 'ده فاضي، فمفيش مكان %0', show(i)) : this.fail(line, 'Position %0 does not exist. The last one is %1', 'المكان %0 مش موجود. آخر مكان %1', show(i), s.length - 1); return s[i];
  }
  method(a: Val, n: string, line: number): Val {
    const b = (f: (x: Val[], r: Runner) => Val) => new Builtin(n, function* (x, r) { return f(x, r); });
    if (a instanceof List) { if (n === 'add') return b((x) => { a.items.push(x[0]); return null; }); if (n === 'pop') return b((x) => { if (!a.items.length) this.fail(line, 'The list is empty', 'القايمة فاضية'); const i = x.length ? x[0] : a.items.length - 1; if (typeof i !== 'number' || !Number.isInteger(i) || i < 0 || i >= a.items.length) this.fail(line, 'Position %0 does not exist. The last one is %1', 'مفيش مكان رقم %0. آخر واحد %1', show(i), a.items.length - 1); return a.items.splice(i as number, 1)[0]; }); if (n === 'copy') return b((_, r) => r.obj(new List([...a.items]))); if (n === 'sort') return b(() => { a.items.sort((x, y) => (typeof x === 'number' ? x - (y as number) : show(x) < show(y) ? -1 : 1)); return null; }); }
    if (typeof a === 'string') { if (n === 'upper') return b(() => a.toUpperCase()); if (n === 'lower') return b(() => a.toLowerCase()); if (n === 'split') return b((x, r) => r.obj(new List(a.split(show(x[0]))))); if (n === 'trim') return b(() => a.trim()); if (n === 'replace') return b((x) => a.replaceAll(show(x[0]), show(x[1]))); }
    return this.fail(line, 'A %0 cannot do %1', 'الـ %0 ميعرفش يعمل %1', kind(a), n);
  }
  *put(t: Ex, v: Val, line: number): Generator<void, void> {
    if (t.k === 'var') { this.env.vars.set(t.n, v); return; } const o = yield* this.ev(t.a, line);
    if (t.k === 'dot') { if (!(o instanceof Rec)) return this.fail(line, 'A %0 has no fields to set', 'الـ %0 مفيهوش خانات تتغير', kind(o)); o.map.set(t.n, v); return; }
    const i = yield* this.ev(t.i, line); if (o instanceof Rec) { o.map.set(show(i), v); return; } if (typeof o === 'string') this.fail(line, 'Text cannot be changed in place. Make a new text instead', 'الـ text مينفعش يتغير في مكانه. اعمل واحد جديد'); this.at(o, i, line); (o as List).items[i as number] = v;
  }
  *body(ns: Node[]): Generator<void, Done> { for (const n of ns) { const d: Done = yield* this.exec(n); if (d) return d; } return undefined; }
  *exec(n: Node): Generator<void, Done> {
    const { line } = n;
    switch (n.k) {
      case 'set': { const v = yield* this.ev(n.e, line); yield* this.put(n.a, v, line); this.snap(line, 'set', v instanceof Fn ? say('%0 now holds a function', '%0 بقى شايل function', n.txt) : say('%0 is now %1', '%0 بقى %1', n.txt, show(v, true))); yield; return; }
      case 'ex': { const k = this.out.length; const v = yield* this.ev(n.e, line); const p = this.out.length > k && n.e.k === 'call' && n.e.f.n === 'print'; const m = n.e.k === 'call' && n.e.f.k === 'dot' && !(n.e.f.a.k === 'super'); if (p) this.snap(line, 'print', say('Show %0 on the screen', 'اعرض %0 على الشاشة', this.out[this.out.length - 1])); else if (m || v !== null) this.snap(line, 'ex', ['This line is finished', 'السطر ده خلص']); yield; return; }
      case 'if': { for (const a of n.arms) { const y = this.yes(yield* this.ev(a.c, a.line), a.line); this.snap(a.line, 'cond', y ? say('%0 is true, so go inside', '%0 طلع true، ادخل جوّه', a.txt) : say('%0 is false, so skip it', '%0 طلع false، عدّيه', a.txt)); yield; if (y) return yield* this.body(a.body); } if (n.els) return yield* this.body(n.els); return; }
      case 'while': for (;;) { const y = this.yes(yield* this.ev(n.c, line), line); this.snap(line, 'cond', y ? say('%0 is true, so go round again', '%0 طلع true، لفّ كمان مرة', n.txt) : say('%0 is false, so leave the loop', '%0 طلع false، اخرج من الـ loop', n.txt)); yield; if (!y) return; const d: Done = yield* this.body(n.body); if (d?.k === 'ret') return d; if (d?.k === 'break') return; }
      case 'for': { const o = yield* this.ev(n.e, line); const it: Val[] = o instanceof List ? o.items : typeof o === 'string' ? [...o] : o instanceof Rec ? [...o.map.keys()] : this.fail(line, 'Cannot go through a %0 one by one', 'مينفعش نمشي على %0 واحدة واحدة', kind(o)); for (let i = 0; i < it.length; i++) { this.env.vars.set(n.n, it[i]); this.snap(line, 'loop', say('Next one: %0 = %1', 'اللي بعده: %0 = %1', n.n, show(it[i], true))); yield; const d: Done = yield* this.body(n.body); if (d?.k === 'ret') return d; if (d?.k === 'break') break; } this.snap(line, 'cond', ['Nothing is left, so leave the loop', 'مفيش حاجة فاضلة، اخرج من الـ loop']); yield; return; }
      case 'fn': this.env.vars.set(n.n, new Fn(n.n, n.params, n.body, this.env, line)); this.snap(line, 'def', say('Remember how to do %0. Nothing runs yet', 'احفظ %0 بتتعمل إزاي. لسه مفيش حاجة اتنفّذت', n.n)); yield; return;
      case 'class': { const up = n.up ? this.look(n.up, line) : null; if (up && !(up instanceof Cls)) this.fail(line, '%0 is not a class', '%0 مش class', n.up); const c = new Cls(n.n, up as Cls | null, new Map()); for (const f of n.body) { if (f.k !== 'fn') this.fail(f.line, 'Only functions can go directly inside a class', 'جوّه الـ class على طول ينفع functions بس'); c.fns.set(f.n, new Fn(f.n, f.params, f.body, this.env, f.line, undefined, c)); } this.env.vars.set(n.n, c); this.snap(line, 'def', say('Remember the plan of %0. No object exists yet', 'احفظ تصميم %0. لسه مفيش ولا object', n.n)); yield; return; }
      case 'ret': { const v = n.e ? yield* this.ev(n.e, line) : null; this.last = line; return { k: 'ret', v }; }
      case 'throw': { const v = yield* this.ev(n.e, line); throw new Fail(line, [show(v), show(v)], v); }
      case 'try': { const depth = this.frames.length, env = this.env; try { return yield* this.body(n.body); } catch (e) { if (!(e instanceof Fail) || this.snaps.length >= this.max) throw e; this.frames.length = depth; this.env = env; env.vars.set(n.n, e.val ?? e.msg[0]); this.snap(n.cl, 'catch', say('Caught it: %0', 'اتمسك: %0', e.msg[0])); yield; return yield* this.body(n.h); } }
      case 'break': case 'continue': this.snap(line, n.k, n.k === 'break' ? ['Leave the loop now', 'اخرج من الـ loop حالًا'] : ['Skip the rest and take the next one', 'سيب الباقي وخد اللي بعده']); yield; return { k: n.k };
    }
    return;
  }
}
const B = (name: string, n: number, f: (a: Val[], r: Runner, line: number) => Val) => new Builtin(name, function* (a, r, line) { if (n >= 0 && a.length !== n) r.fail(line, '%0 expects %1 values but got %2', '%0 مستنية %1 قيم ووصلها %2', name, n, a.length); return f(a, r, line); });
const num = (v: Val, r: Runner, line: number) => (typeof v === 'number' ? v : r.fail(line, 'A number is needed here, not %0', 'محتاجين number هنا، مش %0', kind(v)));
const arr = (v: Val, r: Runner, line: number) => (v instanceof List ? v.items : r.fail(line, 'A list is needed here, not %0', 'محتاجين list هنا، مش %0', kind(v)));
const BUILT: Record<string, Builtin> = {
  print: B('print', -1, (a, r) => { r.out.push(a.map((x) => show(x)).join(' ')); return null; }),
  length: B('length', 1, ([a], r, l) => (a instanceof List ? a.items.length : typeof a === 'string' ? [...a].length : a instanceof Rec ? a.map.size : r.fail(l, 'A %0 has no length', 'الـ %0 ملوش طول', kind(a)))),
  text: B('text', 1, ([a]) => show(a)), type: B('type', 1, ([a]) => kind(a)),
  number: B('number', 1, ([a], r, l) => (typeof a === 'number' ? a : typeof a === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(a) ? Number(a) : r.fail(l, 'Cannot turn %0 into a number', 'مش عارف أحوّل %0 لـ number', show(a, true)))),
  floor: B('floor', 1, ([a], r, l) => Math.floor(num(a, r, l))), round: B('round', 1, ([a], r, l) => Math.round(num(a, r, l))),
  range: B('range', 2, ([a, b], r, l) => new List(Array.from({ length: Math.max(0, Math.min(2000, num(b, r, l) - num(a, r, l))) }, (_, i) => (a as number) + i))),
  map: new Builtin('map', function* (a, r, l) { const o: Val[] = []; for (const x of arr(a[0], r, l)) o.push(yield* r.call(a[1], [x], l)); return r.obj(new List(o)); }),
  filter: new Builtin('filter', function* (a, r, l) { const o: Val[] = []; for (const x of arr(a[0], r, l)) if (r.yes(yield* r.call(a[1], [x], l), l)) o.push(x); return r.obj(new List(o)); }),
  reduce: new Builtin('reduce', function* (a, r, l) { let v = a[2]; for (const x of arr(a[0], r, l)) v = yield* r.call(a[1], [v, x], l); return v; }),
};
export interface Trace { src: string; snaps: Snap[]; out: string[]; error?: { line: number; msg: T } }
export function run(src: string): Trace {
  const r = new Runner(); let error: Trace['error'];
  try { for (const _ of r.body(block(tree(src)))) void _; } catch (e) { if (!(e instanceof Fail)) throw e; error = { line: e.line, msg: e.msg }; r.max = Infinity; if (r.snaps.length) r.snap(e.line, 'err', e.msg, true); }
  return { src, snaps: r.snaps, out: r.out, error };
}
/** Colour a line of code. */
export function paint(line: string): [string, string][] {
  const out: [string, string][] = []; let last = 0;
  for (const m of line.matchAll(/(#.*$)|("[^"]*")|([\p{L}_][\p{L}\p{M}\p{N}_]*)|(\d+(?:\.\d+)?)/gu)) { if (m.index > last) out.push(['', line.slice(last, m.index)]); out.push([m[1] ? 'com' : m[2] ? 'str' : m[4] ? 'num' : KEY.has(m[3]) ? 'kw' : m[3] in BUILT ? 'fn' : '', m[0]]); last = m.index + m[0].length; }
  if (last < line.length) out.push(['', line.slice(last)]); return out;
}
