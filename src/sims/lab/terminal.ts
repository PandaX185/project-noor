import { h, s, btn, type Mount } from '../dom';
import { Machine, passes, type Check, type Git } from '../term-engine';
// A practice terminal with a pretend computer inside it. The side panel shows what the commands do: the folders, and for Git the three areas.
// opts: { files, dirs, cwd, servers, setup, solve, tasks: [{en, ar, check}], chips: [...], teammate: {url, file, text, msg}, intro: {en, ar}, panels: "files" | "git" | "both" }
interface Task { en: string; ar: string; check: Check }
const S = {
  en: { term: 'Practice terminal', tasks: 'Your tasks', try: 'Try these', reset: 'Start over', files: 'Folders', git: 'Inside Git', work: 'Working folder', stage: 'Staging area', repo: 'Repository', untracked: 'new, not tracked', modified: 'changed', staged: 'ready to commit', clean: 'nothing changed', none: 'No commits yet', tip: 'Type a command and press Enter. Tab completes names, the up arrow repeats.', done: 'All tasks done!', teammate: 'A teammate pushes a change', teammateSaid: 'A teammate just pushed a commit to the shared repository.', inputLabel: 'Terminal input', head: 'you are here', logLabel: 'Terminal output', you: 'You are here', conflict: 'needs fixing' },
  ar: { term: 'ترمنال للتجربة', tasks: 'المطلوب منك', try: 'جرّب دول', reset: 'ابدأ من الأول', files: 'الفولدرات', git: 'جوّه Git', work: 'فولدر الشغل', stage: 'منطقة التجهيز', repo: 'المستودع', untracked: 'جديد ومش متتبّع', modified: 'اتغيّر', staged: 'جاهز للـ commit', clean: 'مفيش حاجة اتغيّرت', none: 'لسه مفيش commits', tip: 'اكتب أمر ودوس Enter. الـ Tab بيكمّل الأسامي، والسهم لفوق بيكرر.', done: 'خلّصت كل المطلوب!', teammate: 'زميل بيعمل push لتغيير', teammateSaid: 'زميلك لسه عامل push لـ commit في المستودع المشترك.', inputLabel: 'مكان كتابة الأوامر', head: 'انت هنا', logLabel: 'ناتج الترمنال', you: 'انت هنا', conflict: 'محتاج تصليح' },
};
const COMMANDS = ['pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'echo', 'rm', 'cp', 'mv', 'grep', 'wc', 'sort', 'uniq', 'head', 'tail', 'find', 'tree', 'chmod', 'history', 'clear', 'whoami', 'man', 'help', 'git'];
const GIT_SUBS = ['init', 'status', 'add', 'commit', 'log', 'diff', 'branch', 'switch', 'checkout', 'merge', 'restore', 'reset', 'revert', 'stash', 'remote', 'push', 'pull', 'fetch', 'clone', 'show'];

const mount: Mount = (el, lang, o) => {
  const w = S[lang]; let m = new Machine(o); const tasks: Task[] = o.tasks ?? []; const doneTask = new Set<number>(); let announced = false;
  const out = h('div', { class: 'term-out', role: 'log', 'aria-label': w.logLabel, tabindex: 0 });
  const ps = h('span', { class: 'term-ps' }), input = h('input', { class: 'term-in', type: 'text', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', 'aria-label': w.inputLabel, enterkeyhint: 'go' }) as HTMLInputElement;
  const screen = h('div', { class: 'term-screen', dir: 'ltr' }, h('div', { class: 'term-bar' }, h('i'), h('i'), h('i'), h('b', {}, `nour@workshop — ${w.term}`)), out, h('label', { class: 'term-row' }, ps, input));
  const tasksEl = h('ol', { class: 'term-tasks' }), chipsEl = h('div', { class: 'term-chips', dir: 'ltr' }), side = h('div', { class: 'term-side' }), filesEl = h('div', { class: 'term-files', dir: 'ltr' }), gitEl = h('div', { class: 'term-git' }), msg = h('p', { class: 'say', 'aria-live': 'polite' });
  const hist: string[] = []; let hi = 0; let armed: boolean[] = [];
  const print = (text: string, cls = '') => { for (const l of text.split('\n')) out.append(h('div', { class: `term-line ${cls}` }, l === '' ? '\u00a0' : l)); out.scrollTop = out.scrollHeight; };
  const git = (): Git | undefined => m.repoAt(m.cwd) ?? [...m.repos.values()][0];
  const prompt = () => { const home = m.env.HOME; const where = m.cwd === home ? '~' : m.cwd.startsWith(home + '/') ? '~' + m.cwd.slice(home.length) : m.cwd; const g = m.repoAt(m.cwd); ps.replaceChildren(h('b', {}, 'nour@workshop'), ':', h('em', {}, where), g ? h('span', { class: 'br' }, ` (${g.headBranch ?? 'detached'})`) : '', '$ '); };
  const test = (c: Check) => passes(m, c);
  const refreshTasks = () => {
    tasksEl.replaceChildren(...tasks.map((t, i) => { const now = test(t.check); if (!now) armed[i] = true; const ok = doneTask.has(i) || (armed[i] && now); if (ok) doneTask.add(i); return h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'tick', 'aria-hidden': 'true' }, ok ? '✓' : '○'), t[lang]); }));
    if (tasks.length && doneTask.size === tasks.length && !announced) { announced = true; msg.textContent = w.done; window.dispatchEvent(new CustomEvent('nour:feel', { detail: { mood: 'cheer', ms: 3000 } })); }
    el.dispatchEvent(new CustomEvent('nour:term', { bubbles: true, detail: { done: doneTask.size, total: tasks.length, ticks: tasks.map((_, i) => doneTask.has(i)) } }));
  };
  const drawFiles = () => {
    const home = m.env.HOME, ul = (dir: string, depth: number): HTMLElement => {
      const ls = m.children(dir).filter((n) => n !== '.git' || true).filter((n) => !n.startsWith('.') || n === '.git' || n === '.gitignore');
      return h('ul', {}, ...ls.map((n) => { const p = `${dir}/${n}`, d = m.isDir(p), here = p === m.cwd; return h('li', { class: `${d ? 'dir' : 'file'}${here ? ' here' : ''}` }, h('span', {}, n + (d ? '/' : '')), here ? h('em', {}, ` ← ${w.you}`) : '', d && depth < 4 && n !== '.git' ? ul(p, depth + 1) : ''); }));
    };
    filesEl.replaceChildren(h('h4', {}, w.files), h('div', { class: `root${m.cwd === home ? ' here' : ''}` }, '~/', m.cwd === home ? h('em', {}, ` ← ${w.you}`) : ''), ul(home, 1));
  };
  const drawGit = () => {
    const g = git(); gitEl.replaceChildren(); gitEl.hidden = !g || o.panels === 'files'; if (!g || o.panels === 'files') return;
    const st = m.status3(g);
    const conflicts = g.merging?.conflicts ?? new Set<string>();
    const col = (title: string, items: [string, string, string][]) => h('div', { class: 'gcol' }, h('b', {}, title), items.length ? h('ul', {}, ...items.map(([n, k, c]) => h('li', { class: c }, h('span', {}, n), h('small', {}, k)))) : h('p', { class: 'muted' }, w.clean));
    const work: [string, string, string][] = [...st.unstaged.filter(([p]) => !conflicts.has(p)).map(([p]) => [p, w.modified, 'mod'] as [string, string, string]), ...[...conflicts].map((p) => [p, w.conflict, 'bad'] as [string, string, string]), ...st.untracked.map((p) => [p, w.untracked, 'new'] as [string, string, string])];
    const stg: [string, string, string][] = st.staged.filter(([p]) => !conflicts.has(p)).map(([p, k]) => [p, w.staged + (k === 'new file' ? '' : ''), 'ok']);
    // the commit graph
    const ids = [...g.commits.values()].filter((c) => [...Object.values(g.branches), ...Object.values(g.remoteRefs)].some((t) => g.ancestors(t).has(c.id))).sort((a, b) => a.n - b.n);
    const lane = new Map<string, number>(); const order = Object.keys(g.branches).sort((a, b) => (a === 'main' ? -1 : b === 'main' ? 1 : a < b ? -1 : 1));
    let next = 0; for (const b of order) { let any = false, id = g.branches[b]; while (id && !lane.has(id)) { lane.set(id, next); any = true; id = g.commits.get(id)!.parents[0]; } if (any) next++; }
    for (const c of ids) if (!lane.has(c.id)) lane.set(c.id, next++);
    const X = (i: number) => 36 + i * 50, Y = (l: number) => 52 + l * 40, W = Math.max(280, ids.length * 50 + 70), H = Math.max(120, (next + 1) * 40 + 50);
    const pos = new Map(ids.map((c, i) => [c.id, [X(i), Y(lane.get(c.id) ?? 0)] as [number, number]]));
    const kids: Element[] = [];
    for (const c of ids) for (const p of c.parents) { const a = pos.get(p), b = pos.get(c.id); if (a && b) kids.push(s('path', { d: `M${a[0]} ${a[1]} C${a[0] + 22} ${a[1]} ${b[0] - 22} ${b[1]} ${b[0]} ${b[1]}`, class: 'gedge' })); }
    for (const c of ids) { const [x, y] = pos.get(c.id)!; kids.push(s('circle', { cx: x, cy: y, r: c.id === g.head ? 9 : 7, class: `gdot${c.id === g.head ? ' head' : ''}`, 'data-id': c.id.slice(0, 7) }), s('text', { x, y: y + 24, class: 'gid', 'text-anchor': 'middle' }, c.id.slice(0, 5))); }
    const tips = new Map<string, string[]>(); for (const [b, id] of Object.entries(g.branches)) tips.set(id, [...(tips.get(id) ?? []), b + (b === g.headBranch ? ' ◂' : '')]); for (const [b, id] of Object.entries(g.remoteRefs)) tips.set(id, [...(tips.get(id) ?? []), b]);
    if (!g.headBranch && g.head) tips.set(g.head, [...(tips.get(g.head) ?? []), 'HEAD']);
    for (const [id, names] of tips) { const p = pos.get(id); if (!p) continue; names.forEach((n, k) => kids.push(s('text', { x: p[0], y: p[1] - 15 - k * 14, class: `gtag${n.includes('/') ? ' remote' : ''}${n.includes('◂') ? ' cur' : ''}`, 'text-anchor': 'middle' }, n))); }
    const graph = ids.length ? h('div', { class: 'ggraph' }, (() => { const v = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': w.repo }, ...kids); return v; })()) : h('p', { class: 'muted' }, w.none);
    gitEl.append(h('h4', {}, w.git), h('div', { class: 'gcols' }, col(w.work, work), col(w.stage, stg), h('div', { class: 'gcol wide' }, h('b', {}, w.repo), graph)));
  };
  const chips = () => { chipsEl.replaceChildren(...((o.chips ?? []) as string[]).map((c) => btn(c, () => run(c, true), { class: 'chip', type: 'button' }))); if (o.teammate) chipsEl.append(btn(w.teammate, teammate, { class: 'chip alt', type: 'button' })); };
  const refresh = () => { prompt(); refreshTasks(); drawFiles(); drawGit(); };
  const teammate = () => { if (!o.teammate) return; m.teammatePush(o.teammate.url, o.teammate.file, o.teammate.text, o.teammate.msg); print(w.teammateSaid, 'note'); refresh(); };
  const run = (line: string, fromChip = false) => {
    if (line === '!teammate') { teammate(); return; }
    print(`${ps.textContent}${line}`, 'cmd'); if (line.trim()) { hist.push(line); hi = hist.length; }
    const r = m.exec(line); if (r.clear) out.replaceChildren(); else if (r.text) print(r.text, r.err ? 'err' : '');
    input.value = ''; refresh(); if (fromChip) input.focus({ preventScroll: true });
  };
  const complete = () => {
    const v = input.value, parts = v.split(/\s+/), last = parts.at(-1) ?? '', first = parts.length === 1;
    let pool: string[];
    if (first) pool = COMMANDS; else if (parts[0] === 'git' && parts.length === 2) pool = GIT_SUBS; else if (parts[0] === 'git' && ['switch', 'checkout', 'merge', 'branch'].includes(parts[1]) && !last.includes('/')) { const g = git(); pool = g ? Object.keys(g.branches) : []; } else {
      const slash = last.lastIndexOf('/'), dir = m.abs(slash >= 0 ? last.slice(0, slash + 1) || '/' : '.'), pre = slash >= 0 ? last.slice(0, slash + 1) : '';
      pool = m.isDir(dir) ? m.children(dir).map((n) => pre + n + (m.isDir(`${dir === '/' ? '' : dir}/${n}`) ? '/' : '')) : [];
    }
    const hits = pool.filter((x) => x.startsWith(last) && x !== last); if (!hits.length) return;
    let common = hits[0]; for (const x of hits) while (!x.startsWith(common)) common = common.slice(0, -1);
    if (common.length > last.length) input.value = v.slice(0, v.length - last.length) + common; else if (hits.length > 1) print(hits.join('  '), 'hint');
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); run(input.value); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); input.value = hi < hist.length - 1 ? hist[++hi] : ((hi = hist.length), ''); }
    else if (e.key === 'Tab') { e.preventDefault(); complete(); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.replaceChildren(); }
  });
  screen.addEventListener('click', () => { if (!getSelection()?.toString()) input.focus({ preventScroll: true }); });
  const reset = () => { m = new Machine(o); armed = []; doneTask.clear(); out.replaceChildren(); announced = false; msg.textContent = ''; hist.length = 0; intro(); chips(); refresh(); };
  const intro = () => print(o.intro?.[lang] ?? w.tip, 'hint');
  el.replaceChildren(h('div', { class: 'term' }, screen, side));
  side.append(...(tasks.length ? [h('h4', {}, w.tasks), tasksEl, msg] : [msg]), ...(o.chips || o.teammate ? [h('h4', {}, w.try), chipsEl] : []), filesEl, gitEl, h('div', { class: 'row' }, btn(w.reset, reset)));
  intro(); chips(); refresh();
  // The page tests use this to play the solution; bosses use it to lock the keyboard.
  (el as any).term = { run: (c: string) => run(c), all: () => tasks.length > 0 && doneTask.size === tasks.length, solve: (o.solve ?? []) as string[], lock: (on: boolean) => { input.disabled = on; chipsEl.querySelectorAll('button').forEach((b) => ((b as HTMLButtonElement).disabled = on)); }, reset };
};
export default mount;
