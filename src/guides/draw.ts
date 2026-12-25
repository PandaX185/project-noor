import { s, label } from './kit';
/** A point map for drawing graphs: node name to [x, y]. */
export type Pt = Record<string, [number, number]>;
const same = (a: [string, string], b: [string, string]) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
/** Draw a graph inside a 480-wide board. hotE is a list of "A-B" keys or pairs. */
export function drawGraph(P: Pt, E: [string, string][], o: { hotN?: string[]; hotE?: (string | [string, string])[]; extra?: (SVGElement | null | false)[]; dir?: boolean; w?: Record<string, number>; r?: number; text?: Record<string, string> } = {}) {
  const r = o.r ?? 18, hn = new Set(o.hotN ?? []);
  const lit = (e: [string, string]) => (o.hotE ?? []).some((x) => (typeof x === 'string' ? x === `${e[0]}-${e[1]}` || x === `${e[1]}-${e[0]}` : same(x, e)));
  const lines: SVGElement[] = [], dots: SVGElement[] = [], tags: SVGElement[] = [];
  for (const e of E) {
    const [a, b] = e, [x1, y1] = P[a], [x2, y2] = P[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, on = lit(e);
    const cut = o.dir ? r + 8 : r + 1;
    lines.push(s('line', { x1: x1 + ux * (r + 1), y1: y1 + uy * (r + 1), x2: x2 - ux * cut, y2: y2 - uy * cut, class: `wire${on ? ' on' : ''}` }));
    if (o.dir) { const tx = x2 - ux * r, ty = y2 - uy * r, bx = tx - ux * 11, by = ty - uy * 11; lines.push(s('polygon', { points: `${tx},${ty} ${bx - uy * 5.5},${by + ux * 5.5} ${bx + uy * 5.5},${by - ux * 5.5}`, style: `fill:${on ? 'var(--accent)' : 'var(--line)'}` })); }
    const wt = o.w?.[`${a}-${b}`] ?? o.w?.[`${b}-${a}`];
    if (wt !== undefined) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; tags.push(s('rect', { x: mx - 11, y: my - 10, width: 22, height: 17, rx: 5, style: 'fill:var(--bg);opacity:.92' }), label(mx, my + 3, wt, `m${on ? ' on' : ''}`, 13)); }
  }
  for (const k of Object.keys(P)) {
    const [x, y] = P[k];
    dots.push(s('g', {}, s('circle', { cx: x, cy: y, r, class: `box${hn.has(k) ? ' on' : ''}` }), label(x, y + 5, o.text?.[k] ?? k, 'm', k.length > 2 ? 12 : 15)));
  }
  return [...lines, ...dots, ...tags, ...(o.extra ?? []).filter(Boolean)];
}
