import { h, s, svg, txt, btn, row, say, still, type Mount } from '../dom';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms));
type N = { ch: string; prefix: string; kids: Map<string, N>; end: boolean; up: N | null };
const S = {
  en: {
    label: 'A trie of words', legend: 'a word ends in this box', word: 'Word', ph: 'cat', pref: 'Word or prefix', php: 'ca',
    add: 'Add word', find: 'Find', reset: 'Reset',
    bad: 'Use English letters only, like cat or cart.', long: 'Keep words to 8 letters in this picture.', full: 'The picture is full. Press Reset and try other words.', ask: 'Type a word, or the start of a word, first.',
    already: (w: string) => `“${w}” is already here. Nothing new.`,
    fresh: (w: string, n: number) => `Added “${w}”: ${n} new boxes, one for each letter.`,
    shared: (w: string, n: number, p: string) => `Added “${w}”: only ${n} new box${n === 1 ? '' : 'es'}, because “${p}” was already there.`,
    marked: (w: string, n: number) => (n ? `Added “${w}”: ${n} new box${n === 1 ? '' : 'es'}, one for each new letter.` : `“${w}” was already a path. The dot now marks it as a word.`),
    start: (n: number, list: string) => `The top box is the start, the empty prefix. All ${n} words: ${list}`,
    peak: (p: string) => `This box is the prefix “${p}”.`,
    found: (p: string, n: number) => `Words starting with “${p}” (${n}):`,
    none: (p: string) => `Nothing starts with “${p}”. The walk stopped where a letter was missing.`,
    onWord: 'It is also a word itself.', onPrefix: 'It is only the start of longer words.',
  },
  ar: {
    label: 'trie للكلمات', legend: 'الكلمة بتخلص في الصندوق ده', word: 'كلمة', ph: 'cat', pref: 'كلمة أو بداية كلمة', php: 'ca',
    add: 'ضيف كلمة', find: 'دوّر', reset: 'ابدأ من الأول',
    bad: 'استخدم حروف إنجليزي بس، زي cat أو cart.', long: 'خلّي الكلمة 8 حروف بالكتير في الرسمة دي.', full: 'الرسمة اتملّت. دوس "ابدأ من الأول" وقرّب كلمات تانية.', ask: 'اكتب كلمة أو بداية كلمة الأول.',
    already: (w: string) => `“${w}” موجودة هنا بالفعل. مفيش حاجة جديدة.`,
    fresh: (w: string, n: number) => `ضفنا “${w}”: ${n} صناديق جديدة، واحد لكل حرف.`,
    shared: (w: string, n: number, p: string) => `ضفنا “${w}”: ${n} صندوق جديد بس، لأن “${p}” كان موجود بالفعل.`,
    marked: (w: string, n: number) => (n ? `ضفنا “${w}”: ${n} صناديق جديدة، واحد لكل حرف جديد.` : `“${w}” كان مسار موجود بالفعل. النقطة دلوقتي بتعلّمه ككلمة.`),
    start: (n: number, list: string) => `الصندوق اللي فوق هو البداية، البادئة الفاضية. كل الكلمات (${n}): ${list}`,
    peak: (p: string) => `الصندوق ده هو البادئة “${p}”.`,
    found: (p: string, n: number) => `الكلمات اللي بتبدأ بـ “${p}” (${n}):`,
    none: (p: string) => `مفيش حاجة بتبدأ بـ “${p}”. المشي وقف عند حرف مش موجود.`,
    onWord: 'وهي كلمة كاملة كمان.', onPrefix: 'هي بس بداية كلمات أطول منها.',
  },
};
// opts: { words?: string[] }  A trie: every box is a prefix, and a dot marks where a word ends.
const mount: Mount = (el, lang, o) => {
  const w = S[lang], W = 480, R = 15, DX = 46;
  let root: N, hot: N[] = [], busy = false, gen = 0;
  const mk = (ch: string, prefix: string, up: N | null): N => ({ ch, prefix, kids: new Map(), end: false, up });
  function build() {
    root = mk('', '', null);
    for (const raw of o?.words ?? []) {
      const word = String(raw).toLowerCase(); let n = root;
      for (const ch of word) { let c = n.kids.get(ch); if (!c) { c = mk(ch, n.prefix + ch, n); n.kids.set(ch, c); } n = c; }
      n.end = true;
    }
    hot = [];
  }
  const size = () => { let nodes = 0, leaves = 0; const go = (n: N): void => { nodes++; if (!n.kids.size) leaves++; n.kids.forEach(go); }; go(root); return { nodes, leaves }; };
  const collect = (n: N): string[] => { const out: string[] = []; const go = (x: N): void => { if (x.end) out.push(x.prefix); [...x.kids.keys()].sort().forEach((k) => go(x.kids.get(k)!)); }; go(n); return out; };
  const chain = (n: N): N[] => { const p: N[] = []; for (let x: N | null = n; x; x = x.up) p.unshift(x); return p; };
  const st = h('div'), out = say();
  const inp = h('input', { type: 'text', value: '', placeholder: w.ph, 'aria-label': w.word, dir: 'ltr', maxlength: 8, style: 'width:96px' });
  const pref = h('input', { type: 'text', value: '', placeholder: w.php, 'aria-label': w.pref, dir: 'ltr', maxlength: 8, style: 'width:96px' });
  const show = (p: string, list: string[]) => { out.textContent = `${w.found(p, list.length)} ${list.join(', ')}`; };
  function draw() {
    const pos = new Map<N, [number, number]>(), ctr = new Map<N, number>(); let slot = 0, depth = 0;
    const lay = (n: N, d: number): number => {
      depth = Math.max(depth, d);
      if (!n.kids.size) { const v = slot++; ctr.set(n, v); return v; }
      let lo = Infinity, hi = -Infinity;
      for (const k of [...n.kids.keys()].sort()) { const v = lay(n.kids.get(k)!, d + 1); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const c = (lo + hi) / 2; ctr.set(n, c); return c;
    };
    lay(root, 0); const L = Math.max(1, slot), H = 51 + depth * DX;
    for (const [n, c] of ctr) pos.set(n, [24 + ((c + 0.5) / L) * (W - 48), 28 + n.prefix.length * DX]);
    const on = new Set(hot), edges: SVGElement[] = [], boxes: SVGElement[] = [];
    for (const [n, [x, y]] of pos) {
      if (n.up) { const [px, py] = pos.get(n.up)!; edges.push(s('line', { x1: px, y1: py, x2: x, y2: y, class: `wire${on.has(n) && on.has(n.up) ? ' on' : ''}` })); }
    }
    for (const [n, [x, y]] of pos) {
      const g = s('g', { class: 'tap', role: 'button', tabindex: '0', 'aria-label': n.prefix ? `${w.peak(n.prefix)} ${collect(n).join(', ')}` : w.start(collect(n).length, collect(n).join(', ')) },
        s('circle', { cx: x, cy: y, r: R, class: `box${on.has(n) ? ' on' : ''}` }), txt(x, y + 5, n.ch || '•', { class: 'm', style: 'font-size:14px' }),
        n.end ? s('circle', { cx: x + 11, cy: y - 11, r: 4.5, style: 'fill:var(--good)' }) : null);
      const pick = () => {
        if (busy) return; hot = chain(n); draw(); const list = collect(n);
        if (!n.prefix) out.textContent = w.start(list.length, list.join(', '));
        else { show(n.prefix, list); out.textContent += ' ' + (n.end ? w.onWord : w.onPrefix); }
      };
      g.addEventListener('click', pick); g.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(); } });
      boxes.push(g);
    }
    st.replaceChildren(svg(W, H, w.label, ...edges, ...boxes));
  }
  const add = () => {
    if (busy) return;
    const word = inp.value.trim().toLowerCase();
    if (!word) { out.textContent = w.ask; return; }
    if (!/^[a-z]+$/.test(word)) { out.textContent = w.bad; return; }
    if (word.length > 8) { out.textContent = w.long; return; }
    const z = size(); if (z.nodes + word.length > 27 || z.leaves > 11) { out.textContent = w.full; return; }
    let n = root, made = 0; const path: N[] = [root];
    for (const ch of word) { let c = n.kids.get(ch); if (!c) { c = mk(ch, n.prefix + ch, n); n.kids.set(ch, c); made++; } n = c; path.push(n); }
    const had = n.end; n.end = true; hot = path;
    out.textContent = had ? w.already(word) : made === 0 ? w.marked(word, 0) : made === word.length ? w.fresh(word, made) : w.shared(word, made, word.slice(0, word.length - made));
    draw();
  };
  const find = async () => {
    if (busy) return;
    const p = pref.value.trim().toLowerCase();
    if (!p) { out.textContent = w.ask; return; }
    if (!/^[a-z]+$/.test(p)) { out.textContent = w.bad; return; }
    const g = gen; busy = true;
    let n = root; const path: N[] = [root];
    for (const ch of p) {
      const c = n.kids.get(ch);
      if (!c) { hot = path; draw(); out.textContent = w.none(p); busy = false; return; }
      n = c; path.push(n); hot = path.slice(); draw(); await wait(300); if (g !== gen) return;
    }
    hot = path; draw(); show(p, collect(n)); busy = false;
  };
  const reset = () => { gen++; busy = false; build(); out.textContent = ''; draw(); };
  build();
  const legend = h('p', { class: 'muted', style: 'font-size:.88rem;margin:0 0 6px' }, h('span', { style: 'color:var(--good)' }, '●'), ' ' + w.legend);
  el.append(legend, st, row(h('label', {}, w.word + ' ', inp), btn(w.add, add)), row(h('label', {}, w.pref + ' ', pref), btn(w.find, () => { void find(); }), btn(w.reset, reset)), out);
  draw();
};
export default mount;
