import { h, s, svg, txt, btn, row, say, still, type Mount } from '../dom';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms));
type T = [string, string];
const S = {
  en: { label: 'A graph of stations', pick: 'Press a station to see which stations it is joined to.', visited: 'Visited', reset: 'Reset' },
  ar: { label: 'جراف محطات', pick: 'دوس على أي محطة عشان تشوف المحطات اللي متوصلة بيها.', visited: 'اللي اتزار', reset: 'ابدأ من الأول' },
};
const MSG = {
  joined: (a: string, list: string): T => [`${a} is joined to ${list}.`, `${a} متوصلة بـ ${list}.`],
  alone: (a: string): T => [`${a} is not joined to any other station.`, `${a} مش متوصلة بأي محطة تانية.`],
  bfsStart: (s: string): T => [`Start at ${s} and put it in the queue.`, `ابدأ من ${s} وحطها في الـ queue.`],
  bfsTake: (u: string, added: string, q: string): T => [`Take ${u} from the front of the queue.` + (added ? ` Its new neighbours go to the back: ${added}.` : ' It has no new neighbours.') + (q ? ` Queue: ${q}.` : ' The queue is empty.'), `خد ${u} من أول الـ queue.` + (added ? ` جيرانه الجداد بيقفوا في الآخر: ${added}.` : ' مفيش جيران جداد.') + (q ? ` الـ queue: ${q}.` : ' الـ queue فضيت.')],
  bfsEnd: (o: string): T => [`BFS order: ${o}. Stations one step from the start come first, then two steps, and so on.`, `ترتيب الـ BFS: ${o}. اللي على بُعد خطوة من البداية بيجوا الأول، وبعدين خطوتين، وهكذا.`],
  dfsStart: (s: string): T => [`Start at ${s}.`, `ابدأ من ${s}.`],
  dfsGo: (u: string, pushed: string): T => [`Go to ${u}.` + (pushed ? ` Unvisited neighbours go on the stack: ${pushed}.` : ' Nothing new to push.'), `امشي لـ ${u}.` + (pushed ? ` الجيران اللي لسه متزاروش بيروحوا على الـ stack: ${pushed}.` : ' مفيش حاجة جديدة تتحط.')],
  dfsEnd: (o: string): T => [`DFS order: ${o}. It always goes as deep as it can before backing up.`, `ترتيب الـ DFS: ${o}. دايمًا بيغور على الآخر قبل ما يرجع لفوق.`],
  dStart: (s: string): T => [`Start at ${s} with distance 0. Every other station is still unknown.`, `ابدأ من ${s} بمسافة 0. وكل المحطات التانية لسه مجهولة.`],
  dSettle: (u: string, d: number, imps: string): T => [`Settle ${u}: its best distance is ${d}, and no later path can beat it.` + (imps ? ` From ${u}: ${imps}.` : ` Nothing to improve from ${u}.`), `ثبّت ${u}: أحسن مسافة ليها ${d}، ومفيش طريق جاي يقدر يكسّرها.` + (imps ? ` من ${u}: ${imps}.` : ` مفيش حاجة تتحسّن من ${u}.`)],
  dEnd: (s: string, list: string): T => [`Shortest distances from ${s}: ${list}.`, `أقصر المسافات من ${s}: ${list}.`],
  pStart: (s: string): T => [`Start with ${s} in the tree.`, `ابدأ و${s} جوّه الشجرة.`],
  pAdd: (u: string, v: string, wt: number, total: number): T => [`The cheapest cable leaving the tree is ${u}–${v} (cost ${wt}). Add it. Total cost: ${total}.`, `أرخص كابل خارج من الشجرة هو ${u}–${v} (تكلفته ${wt}). ضيفه. التكلفة الكلية: ${total}.`],
  pEnd: (n: number, total: number): T => [`${n} stations joined with ${n - 1} cables, total cost ${total}. Every other way to join them costs more.`, `${n} محطة متوصلين بـ ${n - 1} كابل، والتكلفة الكلية ${total}. أي طريقة تانية توصلهم بتكلّف أكتر.`],
  tStart: (list: string): T => [`Nothing points at: ${list}. Start with those.`, `مفيش حاجة بتشاور على: ${list}. ابدأ بيهم.`],
  tTake: (u: string, now: string): T => [`Take ${u} off the list.` + (now ? ` Now ${now} has nothing left pointing at it.` : ''), `شيل ${u} من الليستة.` + (now ? ` دلوقتي ${now} مفضلش حاجة بتشاور عليه.` : '')],
  tEnd: (o: string): T => [`Topological order: ${o}. Every arrow points forward along the list.`, `الترتيب الطوبولوجي: ${o}. كل سهم بيشاور لقدام في الليستة.`],
  cycle: (): T => ['There is a loop, so no topological order exists.', 'فيه دايرة، فعلشان كده مفيش ترتيب طوبولوجي.'],
};
const NAMES: Record<string, T> = { bfs: ['BFS', 'BFS'], dfs: ['DFS', 'DFS'], dijkstra: ['Dijkstra', 'Dijkstra'], prim: ['Prim', 'Prim'], topo: ['Topo order', 'ترتيب Topo'] };
type Step = { done: string[]; cur: string; hotE: string[]; labels: Record<string, string>; say: T };
// opts: { nodes: string[], pos: [number, number][], edges: [a, b, weight?][], directed?: boolean, algos?: string[], start?: string, h?: number }
// A graph: stations joined by cables. Press a station to see its neighbours, or run one of the algorithms.
const mount: Mount = (el, lang, o) => {
  const w = S[lang], W = 480, R = 16, H = Number(o?.h ?? 300), li = lang === 'ar' ? 1 : 0, directed = !!o?.directed;
  const nodes: string[] = (o?.nodes ?? []).map(String), pos = new Map<string, [number, number]>();
  nodes.forEach((n, i) => pos.set(n, [Number(o.pos[i][0]), Number(o.pos[i][1])]));
  const raw: any[][] = o?.edges ?? [];
  const edges = raw.map((e) => ({ a: String(e[0]), b: String(e[1]), w: e.length > 2 ? Number(e[2]) : 1, key: `${e[0]}-${e[1]}` }));
  const adj = new Map<string, { to: string; w: number; key: string }[]>(nodes.map((n) => [n, []]));
  for (const e of edges) { adj.get(e.a)!.push({ to: e.b, w: e.w, key: e.key }); if (!directed) adj.get(e.b)!.push({ to: e.a, w: e.w, key: e.key }); }
  const start = String(o?.start ?? nodes[0]), algos: string[] = o?.algos?.length ? o.algos.map(String) : [];
  let busy = false, gen = 0;
  const idle: Step = { done: [], cur: '', hotE: [], labels: {}, say: ['', ''] };
  let state: Step = idle;
  const st = h('div'), out = say(), ord = h('p', { class: 'ltr', dir: 'ltr', style: 'margin:10px 0 0' });
  const show = (stp: Step) => { state = stp; out.textContent = stp.say[li]; ord.textContent = stp.done.length ? `${w.visited}: ${stp.done.join(' → ')}` : ''; draw(); };
  function draw() {
    const on = new Set(state.done), hot = new Set(state.hotE), lines: SVGElement[] = [], tags: SVGElement[] = [], dots: SVGElement[] = [];
    edges.forEach((e, i) => {
      const [x1, y1] = pos.get(e.a)!, [x2, y2] = pos.get(e.b)!; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const xa = x1 + ux * (R + 1), ya = y1 + uy * (R + 1), xb = x2 - ux * (R + (directed ? 6 : 1)), yb = y2 - uy * (R + (directed ? 6 : 1));
      const cls = `wire${hot.has(e.key) ? ' on' : ''}`;
      lines.push(s('line', { x1: xa, y1: ya, x2: xb, y2: yb, class: cls }));
      if (directed) { const tx = x2 - ux * R, ty = y2 - uy * R, bx = tx - ux * 11, by = ty - uy * 11; lines.push(s('polygon', { points: `${tx},${ty} ${bx - uy * 5.5},${by + ux * 5.5} ${bx + uy * 5.5},${by - ux * 5.5}`, style: `fill:${hot.has(e.key) ? 'var(--accent)' : 'var(--line)'}` })); }
      if (raw[i]?.length > 2) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; tags.push(s('rect', { x: mx - 12, y: my - 11, width: 24, height: 18, rx: 5, style: 'fill:var(--bg);opacity:.92' }), txt(mx, my + 3, e.w, { class: 'm', style: `font-size:13px${hot.has(e.key) ? ';fill:var(--accent)' : ''}` })); }
    });
    for (const n of nodes) {
      const [x, y] = pos.get(n)!;
      const g = s('g', { class: 'tap', role: 'button', tabindex: '0', 'aria-label': n }, s('circle', { cx: x, cy: y, r: R, class: `box${on.has(n) ? ' on' : ''}` }), txt(x, y + 5, n, { class: 'm', style: 'font-size:15px' }));
      if (state.cur === n) g.append(s('circle', { cx: x, cy: y, r: R + 5, style: 'fill:none;stroke:var(--accent);stroke-width:2.5' }));
      if (state.labels[n] !== undefined) dots.push(txt(x, y + R + 17, state.labels[n], { class: 'm', style: 'font-size:13px;fill:var(--accent)' }));
      dots.push(g);
    }
    st.replaceChildren(svg(W, H, w.label, ...lines, ...dots, ...tags));
  }
  const pickNode = (n: string) => {
    if (busy) return;
    const nb = adj.get(n)!;
    show({ done: [n], cur: n, hotE: nb.map((e) => e.key), labels: {}, say: nb.length ? MSG.joined(n, nb.map((e) => e.to).join(li ? '، ' : ', ')) : MSG.alone(n) });
  };
  st.addEventListener('click', (e) => { const g = (e.target as Element).closest('g.tap'); const n = g?.getAttribute('aria-label'); if (n && nodes.includes(n)) pickNode(n); });
  st.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k !== 'Enter' && k !== ' ') return; const g = (e.target as Element).closest('g.tap'); const n = g?.getAttribute('aria-label'); if (n && nodes.includes(n)) { e.preventDefault(); pickNode(n); } });
  const bfs = (): Step[] => {
    const q = [start], seen = new Set([start]), done: string[] = [], res: Step[] = [{ done: [], cur: start, hotE: [], labels: {}, say: MSG.bfsStart(start) }];
    while (q.length) { const u = q.shift()!; done.push(u); const added: string[] = [], hotE: string[] = []; for (const e of adj.get(u)!) if (!seen.has(e.to)) { seen.add(e.to); q.push(e.to); added.push(e.to); hotE.push(e.key); } res.push({ done: [...done], cur: u, hotE, labels: {}, say: MSG.bfsTake(u, added.join(', '), q.join(', ')) }); }
    res.push({ done: [...done], cur: '', hotE: [], labels: {}, say: MSG.bfsEnd(done.join(' → ')) }); return res;
  };
  const dfs = (): Step[] => {
    const stack = [start], seen = new Set<string>(), done: string[] = [], res: Step[] = [{ done: [], cur: '', hotE: [], labels: {}, say: MSG.dfsStart(start) }];
    while (stack.length) { const u = stack.pop()!; if (seen.has(u)) continue; seen.add(u); done.push(u); const nb = adj.get(u)!.filter((e) => !seen.has(e.to)); for (const e of [...nb].reverse()) stack.push(e.to); res.push({ done: [...done], cur: u, hotE: nb.map((e) => e.key), labels: {}, say: MSG.dfsGo(u, nb.map((e) => e.to).join(', ')) }); }
    res.push({ done: [...done], cur: '', hotE: [], labels: {}, say: MSG.dfsEnd(done.join(' → ')) }); return res;
  };
  const dijkstra = (): Step[] => {
    const dist = new Map<string, number>([[start, 0]]), done = new Set<string>(), list: string[] = [], labels: Record<string, string> = { [start]: '0' }, res: Step[] = [{ done: [], cur: start, hotE: [], labels: { ...labels }, say: MSG.dStart(start) }];
    for (;;) {
      let u = '', bd = Infinity; for (const n of nodes) if (!done.has(n) && dist.has(n) && dist.get(n)! < bd) { bd = dist.get(n)!; u = n; }
      if (!u) break; done.add(u); list.push(u); const imps: string[] = [], hotE: string[] = [];
      for (const e of adj.get(u)!) { if (done.has(e.to)) continue; const nd = bd + e.w; if (!dist.has(e.to) || nd < dist.get(e.to)!) { dist.set(e.to, nd); labels[e.to] = String(nd); hotE.push(e.key); imps.push(`${e.to}: ${bd} + ${e.w} = ${nd}`); } }
      res.push({ done: [...list], cur: u, hotE, labels: { ...labels }, say: MSG.dSettle(u, bd, imps.join('; ')) });
    }
    res.push({ done: [...list], cur: '', hotE: [], labels: { ...labels }, say: MSG.dEnd(start, nodes.filter((n) => dist.has(n)).map((n) => `${n} ${dist.get(n)}`).join(', ')) }); return res;
  };
  const prim = (): Step[] => {
    const inT = new Set([start]), res: Step[] = [{ done: [start], cur: start, hotE: [], labels: {}, say: MSG.pStart(start) }]; let total = 0;
    while (inT.size < nodes.length) {
      let best: { a: string; b: string; w: number; key: string } | null = null;
      for (const a of nodes) if (inT.has(a)) for (const e of adj.get(a)!) if (!inT.has(e.to) && (!best || e.w < best.w)) best = { a, b: e.to, w: e.w, key: e.key };
      if (!best) break; inT.add(best.b); total += best.w;
      res.push({ done: nodes.filter((n) => inT.has(n)), cur: best.b, hotE: [best.key], labels: {}, say: MSG.pAdd(best.a, best.b, best.w, total) });
    }
    res.push({ done: nodes.filter((n) => inT.has(n)), cur: '', hotE: [], labels: {}, say: MSG.pEnd(inT.size, total) }); return res;
  };
  const topo = (): Step[] => {
    const indeg = new Map<string, number>(nodes.map((n) => [n, 0])); for (const e of edges) indeg.set(e.b, (indeg.get(e.b) ?? 0) + 1);
    const avail = nodes.filter((n) => indeg.get(n) === 0), list: string[] = [], res: Step[] = [{ done: [], cur: '', hotE: [], labels: {}, say: MSG.tStart(avail.join(', ')) }];
    while (avail.length) { const u = avail.shift()!; list.push(u); const now: string[] = [], hotE: string[] = []; for (const e of adj.get(u)!) { indeg.set(e.to, indeg.get(e.to)! - 1); hotE.push(e.key); if (indeg.get(e.to) === 0) { avail.push(e.to); now.push(e.to); } } res.push({ done: [...list], cur: u, hotE, labels: {}, say: MSG.tTake(u, now.join(', ')) }); }
    res.push({ done: [...list], cur: '', hotE: [], labels: {}, say: list.length === nodes.length ? MSG.tEnd(list.join(' → ')) : MSG.cycle() }); return res;
  };
  const run = async (algo: string) => {
    if (busy) return; busy = true; const g = ++gen;
    const list = ({ bfs, dfs, dijkstra, prim, topo } as Record<string, () => Step[]>)[algo]?.() ?? [];
    for (const stp of list) { if (g !== gen) return; show(stp); await wait(640); }
    if (g === gen) busy = false;
  };
  const reset = () => { gen++; busy = false; show(idle); };
  el.append(h('p', { class: 'muted', style: 'font-size:.9rem;margin:0 0 8px' }, w.pick), st, ord, row(...algos.map((a) => btn(NAMES[a]?.[li] ?? a, () => { void run(a); })), ...(algos.length ? [btn(w.reset, reset)] : [])), out);
  draw();
};
export default mount;
