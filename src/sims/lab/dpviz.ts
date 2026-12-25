import { h, s, svg, txt, btn, say, type Mount } from '../dom';
type T = [string, string];
const S = {
  en: { label: 'A DP table being filled', next: 'Next cell', reset: 'Reset', start: 'Press “Next cell”. Each value is built only from values that are already in the table.', base: 'It is a base case: the table starts with it.', from: 'It comes from' },
  ar: { label: 'جدول DP بيتعبّى', next: 'الخلية الجاية', reset: 'ابدأ من الأول', start: 'دوس “الخلية الجاية”. كل قيمة بتتبني بس من قيم موجودة في الجدول خلاص.', base: 'دي حالة أساسية: الجدول بيبدأ بيها.', from: 'بتتبني من' },
};
const NAME: Record<string, T> = { up: ['above', 'اللي فوق'], left: ['left', 'اللي على الشمال'], diag: ['diagonal', 'القطري'] };
// opts: { rows?: string[], cols: string[], values: (number | null)[][], diag?: boolean, line?: boolean }
// A dynamic-programming table filled one cell at a time; the cells it reads are highlighted.
const mount: Mount = (el, lang, o) => {
  const w = S[lang], li = lang === 'ar' ? 1 : 0;
  const cols: string[] = (o?.cols ?? []).map(String), line = !!o?.line;
  const rows: string[] = line ? [''] : (o?.rows ?? []).map(String);
  const vals: (number | null)[][] = line ? [((o?.values ?? [[]])[0] ?? []).map((x: any) => (x === null || x === undefined ? null : Number(x)))] : (o?.values ?? []).map((r: any[]) => r.map((x) => (x === null || x === undefined ? null : Number(x))));
  const R = vals.length, C = vals[0]?.length ?? 0;
  const order: [number, number][] = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (vals[r][c] !== null) order.push([r, c]);
  const dep2 = (r: number, c: number): [string, number, number][] => { const out: [string, number, number][] = []; if (r > 0) out.push(['up', r - 1, c]); if (c > 0) out.push(['left', r, c - 1]); if (o?.diag && r > 0 && c > 0) out.push(['diag', r - 1, c - 1]); return out; };
  const dep1 = (r: number, c: number): [string, number, number][] => { const out: [string, number, number][] = []; if (c - 1 >= 0) out.push(['left', r, c - 1]); if (c - 2 >= 0) out.push(['left', r, c - 2]); return out; };
  const deps = line ? dep1 : dep2;
  let at = 0, hot: [number, number] | null = null, hotDeps: [number, number][] = [];
  const st = h('div'), out = say(), bar = h('div', { class: 'row' });
  const filled = (r: number, c: number) => { const k = order.findIndex(([a, b]) => a === r && b === c); return k >= 0 && k < at; };
  function draw() {
    const kids: SVGElement[] = [], onD = (r: number, c: number) => hotDeps.some(([a, b]) => a === r && b === c);
    if (line) {
      const cw = Math.min(56, 452 / Math.max(C, 1)), x0 = 240 - (C * cw) / 2, y0 = 54, bh = 44;
      for (let c = 0; c < C; c++) {
        const x = x0 + c * cw, isHot = hot?.[1] === c, isDep = onD(0, c);
        kids.push(s('rect', { x: x + 3, y: y0, width: cw - 6, height: bh, rx: 6, class: `box${isHot ? ' on' : ''}`, style: isDep ? 'stroke:var(--cold);stroke-width:3' : '' }));
        kids.push(txt(x + cw / 2, y0 + 28, filled(0, c) ? vals[0][c]! : '·', { class: `m${filled(0, c) ? '' : ' dim'}`, style: 'font-size:17px' }));
        kids.push(txt(x + cw / 2, y0 + bh + 22, cols[c] ?? c, { class: 'm dim', style: 'font-size:13px' }));
      }
      kids.push(txt(240, 20, `DP[${C}]`, { class: 'm dim', style: 'font-size:12px' }));
      st.replaceChildren(svg(480, y0 + bh + 40, w.label, ...kids));
    } else {
      const headW = 44, cw = Math.min(66, (452 - headW) / Math.max(C, 1)), ch = 42, x0 = 16 + headW, y0 = 40;
      for (let c = 0; c < C; c++) kids.push(txt(x0 + c * cw + cw / 2, y0 - 12, cols[c] ?? c, { class: 'm', style: 'font-size:15px' }));
      for (let r = 0; r < R; r++) {
        kids.push(txt(16 + headW / 2 - 4, y0 + r * ch + ch / 2 + 5, rows[r] ?? r, { class: 'm', style: 'font-size:15px' }));
        for (let c = 0; c < C; c++) {
          const x = x0 + c * cw, y = y0 + r * ch, isHot = hot?.[0] === r && hot?.[1] === c, isDep = onD(r, c), v = vals[r][c], has = filled(r, c);
          kids.push(s('rect', { x: x + 2, y: y + 2, width: cw - 4, height: ch - 4, rx: 6, class: `box${isHot ? ' on' : ''}`, style: isDep ? 'stroke:var(--cold);stroke-width:3' : !has ? 'opacity:.45' : '' }));
          kids.push(txt(x + cw / 2, y + ch / 2 + 5, has ? v! : '·', { class: `m${has ? '' : ' dim'}`, style: 'font-size:15px' }));
        }
      }
      st.replaceChildren(svg(480, y0 + R * ch + 8, w.label, ...kids));
    }
  }
  const next = () => {
    if (at >= order.length) return;
    const [r, c] = order[at]; at++;
    const ds = deps(r, c).filter(([, a, b]) => vals[a][b] !== null && filled(a, b));
    hot = [r, c]; hotDeps = ds.map(([, a, b]) => [a, b]);
    const cell = line ? `DP[${c}]` : `dp[${r}][${c}]`;
    const sep = li ? ' و ' : ', ';
    const parts = ds.map(([k, a, b]) => (line ? `DP[${b}] = ${vals[a][b]}` : `${NAME[k][li]} dp[${a}][${b}] = ${vals[a][b]}`));
    out.textContent = `${cell} = ${vals[r][c]}. ` + (parts.length ? `${w.from}: ${parts.join(sep)}.` : w.base) + (at === order.length ? (li ? ` الجدول خلص. آخر خلية هي الإجابة: ${vals[r][c]}.` : ` That is the whole table. The last cell is the answer: ${vals[r][c]}.`) : '');
    draw();
  };
  const reset = () => { at = 0; hot = null; hotDeps = []; out.textContent = w.start; draw(); };
  el.append(st, bar, out); bar.append(btn(w.next, next), btn(w.reset, reset)); reset();
};
export default mount;
