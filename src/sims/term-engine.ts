// A tiny shell and a tiny Git, running in memory, so the lessons can be tried for real.
// It is not a clone of bash or Git: it covers what the lessons teach, and says so plainly when something is not supported.
export class Fail extends Error {}
const fail = (m: string): never => { throw new Fail(m); };

/* ---------------- helpers ---------------- */
const fnv = (s: string, seed = 2166136261) => { let h = seed >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
const hash40 = (s: string) => [1, 2, 3, 4, 5].map((k) => fnv(s, 2166136261 + k * 7919).toString(16).padStart(8, '0')).join('');
const lines = (s: string) => (s === '' ? [] : s.replace(/\n$/, '').split('\n'));
const glob = (pat: string) => new RegExp(`^${pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]')}$`);

/** Line diff: returns ['  line' | '- line' | '+ line'] using the longest common subsequence. */
export function diffLines(a: string[], b: string[]): string[] {
  const n = a.length, m = b.length, L: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: string[] = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { out.push(` ${a[i]}`); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) out.push(`-${a[i++]}`); else out.push(`+${b[j++]}`); }
  while (i < n) out.push(`-${a[i++]}`); while (j < m) out.push(`+${b[j++]}`);
  return out;
}

/* ---------------- git data ---------------- */
type Tree = Record<string, string>;
export interface Commit { id: string; parents: string[]; tree: Tree; msg: string; n: number }
export class Store { commits = new Map<string, Commit>(); branches: Record<string, string> = {}; }
interface Merging { name: string; conflicts: Set<string>; theirs: string }
export class Git {
  commits = new Map<string, Commit>(); branches: Record<string, string> = {}; headBranch: string | null = 'main'; detached = '';
  index: Tree = {}; merging: Merging | null = null; remotes: Record<string, string> = {}; remoteRefs: Record<string, string> = {}; upstream: Record<string, string> = {};
  stash: Tree[] = []; ignore: string[] = [];
  constructor(public root: string) {}
  get head(): string { return this.headBranch ? this.branches[this.headBranch] ?? '' : this.detached; }
  tree(id: string): Tree { return id ? this.commits.get(id)!.tree : {}; }
  isAncestor(a: string, b: string): boolean { // is a reachable from b?
    const seen = new Set<string>(), q = [b];
    while (q.length) { const x = q.pop()!; if (x === a) return true; if (seen.has(x) || !x) continue; seen.add(x); q.push(...(this.commits.get(x)?.parents ?? [])); }
    return false;
  }
  ancestors(id: string): Set<string> { const s = new Set<string>(), q = [id]; while (q.length) { const x = q.pop()!; if (!x || s.has(x)) continue; s.add(x); q.push(...(this.commits.get(x)?.parents ?? [])); } return s; }
  mergeBase(a: string, b: string): string {
    const A = this.ancestors(a), common = [...this.ancestors(b)].filter((x) => A.has(x));
    // the best common ancestor is one that is not an ancestor of another common one
    const best = common.filter((x) => !common.some((y) => y !== x && this.ancestors(y).has(x))).sort((x, y) => this.commits.get(y)!.n - this.commits.get(x)!.n);
    return best[0] ?? '';
  }
  ignored(path: string) { return this.ignore.some((p) => { const q = p.replace(/\/$/, ''); return path.split('/').some((seg) => glob(q).test(seg)) || glob(q).test(path); }); }
}

/* ---------------- the machine ---------------- */
interface F { c: string; mode: number }
export interface Result { text: string; err: boolean; clear?: boolean }
export interface Init { files?: Record<string, string>; dirs?: string[]; cwd?: string; servers?: Record<string, string[]>; hostname?: string; setup?: string[] }

const HELP: Record<string, string> = {
  pwd: 'print the folder you are in', ls: 'list what is in a folder (-l details, -a hidden)', cd: 'go to another folder (cd .. goes up)', mkdir: 'make a folder (-p makes the parents too)', touch: 'make an empty file',
  cat: 'show a file', echo: 'print text (use > to write it into a file)', rm: 'delete files (-r for folders). There is no bin to restore from', cp: 'copy a file (-r for folders)', mv: 'move or rename',
  grep: 'find lines that contain a word (-i ignore case, -n numbers, -c count, -v invert)', wc: 'count lines (-l), words (-w) or bytes (-c)', sort: 'sort lines (-r reverse, -n numbers)', uniq: 'collapse repeated neighbours (-c counts)',
  head: 'first lines (-n 3)', tail: 'last lines (-n 3)', find: 'find files by name: find . -name "*.txt"', tree: 'draw the folders as a tree', chmod: 'change permissions: chmod +x file, chmod 644 file',
  history: 'commands you ran', clear: 'clear the screen', whoami: 'your user name', date: 'the date', git: 'version control: try git status',
};

