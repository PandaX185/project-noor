import { h, s, svg, txt, btn, say, player, still, type Mount } from '../dom';
// opts: { h, nodes: [id, x, y, label][], links: 'a>b'[], steps: { on: id[], go?: 'a>b', t: string }[] } on a 480-wide canvas.
const S = { en: { n: 'Next', b: 'Back' }, ar: { n: 'اللي بعدها', b: 'ارجع' } };
const mount: Mount = (el, lang, o) => {
  const w = S[lang], at: Record<string, [number, number]> = {}; let i = 0; const W = o.w ?? 124, H = 54;
  o.nodes.forEach(([id, x, y]: any) => { at[id] = [x, y]; });
  const st = h('div'), out = say(), cnt = h('span', { class: 'muted ltr' });
  function draw() {
    const x = o.steps[i], go = x.go?.split('>') as [string, string] | undefined;
    const line = (l: string) => { const [a, b] = l.split('>'), on = go && ((go[0] === a && go[1] === b) || (go[0] === b && go[1] === a)); return s('line', { x1: at[a][0], y1: at[a][1], x2: at[b][0], y2: at[b][1], class: `wire${on ? ' on' : ''}` }); };
    const nodes = o.nodes.map(([id, nx, ny, t]: any) => { const ls = String(t).split('|'); return s('g', {}, s('rect', { x: nx - W / 2, y: ny - H / 2, width: W, height: H, rx: 6, class: `box${x.on.includes(id) ? ' on' : ''}` }), ...ls.map((l, k) => txt(nx, ny + 6 + (k - (ls.length - 1) / 2) * 19, l))); });
    const pk = go ? s('circle', { r: 9, fill: 'var(--accent)', stroke: 'var(--bg)', 'stroke-width': 3 }) : null;
    st.replaceChildren(svg(480, o.h, x.t, ...o.links.map(line), ...nodes, pk));
    if (go && pk) { const [a, b] = go, P = (n: string) => `translate(${at[n][0]}px,${at[n][1] - (at[a][1] === at[b][1] ? H / 2 + 12 : 0)}px)`; pk.style.transform = P(b); if (!still()) pk.animate([{ transform: P(a) }, { transform: P(b) }], { duration: 900, easing: 'ease-in-out' }); }
    out.textContent = x.t; cnt.textContent = `${i + 1} / ${o.steps.length}`; bk.disabled = i === 0; nx.disabled = i === o.steps.length - 1;
  }
  const nx = btn(w.n, () => { p.stop(); i++; draw(); }), bk = btn(w.b, () => { p.stop(); i--; draw(); });
  const p = player(lang, () => { i = i >= o.steps.length - 1 ? 0 : i + 1; draw(); return i < o.steps.length - 1; }, o.ms ?? 3200);
  el.append(st, out, h('div', { class: 'row' }, nx, bk, p.button, cnt)); draw();
};
export default mount;