export class Machine {
  files = new Map<string, F>(); dirs = new Set<string>(['/', '/home', '/home/nour', '/usr', '/usr/bin', '/tmp']);
  cwd = '/home/nour'; env: Record<string, string> = { HOME: '/home/nour', USER: 'nour', SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin' };
  repos = new Map<string, Git>(); servers = new Map<string, Store>(); counter = 0; ran: string[] = []; log: string[] = []; host: string;
  constructor(public init: Init = {}) {
    this.host = init.hostname ?? 'workshop';
    for (const d of init.dirs ?? []) this.mkdirs(this.abs(d));
    for (const [p, c] of Object.entries(init.files ?? {})) this.write(this.abs(p), c);
    if (init.cwd) this.cwd = this.abs(init.cwd);
    for (const [url, cmds] of Object.entries(init.servers ?? {})) this.buildServer(url, cmds);
    for (const c of init.setup ?? []) { this.exec(c); } this.ran = []; this.log = [];
  }
  /** A remote repository is built by running commands in a scratch machine, then keeping what was pushed. */
  buildServer(url: string, cmds: string[]) {
    const m = new Machine({ hostname: 'server' }); m.servers = this.servers; m.counter = this.counter;
    for (const c of cmds) m.exec(c.replace(/\{url\}/g, url));
    this.counter = m.counter; const g = [...m.repos.values()][0]; if (!g) return;
    const s = this.servers.get(url) ?? new Store(); for (const [id, c] of g.commits) s.commits.set(id, c); Object.assign(s.branches, g.branches); this.servers.set(url, s);
  }
  /** A teammate pushes a commit to the shared remote. */
  teammatePush(url: string, file: string, text: string, msg: string, branch = 'main') {
    const s = this.servers.get(url); if (!s) return false;
    const tip = s.branches[branch] ?? '', parent = tip ? s.commits.get(tip)! : undefined, tree = { ...(parent?.tree ?? {}), [file]: text };
    const n = ++this.counter, id = hash40(`${JSON.stringify([tip])}${JSON.stringify(tree)}${msg}${n}`);
    s.commits.set(id, { id, parents: tip ? [tip] : [], tree, msg, n }); s.branches[branch] = id; return true;
  }

  /* ----- paths and files ----- */
  abs(p: string) {
    if (p === '~' || p.startsWith('~/')) p = this.env.HOME + p.slice(1);
    const parts = (p.startsWith('/') ? p : `${this.cwd}/${p}`).split('/'), out: string[] = [];
    for (const s of parts) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s); }
    return '/' + out.join('/');
  }
  parent(p: string) { return p.replace(/\/[^/]*$/, '') || '/'; }
  base(p: string) { return p.slice(p.lastIndexOf('/') + 1); }
  isDir(p: string) { return this.dirs.has(p); }
  mkdirs(p: string) { let cur = ''; for (const s of p.split('/').filter(Boolean)) { cur += '/' + s; this.dirs.add(cur); } this.dirs.add('/'); }
  write(p: string, c: string, mode = 0o644) { this.mkdirs(this.parent(p)); this.files.set(p, { c, mode: this.files.get(p)?.mode ?? mode }); this.files.get(p)!.c = c; }
  children(dir: string) {
    const pre = dir === '/' ? '/' : dir + '/', names = new Set<string>();
    for (const d of this.dirs) if (d !== dir && d.startsWith(pre) && !d.slice(pre.length).includes('/')) names.add(d.slice(pre.length));
    for (const f of this.files.keys()) if (f.startsWith(pre) && !f.slice(pre.length).includes('/')) names.add(f.slice(pre.length));
    return [...names].sort();
  }
  allUnder(dir: string) { const pre = dir === '/' ? '/' : dir + '/'; return [...this.files.keys()].filter((f) => f.startsWith(pre)); }
  remove(p: string) { for (const f of this.allUnder(p)) this.files.delete(f); for (const d of [...this.dirs]) if (d === p || d.startsWith(p + '/')) this.dirs.delete(d); this.files.delete(p); }
  expand(args: string[]) {
    const out: string[] = [];
    for (const a of args) {
      if (!/[*?]/.test(a)) { out.push(a); continue; }
      const dir = a.includes('/') ? a.slice(0, a.lastIndexOf('/')) : '.', pat = glob(a.slice(a.lastIndexOf('/') + 1)), d = this.abs(dir);
      const hit = this.children(d).filter((n) => !n.startsWith('.') && pat.test(n)).map((n) => (a.includes('/') ? `${dir}/${n}` : n));
      out.push(...(hit.length ? hit : [a]));
    }
    return out;
  }
  repoAt(p: string): Git | undefined { let d = p; for (;;) { const g = this.repos.get(d); if (g) return g; if (d === '/') return undefined; d = this.parent(d); } }
  trackedWork(g: Git): Tree { // files of the working folder, relative to the repo root
    const t: Tree = {}; for (const f of this.allUnder(g.root)) { const r = f.slice(g.root.length + 1); if (!r.startsWith('.git/')) t[r] = this.files.get(f)!.c; } return t;
  }

  /* ----- running a line ----- */
  exec(line: string): Result {
    const raw = line.trim(); if (!raw) return { text: '', err: false };
    this.log.push(raw);
    let out = '', clear = false, err = false, skip = false;
    for (const seg of this.splitAnd(raw)) {
      if (skip && seg.op === '&&') continue; skip = false;
      try { const r = this.pipeline(seg.cmd); out += r.text; err = r.err; if (r.clear) clear = true; }
      catch (e) { if (!(e instanceof Fail)) throw e; out += e.message + '\n'; err = true; }
      if (err) skip = true;
    }
    if (!err) this.ran.push(raw);
    return { text: out.replace(/\n$/, ''), err, clear };
  }
  private splitAnd(s: string) {
    const out: { cmd: string; op: string }[] = []; let cur = '', q = '', op = ';';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) { cur += c; if (c === q) q = ''; continue; }
      if (c === '"' || c === "'") { q = c; cur += c; continue; }
      if (c === '&' && s[i + 1] === '&') { out.push({ cmd: cur, op }); cur = ''; op = '&&'; i++; continue; }
      if (c === ';') { out.push({ cmd: cur, op }); cur = ''; op = ';'; continue; }
      cur += c;
    }
    out.push({ cmd: cur, op }); return out.filter((x) => x.cmd.trim());
  }
  private tokenize(s: string) {
    const toks: { t: string; quoted: boolean }[] = []; let cur = '', has = false, q = '', quoted = false;
    const push = () => { if (has) toks.push({ t: cur, quoted }); cur = ''; has = false; quoted = false; };
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) { if (c === q) q = ''; else cur += q === '"' && c === '$' ? this.varAt(s, i, (n) => { i = n; }) : c; continue; }
      if (c === '"' || c === "'") { q = c; has = true; quoted = true; continue; }
      if (/\s/.test(c)) { push(); continue; }
      if (c === '|') { push(); toks.push({ t: '|', quoted: false }); continue; }
      if (c === '>') { push(); const app = s[i + 1] === '>'; if (app) i++; toks.push({ t: app ? '>>' : '>', quoted: false }); continue; }
      if (c === '$') { cur += this.varAt(s, i, (n) => { i = n; }); has = true; continue; }
      cur += c; has = true;
    }
    if (q) fail('the quote was never closed'); push(); return toks;
  }
  private varAt(s: string, i: number, set: (n: number) => void) {
    const m = /^\$([A-Za-z_][A-Za-z0-9_]*)/.exec(s.slice(i)); if (!m) return '$';
    set(i + m[0].length - 1); return this.env[m[1]] ?? '';
  }
  private pipeline(cmd: string): Result {
    const toks = this.tokenize(cmd); const stages: { t: string; quoted: boolean }[][] = [[]];
    for (const t of toks) { if (t.t === '|' && !t.quoted) stages.push([]); else stages.at(-1)!.push(t); }
    let input: string | null = null, last: Result = { text: '', err: false };
    for (const st of stages) {
      let redir: { op: string; to: string } | null = null; const words: string[] = [];
      for (let i = 0; i < st.length; i++) {
        if ((st[i].t === '>' || st[i].t === '>>') && !st[i].quoted) { redir = { op: st[i].t, to: st[i + 1]?.t ?? fail('syntax error: nothing after ' + st[i].t) }; i++; }
        else if (!st[i].quoted && /[*?]/.test(st[i].t) && words.length) words.push(...this.expand([st[i].t])); else words.push(st[i].t);
      }
      if (!words.length) fail('syntax error near |');
      const r = this.run(words[0], words.slice(1), input);
      if (redir) { const p = this.abs(redir.to); if (this.isDir(p)) fail(`${redir.to}: Is a directory`); if (!this.isDir(this.parent(p))) fail(`${redir.to}: No such file or directory`); const prev = redir.op === '>>' ? this.files.get(p)?.c ?? '' : ''; this.write(p, prev + r.text + (r.text && !r.text.endsWith('\n') ? '\n' : '')); last = { text: '', err: r.err }; input = ''; }
      else { last = r; input = r.text; }
      if (r.err) return r;
    }
    return { ...last, text: last.text === '' ? '' : last.text.endsWith('\n') ? last.text : last.text + '\n' };
  }

  private need(name: string, args: string[], n = 1) { if (args.filter((a) => !a.startsWith('-')).length < n) fail(`${name}: missing operand${n > 1 ? 's' : ''}`); }
  private read(name: string, p: string) { const f = this.files.get(this.abs(p)); if (!f) fail(this.isDir(this.abs(p)) ? `${name}: ${p}: Is a directory` : `${name}: ${p}: No such file or directory`); return f!.c; }
  private flags(args: string[]) { const f = new Set<string>(), rest: string[] = []; let end = false; for (const a of args) { if (!end && a === '--') { end = true; continue; } if (!end && /^-[A-Za-z]+$/.test(a)) for (const c of a.slice(1)) f.add(c); else rest.push(a); } return { f, rest }; }

  private run(cmd: string, args: string[], input: string | null): Result {
    const ok = (text = ''): Result => ({ text, err: false });
    const { f, rest } = this.flags(args);
    switch (cmd) {
      case 'pwd': return ok(this.cwd);
      case 'whoami': return ok(this.env.USER);
      case 'hostname': return ok(this.host);
      case 'date': return ok('Thu Dec 25 10:00:00 EET 2026');
      case 'clear': return { text: '', err: false, clear: true };
      case 'history': return ok(this.log.map((c, i) => `${String(i + 1).padStart(4)}  ${c}`).join('\n'));
      case 'help': return ok('Commands: ' + Object.keys(HELP).join(', ') + '\nTry: man <command>');
      case 'man': { const k = rest[0]; if (!k) fail('What manual page do you want?'); return ok(HELP[k!] ? `${k}: ${HELP[k!]}` : fail(`No manual entry for ${k}`)); }
      case 'which': return ok(rest.map((c) => (HELP[c] ? `/usr/bin/${c}` : `${c} not found`)).join('\n'));
      case 'echo': return ok(args.join(' ') + '\n');
      case 'cd': {
        const p = this.abs(rest[0] ?? '~'); if (this.files.has(p)) fail(`cd: ${rest[0]}: Not a directory`); if (!this.isDir(p)) fail(`cd: ${rest[0]}: No such file or directory`);
        this.cwd = p; this.env.PWD = p; return ok();
      }
      case 'ls': {
        const targets = rest.length ? rest : ['.'], out: string[] = [], plain: string[] = [];
        for (const t of targets) { const p = this.abs(t); if (this.files.has(p)) { if (f.has('l')) out.push(this.longLine(p)); else plain.push(t); } }
        if (plain.length) out.push(plain.join('  ') + (targets.length > plain.length ? '\n' : ''));
        for (const t of targets) {
          const p = this.abs(t);
          if (this.files.has(p)) continue;
          if (!this.isDir(p)) fail(`ls: cannot access '${t}': No such file or directory`);
          let names = this.children(p); if (!f.has('a')) names = names.filter((n) => !n.startsWith('.')); else names = ['.', '..', ...names];
          if (targets.length > 1) out.push(`${t}:`);
          if (f.has('l')) { out.push(`total ${names.length}`); for (const n of names) out.push(this.longLine(p === '/' ? '/' + n : `${p}/${n}`, n)); }
          else out.push(names.map((n) => (this.isDir(p === '/' ? '/' + n : `${p}/${n}`) ? n + '/' : n)).join('  '));
          if (targets.length > 1) out.push('');
        }
        return ok(out.join('\n').replace(/\n+$/, '') + '\n');
      }
      case 'mkdir': { this.need('mkdir', rest); for (const d of rest) { const p = this.abs(d); if (this.isDir(p) || this.files.has(p)) { if (!f.has('p')) fail(`mkdir: cannot create directory '${d}': File exists`); continue; } if (!f.has('p') && !this.isDir(this.parent(p))) fail(`mkdir: cannot create directory '${d}': No such file or directory`); this.mkdirs(p); } return ok(); }
      case 'rmdir': { for (const d of rest) { const p = this.abs(d); if (!this.isDir(p)) fail(`rmdir: failed to remove '${d}': No such file or directory`); if (this.children(p).length) fail(`rmdir: failed to remove '${d}': Directory not empty`); this.dirs.delete(p); } return ok(); }
      case 'touch': { this.need('touch', rest); for (const t of rest) { const p = this.abs(t); if (!this.isDir(this.parent(p))) fail(`touch: cannot touch '${t}': No such file or directory`); if (!this.files.has(p)) this.write(p, ''); } return ok(); }
      case 'cat': { if (!rest.length) return ok(input ?? ''); return ok(rest.map((p) => this.read('cat', p)).join('')); }
      case 'rm': {
        this.need('rm', rest);
        for (const t of rest) { const p = this.abs(t); if (this.isDir(p)) { if (!f.has('r') && !f.has('R')) fail(`rm: cannot remove '${t}': Is a directory`); this.remove(p); if (this.cwd === p || this.cwd.startsWith(p + '/')) this.cwd = this.parent(p); } else if (this.files.has(p)) this.files.delete(p); else if (!f.has('f')) fail(`rm: cannot remove '${t}': No such file or directory`); }
        return ok();
      }
      case 'cp': case 'mv': {
        this.need(cmd, rest, 2); const dst = rest.at(-1)!, srcs = rest.slice(0, -1), dp = this.abs(dst);
        for (const s of srcs) {
          const sp = this.abs(s), isd = this.isDir(sp); if (!isd && !this.files.has(sp)) fail(`${cmd}: cannot stat '${s}': No such file or directory`);
          if (isd && cmd === 'cp' && !f.has('r')) fail(`cp: -r not specified; omitting directory '${s}'`);
          const target = this.isDir(dp) ? `${dp === '/' ? '' : dp}/${this.base(sp)}` : dp;
          if (srcs.length > 1 && !this.isDir(dp)) fail(`${cmd}: target '${dst}' is not a directory`);
          if (isd) { for (const d of [...this.dirs]) if (d === sp || d.startsWith(sp + '/')) this.dirs.add(target + d.slice(sp.length)); for (const x of this.allUnder(sp)) { this.write(target + x.slice(sp.length), this.files.get(x)!.c, this.files.get(x)!.mode); } }
          else this.write(target, this.files.get(sp)!.c, this.files.get(sp)!.mode);
          if (cmd === 'mv') this.remove(sp);
        }
        return ok();
      }
      case 'chmod': {
        this.need('chmod', rest, 2); const [m, ...fs] = rest;
        for (const t of fs) { const file = this.files.get(this.abs(t)); if (!file) { if (this.isDir(this.abs(t))) continue; fail(`chmod: cannot access '${t}': No such file or directory`); } else if (/^[0-7]{3}$/.test(m)) file.mode = parseInt(m, 8); else if (m === '+x') file.mode |= 0o111; else if (m === '-x') file.mode &= ~0o111; else if (m === '+w') file.mode |= 0o200; else if (m === '-w') file.mode &= ~0o222; else fail(`chmod: invalid mode: '${m}'`); }
        return ok();
      }
      case 'grep': {
        const pat = rest[0]; if (pat === undefined) fail('grep: no pattern given'); const files = rest.slice(1);
        const test = (l: string) => { const hit = f.has('i') ? l.toLowerCase().includes(pat.toLowerCase()) : l.includes(pat); return f.has('v') ? !hit : hit; };
        const srcs = files.length ? files.map((p) => [p, this.read('grep', p)] as const) : [['', input ?? ''] as const], out: string[] = [];
        for (const [name, text] of srcs) { const ls = lines(text), hits = ls.map((l, i) => [l, i + 1] as const).filter(([l]) => test(l)); if (f.has('c')) out.push(`${srcs.length > 1 ? name + ':' : ''}${hits.length}`); else for (const [l, n] of hits) out.push(`${srcs.length > 1 ? name + ':' : ''}${f.has('n') ? n + ':' : ''}${l}`); }
        return { text: out.join('\n') + (out.length ? '\n' : ''), err: false };
      }
      case 'wc': {
        const texts = rest.length ? rest.map((p) => [p, this.read('wc', p)] as const) : [['', input ?? ''] as const], out: string[] = [];
        for (const [name, t] of texts) { const l = lines(t).length, w = t.split(/\s+/).filter(Boolean).length, c = t.length; const parts = f.has('l') ? [l] : f.has('w') ? [w] : f.has('c') ? [c] : [l, w, c]; out.push(`${parts.join(' ')}${name ? ' ' + name : ''}`); }
        return ok(out.join('\n') + '\n');
      }
      case 'sort': { const src = rest.length ? rest.map((p) => this.read('sort', p)).join('') : input ?? ''; let ls = lines(src); ls = f.has('n') ? ls.sort((a, b) => parseFloat(a) - parseFloat(b)) : ls.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)); if (f.has('r')) ls.reverse(); return ok(ls.join('\n') + (ls.length ? '\n' : '')); }
      case 'uniq': { const src = rest.length ? this.read('uniq', rest[0]) : input ?? '', out: string[] = []; const ls = lines(src); for (let i = 0; i < ls.length;) { let j = i; while (ls[j + 1] === ls[i]) j++; out.push(f.has('c') ? `${String(j - i + 1).padStart(4)} ${ls[i]}` : ls[i]); i = j + 1; } return ok(out.join('\n') + (out.length ? '\n' : '')); }
      case 'head': case 'tail': {
        let n = 10; const files: string[] = [];
        for (let i = 0; i < args.length; i++) { if (args[i] === '-n') n = Number(args[++i]) || 10; else if (/^-\d+$/.test(args[i])) n = Number(args[i].slice(1)); else files.push(args[i]); }
        const ls = lines(files.length ? this.read(cmd, files[0]) : input ?? '');
        return ok((cmd === 'head' ? ls.slice(0, n) : ls.slice(-n)).join('\n') + '\n');
      }
      case 'find': {
        const start = rest[0] && !rest[0].startsWith('-') ? rest[0] : '.', i = args.indexOf('-name'), pat = i >= 0 ? glob(args[i + 1] ?? '*') : /./, root = this.abs(start);
        if (!this.isDir(root) && !this.files.has(root)) fail(`find: '${start}': No such file or directory`);
        const hits = [...this.dirs, ...this.files.keys()].filter((p) => (p === root || p.startsWith(root === '/' ? '/' : root + '/')) && pat.test(this.base(p) || '/')).sort();
        const rel = (p: string) => (start === '.' ? (p === root ? '.' : './' + p.slice(root.length + 1)) : p === root ? start : start.replace(/\/$/, '') + p.slice(root.length));
        return ok(hits.map(rel).join('\n') + (hits.length ? '\n' : ''));
      }
      case 'tree': {
        const p = this.abs(rest[0] ?? '.'), out = [rest[0] ?? '.'];
        const walk = (d: string, pre: string) => { const ns = this.children(d).filter((n) => !n.startsWith('.')); ns.forEach((n, i) => { const last = i === ns.length - 1, full = d === '/' ? '/' + n : `${d}/${n}`; out.push(`${pre}${last ? '└── ' : '├── '}${n}`); if (this.isDir(full)) walk(full, pre + (last ? '    ' : '│   ')); }); };
        walk(p, ''); return ok(out.join('\n') + '\n');
      }
      case 'git': return this.git(args);
      case 'exit': return ok('(this practice terminal has nowhere to exit to. Close the lesson when you are done)');
      case 'sudo': fail('sudo: this practice terminal has no administrator. Nothing here needs it');
      // eslint-disable-next-line no-fallthrough
      default: fail(`${cmd}: command not found${Object.keys(HELP).find((k) => k.startsWith(cmd.slice(0, 2)) && k !== cmd) ? `. Did you mean ${Object.keys(HELP).find((k) => k.startsWith(cmd.slice(0, 2)))}?` : ''}`);
    }
    return ok();
  }
  private longLine(p: string, name = this.base(p)) {
    const isd = this.isDir(p), file = this.files.get(p), mode = file?.mode ?? 0o755, s = [6, 3, 0].map((sh) => 'rwx'.split('').map((c, i) => ((mode >> (sh + 2 - i)) & 1 ? c : '-')).join('')).join('');
    return `${isd ? 'd' : '-'}${s} 1 nour nour ${String(isd ? 4096 : file!.c.length).padStart(5)} Dec 25 10:00 ${name}${isd ? '/' : ''}`;
  }

  /* ----- git ----- */
  private short(id: string) { return id.slice(0, 7); }
  private resolve(g: Git, rev: string): string {
    const m = /^(.*?)([~^])(\d*)$/.exec(rev); if (m && m[1]) { let id = this.resolve(g, m[1]); const k = m[3] === '' ? 1 : Number(m[3]); for (let i = 0; i < k; i++) { id = g.commits.get(id)?.parents[0] ?? fail(`fatal: bad revision '${rev}'`); } return id; }
    if (rev === 'HEAD') return g.head || fail("fatal: ambiguous argument 'HEAD': unknown revision (there are no commits yet)");
    if (g.branches[rev]) return g.branches[rev]; if (g.remoteRefs[rev]) return g.remoteRefs[rev];
    const hits = [...g.commits.keys()].filter((id) => id.startsWith(rev) && rev.length >= 4); if (hits.length === 1) return hits[0];
    return fail(`fatal: bad revision '${rev}'`);
  }
  private decorations(g: Git, id: string) {
    const d: string[] = []; if (g.head === id) d.push(g.headBranch ? `HEAD -> ${g.headBranch}` : 'HEAD');
    for (const [b, t] of Object.entries(g.branches)) if (t === id && b !== g.headBranch) d.push(b);
    for (const [b, t] of Object.entries(g.remoteRefs)) if (t === id) d.push(b);
    return d.length ? ` (${d.join(', ')})` : '';
  }
  status3(g: Git) {
    const work = this.trackedWork(g), head = g.tree(g.head), staged: [string, string][] = [], unstaged: [string, string][] = [], untracked: string[] = [];
    for (const p of new Set([...Object.keys(g.index), ...Object.keys(head)])) { if (!(p in head)) staged.push([p, 'new file']); else if (!(p in g.index)) staged.push([p, 'deleted']); else if (g.index[p] !== head[p]) staged.push([p, 'modified']); }
    for (const p of Object.keys(g.index)) { if (!(p in work)) unstaged.push([p, 'deleted']); else if (work[p] !== g.index[p]) unstaged.push([p, 'modified']); }
    for (const p of Object.keys(work)) if (!(p in g.index) && !g.ignored(p)) untracked.push(p);
    return { staged: staged.sort(), unstaged: unstaged.sort(), untracked: untracked.sort(), work, head };
  }
  private checkoutTree(g: Git, to: Tree) {
    const from = g.tree(g.head); // remove what was tracked and is gone, write what is in the target
    for (const p of Object.keys(from)) if (!(p in to)) this.files.delete(`${g.root}/${p}`);
    for (const [p, c] of Object.entries(to)) this.write(`${g.root}/${p}`, c);
    g.index = { ...to };
  }
  private requireRepo(): Git { return this.repoAt(this.cwd) ?? fail('fatal: not a git repository (or any of the parent directories): .git'); }
  private dirty(g: Git) { const s = this.status3(g); return s.staged.length || s.unstaged.length; }
  private commit(g: Git, msg: string, parents: string[]) {
    const tree = { ...g.index }, n = ++this.counter, id = hash40(`${JSON.stringify(parents)}${JSON.stringify(tree)}${msg}${n}`);
    g.commits.set(id, { id, parents, tree, msg, n }); if (g.headBranch) g.branches[g.headBranch] = id; else g.detached = id; return id;
  }
  private mergeText(base: string, ours: string, theirs: string, name: string): { text: string; conflict: boolean } {
    if (ours === theirs) return { text: ours, conflict: false }; if (ours === base) return { text: theirs, conflict: false }; if (theirs === base) return { text: ours, conflict: false };
    const B = lines(base), O = lines(ours), T = lines(theirs), mark = (o: string[], t: string[]) => ['<<<<<<< HEAD', ...o, '=======', ...t, `>>>>>>> ${name}`];
    if (B.length === O.length && O.length === T.length) {
      const out: string[] = []; let conflict = false;
      for (let i = 0; i < B.length; i++) { if (O[i] === T[i] || T[i] === B[i]) out.push(O[i]); else if (O[i] === B[i]) out.push(T[i]); else { out.push(...mark([O[i]], [T[i]])); conflict = true; } }
      return { text: out.join('\n') + '\n', conflict };
    }
    return { text: mark(O, T).join('\n') + '\n', conflict: true };
  }
  private diffText(g: Git, from: Tree, to: Tree, only?: string[]) {
    const out: string[] = [];
    for (const p of [...new Set([...Object.keys(from), ...Object.keys(to)])].sort()) {
      if (only?.length && !only.includes(p)) continue; if (from[p] === to[p]) continue;
      const a = lines(from[p] ?? ''), b = lines(to[p] ?? '');
      out.push(`diff --git a/${p} b/${p}`); if (!(p in from)) out.push('new file'); if (!(p in to)) out.push('deleted file');
      out.push(`--- ${p in from ? 'a/' + p : '/dev/null'}`, `+++ ${p in to ? 'b/' + p : '/dev/null'}`, `@@ -${a.length ? 1 : 0},${a.length} +${b.length ? 1 : 0},${b.length} @@`, ...diffLines(a, b));
    }
    return out;
  }

  private git(args: string[]): Result {
    const ok = (text = ''): Result => ({ text: text && !text.endsWith('\n') ? text + '\n' : text, err: false });
    const sub = args[0], a = args.slice(1);
    if (!sub || sub === 'help' || sub === '--help') return ok('usage: git <command>\nCommands here: init, status, add, commit, log, diff, branch, switch, checkout, merge, restore, reset, revert, stash, remote, push, pull, fetch, clone, config');
    if (sub === '--version') return ok('git version 2.47.0 (practice build)');
    if (sub === 'config') return ok();
    if (sub === 'init') {
      const p = this.abs(a.find((x) => !x.startsWith('-')) ?? '.'); this.mkdirs(p); if (this.repos.has(p)) return ok(`Reinitialized existing Git repository in ${p}/.git/`);
      const g = new Git(p); this.repos.set(p, g); this.mkdirs(p + '/.git'); this.write(p + '/.git/HEAD', 'ref: refs/heads/main\n'); return ok(`Initialized empty Git repository in ${p}/.git/`);
    }
    if (sub === 'clone') {
      const url = a[0] ?? fail('fatal: You must specify a repository to clone.'), s = this.servers.get(url) ?? fail(`fatal: repository '${url}' not found`);
      const name = a[1] ?? url.replace(/\/$/, '').split('/').pop()!.replace(/\.git$/, ''), p = this.abs(name);
      if (this.isDir(p) && this.children(p).length) fail(`fatal: destination path '${name}' already exists and is not an empty directory.`);
      const g = new Git(p); for (const [id, c] of s.commits) g.commits.set(id, c); g.remotes.origin = url; this.mkdirs(p); this.mkdirs(p + '/.git'); this.repos.set(p, g);
      for (const [b, id] of Object.entries(s.branches)) g.remoteRefs[`origin/${b}`] = id;
      const main = s.branches.main ? 'main' : Object.keys(s.branches)[0]; g.headBranch = main; g.branches[main] = s.branches[main]; g.upstream[main] = `origin/${main}`;
      const t = g.tree(g.head); for (const [f, c] of Object.entries(t)) this.write(`${p}/${f}`, c); g.index = { ...t };
      return ok(`Cloning into '${name}'...\ndone.`);
    }
    const g = this.requireRepo();
    switch (sub) {
      case 'status': {
        const s = this.status3(g), out: string[] = [g.headBranch ? `On branch ${g.headBranch}` : `HEAD detached at ${this.short(g.head)}`];
        const up = g.headBranch ? g.upstream[g.headBranch] : undefined;
        if (up && g.remoteRefs[up] !== undefined) { const ahead = [...g.ancestors(g.head)].filter((x) => !g.ancestors(g.remoteRefs[up]).has(x)).length, behind = [...g.ancestors(g.remoteRefs[up])].filter((x) => !g.ancestors(g.head).has(x)).length; out.push(ahead && behind ? `Your branch and '${up}' have diverged.` : ahead ? `Your branch is ahead of '${up}' by ${ahead} commit${ahead > 1 ? 's' : ''}.` : behind ? `Your branch is behind '${up}' by ${behind} commit${behind > 1 ? 's' : ''}.` : `Your branch is up to date with '${up}'.`); }
        if (!g.head) out.push('', 'No commits yet');
        if (g.merging) { out.push('', 'You have unmerged paths.', '  (fix conflicts and run "git commit")', '', 'Unmerged paths:', '  (use "git add <file>..." to mark resolution)', ...[...g.merging.conflicts].sort().map((p) => `\tboth modified:   ${p}`)); }
        const staged = s.staged.filter(([p]) => !g.merging?.conflicts.has(p)), unstaged = s.unstaged.filter(([p]) => !g.merging?.conflicts.has(p));
        if (staged.length) out.push('', 'Changes to be committed:', `  (use "git restore --staged <file>..." to unstage)`, ...staged.map(([p, k]) => `\t${(k + ':').padEnd(12)} ${p}`));
        if (unstaged.length) out.push('', 'Changes not staged for commit:', '  (use "git add <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)', ...unstaged.map(([p, k]) => `\t${(k + ':').padEnd(12)} ${p}`));
        if (s.untracked.length) out.push('', 'Untracked files:', '  (use "git add <file>..." to include in what will be committed)', ...s.untracked.map((p) => `\t${p}`));
        if (!staged.length && !unstaged.length && !s.untracked.length && !g.merging) out.push('', g.head ? 'nothing to commit, working tree clean' : 'nothing to commit (create/copy files and use "git add" to track)');
        else if (!staged.length && !g.merging) out.push('', unstaged.length ? 'no changes added to commit (use "git add" and/or "git commit -a")' : 'nothing added to commit but untracked files present (use "git add" to track)');
        return ok(out.join('\n'));
      }
      case 'add': {
        const paths = a.includes('-A') || a.includes('--all') ? [g.root] : a.filter((x) => !x.startsWith('-')); if (!paths.length) fail('Nothing specified, nothing added.');
        const work = this.trackedWork(g);
        for (const t of paths) {
          const abs = this.abs(t); if (abs !== g.root && !abs.startsWith(g.root + '/')) fail(`fatal: ${t}: is outside repository at '${g.root}'`);
          const rel = abs === g.root ? '' : abs.slice(g.root.length + 1);
          const hit = [...new Set([...Object.keys(work), ...Object.keys(g.index)])].filter((p) => !rel || p === rel || p.startsWith(rel + '/'));
          if (!hit.length) fail(`fatal: pathspec '${t}' did not match any files`);
          for (const p of hit) { if (p in work) { if (g.ignored(p) && !(p in g.index)) continue; g.index[p] = work[p]; } else delete g.index[p]; g.merging?.conflicts.delete(p); }
        }
        return ok();
      }
      case 'commit': {
        const mi = a.findIndex((x) => /^-[a-z]*m$/.test(x)), msg = mi >= 0 ? a[mi + 1] : undefined, all = a.some((x) => /^-[a-z]*a[a-z]*$/.test(x));
        if (all) { const work = this.trackedWork(g); for (const p of Object.keys(g.index)) { if (p in work) g.index[p] = work[p]; else delete g.index[p]; } }
        if (g.merging) {
          if (g.merging.conflicts.size) fail('error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use \'git add <file>\' as appropriate to mark resolution.');
          const m = g.merging, id = this.commit(g, msg ?? `Merge branch '${m.name}'`, [g.head, m.theirs]); g.merging = null; return ok(`[${g.headBranch} ${this.short(id)}] ${msg ?? `Merge branch '${m.name}'`}`);
        }
        if (msg === undefined || msg === '') fail('Aborting commit due to empty commit message. Use: git commit -m "message"');
        const s = this.status3(g); if (!s.staged.length) fail(s.unstaged.length || s.untracked.length ? 'no changes added to commit (use "git add" and/or "git commit -a")' : 'nothing to commit, working tree clean');
        const first = !g.head, id = this.commit(g, msg!, g.head ? [g.head] : []), t = g.tree(id), prev = first ? {} : g.tree(g.commits.get(id)!.parents[0]);
        const ch = [...new Set([...Object.keys(t), ...Object.keys(prev)])].filter((p) => t[p] !== prev[p]).length;
        return ok(`[${g.headBranch ?? 'detached HEAD'}${first ? ' (root-commit)' : ''} ${this.short(id)}] ${msg}\n ${ch} file${ch === 1 ? '' : 's'} changed`);
      }
      case 'log': {
        if (!g.head) fail("fatal: your current branch 'main' does not have any commits yet");
        const one = a.includes('--oneline'); let limit = Infinity; const revs: string[] = [];
        for (let i = 0; i < a.length; i++) { if (a[i] === '-n') limit = Number(a[++i]); else if (/^-\d+$/.test(a[i])) limit = Number(a[i].slice(1)); else if (!a[i].startsWith('-')) revs.push(a[i]); }
        const start = revs[0] ? this.resolve(g, revs[0]) : g.head;
        const list = [...g.ancestors(start)].map((id) => g.commits.get(id)!).sort((x, y) => y.n - x.n).slice(0, limit), out: string[] = [];
        for (const c of list) { if (one) out.push(`${this.short(c.id)}${this.decorations(g, c.id)} ${c.msg}`); else { out.push(`commit ${c.id}${this.decorations(g, c.id)}`); if (c.parents.length > 1) out.push(`Merge: ${c.parents.map((x) => this.short(x)).join(' ')}`); out.push('Author: Nour <nour@example.com>', `Date:   Thu Dec 25 10:${String(c.n % 60).padStart(2, '0')}:00 2026 +0200`, '', `    ${c.msg}`, ''); } }
        return ok(out.join('\n').replace(/\n+$/, ''));
      }
      case 'show': { const id = a[0] ? this.resolve(g, a[0]) : g.head, c = g.commits.get(id) ?? fail('fatal: bad object'); return ok([`commit ${c.id}${this.decorations(g, c.id)}`, 'Author: Nour <nour@example.com>', '', `    ${c.msg}`, '', ...this.diffText(g, g.tree(c.parents[0] ?? ''), c.tree)].join('\n')); }
      case 'diff': {
        const staged = a.includes('--staged') || a.includes('--cached'), only = a.filter((x) => !x.startsWith('-')).map((x) => this.abs(x).slice(g.root.length + 1));
        const work = this.trackedWork(g), from = staged ? g.tree(g.head) : g.index, to = staged ? g.index : Object.fromEntries(Object.keys(g.index).filter((p) => p in work).map((p) => [p, work[p]]));
        if (!staged) for (const p of Object.keys(g.index)) if (!(p in work)) { /* deleted file shows as removed */ }
        return ok(this.diffText(g, from, to, only).join('\n'));
      }
      case 'branch': {
        const names = a.filter((x) => !x.startsWith('-'));
        if (a.includes('-r')) return ok(Object.keys(g.remoteRefs).sort().map((b) => `  ${b}`).join('\n'));
        if (a.includes('-d') || a.includes('-D')) { const n = names[0] ?? fail('fatal: branch name required'); if (!(n in g.branches)) fail(`error: branch '${n}' not found.`); if (n === g.headBranch) fail(`error: Cannot delete branch '${n}' checked out`); if (!a.includes('-D') && !g.isAncestor(g.branches[n], g.head)) fail(`error: The branch '${n}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${n}'.`); const id = g.branches[n]; delete g.branches[n]; return ok(`Deleted branch ${n} (was ${this.short(id)}).`); }
        if (a.includes('-m')) { const [o, nn] = names.length > 1 ? names : [g.headBranch!, names[0]]; if (!(o in g.branches)) fail(`error: refname refs/heads/${o} not found`); g.branches[nn] = g.branches[o]; delete g.branches[o]; if (g.headBranch === o) g.headBranch = nn; return ok(); }
        if (names.length) { if (!g.head) fail('fatal: not a valid object name: \'main\''); if (names[0] in g.branches) fail(`fatal: a branch named '${names[0]}' already exists`); g.branches[names[0]] = g.head; return ok(); }
        const all = Object.keys(g.branches).sort(); if (g.headBranch && !all.includes(g.headBranch)) all.push(g.headBranch);
        return ok(all.map((b) => `${b === g.headBranch ? '* ' : '  '}${b}`).join('\n'));
      }
      case 'switch': case 'checkout': {
        const mk = a.includes('-c') || a.includes('-b'), names = a.filter((x) => !x.startsWith('-'));
        if (sub === 'checkout' && a.includes('--')) { for (const t of names) this.restoreFile(g, this.abs(t).slice(g.root.length + 1), false); return ok(); }
        const target = names[0] ?? fail('fatal: missing branch name');
        if (mk) { if (target in g.branches) fail(`fatal: a branch named '${target}' already exists`); if (!g.head) fail('fatal: you do not have any commits yet'); g.branches[target] = g.head; g.headBranch = target; return ok(`Switched to a new branch '${target}'`); }
        const id = g.branches[target] ?? (g.remoteRefs[`origin/${target}`] ? g.remoteRefs[`origin/${target}`] : undefined);
        if (id === undefined) { if (sub === 'checkout' && /^[0-9a-f]{4,}$/.test(target)) { const full = this.resolve(g, target); this.detach(g, full); return ok(`HEAD is now at ${this.short(full)} ${g.commits.get(full)!.msg}`); } fail(`error: pathspec '${target}' did not match any file(s) known to git`); }
        if (target === g.headBranch) return ok(`Already on '${target}'`);
        const to = g.commits.get(id!)!.tree, from = g.tree(g.head), s = this.status3(g);
        const clash = [...s.staged, ...s.unstaged].map(([p]) => p).filter((p) => from[p] !== to[p]); if (clash.length) fail(`error: Your local changes to the following files would be overwritten by checkout:\n\t${clash.join('\n\t')}\nPlease commit your changes or stash them before you switch branches.`);
        if (!g.branches[target]) { g.branches[target] = id!; g.upstream[target] = `origin/${target}`; }
        const keepWork: Record<string, string> = {}, oldIndex = { ...g.index }; for (const [p] of [...s.staged, ...s.unstaged]) if (p in s.work) keepWork[p] = s.work[p];
        this.checkoutTree(g, to); for (const [p, c] of Object.entries(keepWork)) this.write(`${g.root}/${p}`, c); for (const [p] of s.staged) if (p in oldIndex) g.index[p] = oldIndex[p];
        g.headBranch = target; return ok(`Switched to branch '${target}'`);
      }
      case 'merge': {
        if (a.includes('--abort')) { if (!g.merging) fail('fatal: There is no merge to abort (MERGE_HEAD missing).'); this.resetWork(g, g.tree(g.head), g.tree(g.head)); g.merging = null; return ok(); }
        const name = a.find((x) => !x.startsWith('-')) ?? fail('fatal: no branch given to merge'), id = g.branches[name] ?? g.remoteRefs[name] ?? fail(`merge: ${name} - not something we can merge`);
        if (this.dirty(g)) fail('error: Your local changes would be overwritten by merge.\nPlease commit your changes or stash them before you merge.');
        if (g.isAncestor(id, g.head)) return ok('Already up to date.');
        const base = g.mergeBase(g.head, id);
        if (base === g.head && !a.includes('--no-ff')) { const old = g.head; this.checkoutTree(g, g.tree(id)); if (g.headBranch) g.branches[g.headBranch] = id; else g.detached = id; return ok(`Updating ${this.short(old)}..${this.short(id)}\nFast-forward`); }
        const B = g.tree(base), O = g.tree(g.head), T = g.tree(id), res: Tree = {}, conflicts = new Set<string>();
        for (const p of new Set([...Object.keys(B), ...Object.keys(O), ...Object.keys(T)])) {
          if (O[p] === T[p]) { if (O[p] !== undefined) res[p] = O[p]; continue; }
          if (O[p] === B[p]) { if (T[p] !== undefined) res[p] = T[p]; continue; } if (T[p] === B[p]) { if (O[p] !== undefined) res[p] = O[p]; continue; }
          const m = this.mergeText(B[p] ?? '', O[p] ?? '', T[p] ?? '', name); res[p] = m.text; if (m.conflict) conflicts.add(p);
        }
        for (const p of Object.keys(O)) if (!(p in res)) this.files.delete(`${g.root}/${p}`);
        for (const [p, c] of Object.entries(res)) this.write(`${g.root}/${p}`, c);
        g.index = { ...res }; for (const p of conflicts) g.index[p] = O[p] ?? '';
        if (conflicts.size) { g.merging = { name, conflicts, theirs: id }; return { text: [...conflicts].sort().map((p) => `Auto-merging ${p}\nCONFLICT (content): Merge conflict in ${p}`).join('\n') + '\nAutomatic merge failed; fix conflicts and then commit the result.', err: true }; }
        const mid = this.commit(g, `Merge branch '${name}'`, [g.head, id]); return ok(`Merge made by the 'ort' strategy. (${this.short(mid)})`);
      }
      case 'restore': {
        const names = a.filter((x) => !x.startsWith('-')), staged = a.includes('--staged'); if (!names.length) fail('fatal: you must specify path(s) to restore');
        for (const t of names) { const rel = t === '.' ? '' : this.abs(t).slice(g.root.length + 1); const all = [...new Set([...Object.keys(g.index), ...Object.keys(g.tree(g.head)), ...Object.keys(this.trackedWork(g))])].filter((p) => !rel || p === rel || p.startsWith(rel + '/')); if (!all.length) fail(`error: pathspec '${t}' did not match any file(s) known to git`); for (const p of all) this.restoreFile(g, p, staged); }
        return ok();
      }
      case 'reset': {
        const mode = a.includes('--hard') ? 'hard' : a.includes('--soft') ? 'soft' : 'mixed', names = a.filter((x) => !x.startsWith('-'));
        if (names.length && !/^(HEAD|[0-9a-f]{4,})([~^]\d*)?$/.test(names[0]) && !(names[0] in g.branches)) { for (const t of names) this.restoreFile(g, this.abs(t).slice(g.root.length + 1), true); return ok(); }
        if (!g.head) fail("fatal: ambiguous argument 'HEAD': unknown revision");
        const id = names[0] ? this.resolve(g, names[0]) : g.head, old = g.tree(g.head);
        if (g.headBranch) g.branches[g.headBranch] = id; else g.detached = id;
        if (mode !== 'soft') g.index = { ...g.tree(id) };
        if (mode === 'hard') { this.resetWork(g, g.tree(id), old); g.merging = null; return ok(`HEAD is now at ${this.short(id)} ${g.commits.get(id)!.msg}`); }
        return ok(mode === 'mixed' ? 'Unstaged changes after reset:' + this.status3(g).unstaged.map(([p, k]) => `\n${k === 'deleted' ? 'D' : 'M'}\t${p}`).join('') : '');
      }
      case 'revert': {
        const id = a[0] ? this.resolve(g, a[0]) : g.head, c = g.commits.get(id) ?? fail('fatal: bad revision'); if (this.dirty(g)) fail('error: your local changes would be overwritten by revert.');
        const parent = g.tree(c.parents[0] ?? ''), cur = g.tree(g.head), next: Tree = { ...cur };
        for (const p of new Set([...Object.keys(parent), ...Object.keys(c.tree)])) { if (c.tree[p] === parent[p]) continue; if (cur[p] !== c.tree[p]) fail(`error: could not revert ${this.short(id)}... ${c.msg}\nhint: later commits changed ${p} too. Resolve by hand.`); if (p in parent) next[p] = parent[p]; else delete next[p]; }
        for (const p of Object.keys(cur)) if (!(p in next)) this.files.delete(`${g.root}/${p}`); for (const [p, v] of Object.entries(next)) this.write(`${g.root}/${p}`, v); g.index = { ...next };
        const msg = `Revert "${c.msg}"`, nid = this.commit(g, msg, [g.head]); return ok(`[${g.headBranch} ${this.short(nid)}] ${msg}`);
      }
      case 'stash': {
        const w = a[0] ?? 'push';
        if (w === 'list') return ok(g.stash.map((_, i) => `stash@{${i}}: WIP on ${g.headBranch}`).reverse().join('\n'));
        if (w === 'pop') { const s = g.stash.pop() ?? fail('No stash entries found.'); for (const [p, c] of Object.entries(s)) { this.write(`${g.root}/${p}`, c); } return ok('Dropped refs/stash@{0}'); }
        const s = this.status3(g), save: Tree = {}; for (const [p] of [...s.staged, ...s.unstaged]) if (p in s.work) save[p] = s.work[p]; if (!Object.keys(save).length) return ok('No local changes to save');
        g.stash.push(save); this.checkoutTree(g, g.tree(g.head)); return ok(`Saved working directory and index state WIP on ${g.headBranch}`);
      }
      case 'remote': {
        if (a[0] === 'add') { const [n, u] = [a[1], a[2]]; if (!n || !u) fail('usage: git remote add <name> <url>'); if (n in g.remotes) fail(`error: remote ${n} already exists.`); g.remotes[n] = u; return ok(); }
        if (a[0] === '-v' || !a.length) return ok(Object.entries(g.remotes).flatMap(([n, u]) => (a[0] === '-v' ? [`${n}\t${u} (fetch)`, `${n}\t${u} (push)`] : [n])).join('\n'));
        return fail('usage: git remote add <name> <url>');
      }
      case 'push': {
        const names = a.filter((x) => !x.startsWith('-')), rn = names[0] ?? 'origin', url = g.remotes[rn] ?? fail(`fatal: '${rn}' does not appear to be a git repository\nfatal: Could not read from remote repository.`);
        const br = names[1] ?? g.headBranch ?? fail('fatal: You are not currently on a branch.'); if (!(br in g.branches)) fail(`error: src refspec ${br} does not match any`);
        const s = this.servers.get(url) ?? (this.servers.set(url, new Store()), this.servers.get(url)!), tip = s.branches[br];
        if (tip && !g.isAncestor(tip, g.branches[br])) { fail(`To ${url}\n ! [rejected]        ${br} -> ${br} (fetch first)\nerror: failed to push some refs to '${url}'\nhint: Updates were rejected because the remote contains work that you do not have locally. Run "git pull" first.`); }
        if (tip === g.branches[br]) return ok('Everything up-to-date');
        for (const id of g.ancestors(g.branches[br])) s.commits.set(id, g.commits.get(id)!); s.branches[br] = g.branches[br]; g.remoteRefs[`${rn}/${br}`] = g.branches[br];
        if (a.includes('-u') || a.includes('--set-upstream')) g.upstream[br] = `${rn}/${br}`;
        return ok(`To ${url}\n ${tip ? this.short(tip) + '..' + this.short(g.branches[br]) : '* [new branch]     '} ${br} -> ${br}${a.includes('-u') ? `\nbranch '${br}' set up to track '${rn}/${br}'.` : ''}`);
      }
      case 'fetch': case 'pull': {
        const rn = a.find((x) => !x.startsWith('-')) ?? 'origin', url = g.remotes[rn] ?? fail(`fatal: '${rn}' does not appear to be a git repository`), s = this.servers.get(url) ?? fail(`fatal: unable to access '${url}'`);
        let got = 0; for (const [id, c] of s.commits) if (!g.commits.has(id)) { g.commits.set(id, c); got++; } for (const [b, id] of Object.entries(s.branches)) g.remoteRefs[`${rn}/${b}`] = id;
        if (sub === 'fetch') return ok(got ? `From ${url}\n   ${got} new commit${got > 1 ? 's' : ''} fetched` : '');
        const up = g.headBranch ? g.upstream[g.headBranch] ?? `${rn}/${g.headBranch}` : ''; const rid = g.remoteRefs[up]; if (!rid) return ok('Already up to date.');
        const r = this.git(['merge', up]); if (r.text === 'Already up to date.') return ok('Already up to date.'); return { text: `From ${url}\n${r.text}`, err: r.err };
      }
      default: return fail(`git: '${sub}' is not supported in this practice terminal. Try git help.`);
    }
  }
  /** Make the working folder match a tree: delete what was tracked and is gone, write the rest. */
  private resetWork(g: Git, to: Tree, was: Tree) { for (const p of new Set([...Object.keys(was), ...Object.keys(g.index)])) if (!(p in to)) this.files.delete(`${g.root}/${p}`); for (const [p, c] of Object.entries(to)) this.write(`${g.root}/${p}`, c); g.index = { ...to }; }
  private detach(g: Git, id: string) { this.checkoutTree(g, g.commits.get(id)!.tree); g.headBranch = null; g.detached = id; }
  private restoreFile(g: Git, p: string, staged: boolean) {
    const head = g.tree(g.head);
    if (staged) { if (p in head) g.index[p] = head[p]; else delete g.index[p]; return; }
    if (p in g.index) this.write(`${g.root}/${p}`, g.index[p]); else fail(`error: pathspec '${p}' did not match any file(s) known to git`);
  }
}

/* ---------------- task checks ---------------- */
export type Check = { ran?: string; notRan?: string; exists?: string; missing?: string; cwd?: string; contains?: [string, string]; lacks?: [string, string]; branch?: string; hasBranch?: string; noBranch?: string; commits?: number; clean?: boolean; staged?: number; merging?: boolean; mergeCommit?: boolean; pushed?: boolean; all?: Check[]; any?: Check[] };
/** Does the pretend computer now look the way a task asks? */
export function passes(m: Machine, c: Check): boolean {
  if (c.all) return c.all.every((x) => passes(m, x)); if (c.any) return c.any.some((x) => passes(m, x));
  if (c.ran !== undefined && !m.ran.some((r) => new RegExp(c.ran!).test(r))) return false;
  if (c.notRan !== undefined && m.ran.some((r) => new RegExp(c.notRan!).test(r))) return false;
  if (c.exists !== undefined && !(m.files.has(m.abs(c.exists)) || m.isDir(m.abs(c.exists)))) return false;
  if (c.missing !== undefined && (m.files.has(m.abs(c.missing)) || m.isDir(m.abs(c.missing)))) return false;
  if (c.cwd !== undefined && m.cwd !== m.abs(c.cwd)) return false;
  if (c.contains && !(m.files.get(m.abs(c.contains[0]))?.c ?? '').includes(c.contains[1])) return false;
  if (c.lacks && (m.files.get(m.abs(c.lacks[0]))?.c ?? '').includes(c.lacks[1])) return false;
  if (c.lacks && !m.files.has(m.abs(c.lacks[0]))) return false;
  const g = m.repoAt(m.cwd) ?? [...m.repos.values()][0];
  if (c.branch !== undefined && g?.headBranch !== c.branch) return false;
  if (c.hasBranch !== undefined && !(g && c.hasBranch in g.branches)) return false;
  if (c.noBranch !== undefined && g && c.noBranch in g.branches) return false;
  if (c.commits !== undefined && (!g || g.ancestors(g.head).size < c.commits)) return false;
  if (c.merging && !(g && g.merging)) return false;
  if (c.mergeCommit && !(g && [...g.commits.values()].some((x) => x.parents.length > 1))) return false;
  if (c.clean) { const x = g && m.status3(g); if (!(g && x && g.head && !g.merging && !x.staged.length && !x.unstaged.length && !x.untracked.length)) return false; }
  if (c.staged !== undefined && (!g || m.status3(g).staged.length < c.staged)) return false;
  if (c.pushed && !(g && g.headBranch && [...m.servers.values()].some((sv) => sv.branches[g.headBranch!] === g.branches[g.headBranch!]))) return false;
  return true;
}
