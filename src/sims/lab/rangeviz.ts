import { h, s, svg, txt, btn, say, type Mount } from '../dom';
type T = [string, string];
const S = {
  en: { label: 'An array of numbers', next: 'Next step', reset: 'Reset', grow: 'Grow right', shrink: 'Shrink left', add: 'Add the next number', from: 'from', to: 'to', sum: 'Range sum', target: 'Target', win: 'Window', sumL: 'Sum', found: 'Found', none: 'none yet', bad: 'Give two positions inside the list, with from ≤ to.', lo: 'lo', hi: 'hi', mid: 'mid', yes: 'found', prefixRow: 'prefix' },
  ar: { label: 'array من الأرقام', next: 'الخطوة الجاية', reset: 'ابدأ من الأول', grow: 'كبّر يمين', shrink: 'صغّر شمال', add: 'ضيف الرقم اللي بعده', from: 'من', to: 'لـ', sum: 'مجموع المدى', target: 'المطلوب', win: 'الشباك', sumL: 'المجموع', found: 'اللي اتلاقى', none: 'لسه مفيش', bad: 'ادّيني مكانين جوّه الليستة، من ≤ لـ.', lo: 'lo', hi: 'hi', mid: 'mid', yes: 'اتلاقى', prefixRow: 'prefix' },
};
const M = {
  bStart: (n: number, t: number): T => [`A sorted list of ${n} numbers. We are looking for ${t}. Press Next step.`, `ليستة مترتبة فيها ${n} رقم. بندوّر على ${t}. دوس الخطوة الجاية.`],
  bHit: (m: number, v: number, t: number, k: number): T => [`Position ${m + 1} holds ${v}. That is ${t}. Found it in ${k} step${k > 1 ? 's' : ''}!`, `المكان ${m + 1} فيه ${v}. ده ${t} بالظبط. لقيته في ${k} خطوة!`],
  bRight: (m: number, v: number, t: number, lo: number, mid: number): T => [`Position ${m + 1} holds ${v}. ${v} is smaller than ${t}, so the answer is to the right. Throw away positions ${lo + 1} to ${mid + 1}.`, `المكان ${m + 1} فيه ${v}. ${v} أصغر من ${t}، فالإجابة على اليمين. ارمي الأماكن ${lo + 1} لـ ${mid + 1}.`],
  bLeft: (m: number, v: number, t: number, mid: number, hi: number): T => [`Position ${m + 1} holds ${v}. ${v} is bigger than ${t}, so the answer is to the left. Throw away positions ${mid + 1} to ${hi + 1}.`, `المكان ${m + 1} فيه ${v}. ${v} أكبر من ${t}، فالإجابة على الشمال. ارمي الأماكن ${mid + 1} لـ ${hi + 1}.`],
  bNone: (t: number): T => [`The range is empty: ${t} is not in the list.`, `المدى فضى: ${t} مش في الليستة.`],
  wState: (l: number, r: number, terms: string, sum: number, t: number): T => [`Window positions ${l}..${r}: ${terms} = ${sum}.` + (sum === t ? ` That is the target, ${t}. Found!` : sum > t ? ` Bigger than ${t}: shrink from the left.` : ` Smaller than ${t}: grow to the right.`), `الشباك من المكان ${l} لـ ${r}: ${terms} = ${sum}.` + (sum === t ? ` ده المطلوب، ${t}. لقيناه!` : sum > t ? ` أكبر من ${t}: صغّر من الشمال.` : ` أصغر من ${t}: كبّر من اليمين.`)],
  wEmpty: (sum: number, t: number): T => [`The window is empty: sum ${sum}.` + (sum === t ? ` That is the target, ${t}. Found!` : sum > t ? ` Bigger than ${t}: shrink from the left.` : ` Smaller than ${t}: grow to the right.`), `الشباك فاضي: المجموع ${sum}.` + (sum === t ? ` ده المطلوب، ${t}. لقيناه!` : sum > t ? ` أكبر من ${t}: صغّر من الشمال.` : ` أصغر من ${t}: كبّر من اليمين.`)],
  pStart: (): T => [`prefix[0] = 0: the sum of no numbers at all. Press the button to add one number at a time.`, `prefix[0] = 0: مجموع ولا رقم. دوس الزرار عشان تضيف رقم واحد كل مرة.`],
  pAdd: (k: number, v: number, prev: number, sum: number): T => [`prefix[${k}] = prefix[${k - 1}] + ${v} = ${prev} + ${v} = ${sum}. It is the sum of the first ${k} number${k > 1 ? 's' : ''}.`, `prefix[${k}] = prefix[${k - 1}] + ${v} = ${prev} + ${v} = ${sum}. ده مجموع أول ${k} أرقام.`],
  pFull: (): T => [`All the prefixes are ready. Now give two positions to get the sum between them without adding them one by one.`, `كل الـ prefix جاهز. دلوقتي ادّيني مكانين عشان تجيب مجموع اللي بينهم من غير ما تجمعهم واحد واحد.`],
  pRange: (l: number, r: number, a: number, b: number, res: number): T => [`Positions ${l}..${r}: prefix[${r + 1}] − prefix[${l}] = ${a} − ${b} = ${res}.`, `الأماكن ${l}..${r}: prefix[${r + 1}] − prefix[${l}] = ${a} − ${b} = ${res}.`],
};
// opts: { mode?: 'binary' | 'window' | 'prefix', a: number[], target?: number }
// Three small views of one array: binary search on a sorted list, a sliding window, and prefix sums.
const mount: Mount = (el, lang, o) => {
  const w = S[lang], li = lang === 'ar' ? 1 : 0, mode = String(o?.mode ?? 'binary');
  const a: number[] = (o?.a ?? [1, 3, 5, 7, 9, 12]).map(Number), n = a.length, target = Number(o?.target ?? 7);
  const st = h('div'), out = say(), info = h('p', { class: 'ltr', dir: 'ltr', style: 'font-family:var(--mono);font-size:.9rem;margin:10px 0 0' }), bar = h('div', { class: 'row' });
  el.append(st, info, bar, out);
  const tile = (x: number, y: number, bw: number, t: string | number, cls: string, size = 16, style = '') => s('g', { style: style || null }, s('rect', { x: x - bw / 2, y: y - 21, width: bw, height: 42, rx: 6, class: cls }), txt(x, y + 6, t, { class: 'm', style: `font-size:${size}px` }));
  const flash = (m: T) => { out.textContent = m[li]; };
  if (mode === 'binary') {
    const slot = Math.min(50, 440 / n), bw = slot - 8, X = (i: number) => 240 + (i - (n - 1) / 2) * slot, Y = 96;
    let lo = 0, hi = n - 1, mid = -1, found = -1, steps = 0, done = false;
    const draw = () => {
      const kids: SVGElement[] = [];
      for (let i = 0; i < n; i++) {
        const inRange = i >= lo && i <= hi, isMid = i === mid && found < 0, isFound = i === found;
        const cls = `box${isMid || isFound ? ' on' : ''}`;
        const style = isFound ? 'fill:color-mix(in srgb,var(--good) 35%,var(--surface));stroke:var(--good)' : !inRange ? 'opacity:.28' : '';
        kids.push(tile(X(i), Y, bw, a[i], cls, 16, style), txt(X(i), Y + 36, i, { class: 'm dim', style: `font-size:11px${inRange ? '' : ';opacity:.4'}` }));
        if (isMid) kids.push(txt(X(i), Y - 32, w.mid, { class: 'm', style: 'font-size:12px;fill:var(--accent)' }));
        if (isFound) kids.push(txt(X(i), Y - 32, '✓ ' + w.yes, { class: 'm', style: 'font-size:12px;fill:var(--good)' }));
      }
      kids.push(txt(X(lo), Y + 56, w.lo, { class: 'm dim', style: 'font-size:11px' }), txt(X(hi), Y + 56, w.hi, { class: 'm dim', style: 'font-size:11px' }));
      st.replaceChildren(svg(480, 180, w.label, ...kids));
      info.textContent = `lo ${lo}  ·  hi ${hi}` + (mid >= 0 ? `  ·  mid ${mid}` : '') + `  ·  ${w.target} ${target}`;
    };
    const next = () => {
      if (done) return;
      if (lo > hi) { done = true; mid = -1; flash(M.bNone(target)); draw(); return; }
      steps++; const m = (lo + hi) >> 1, v = a[m]; mid = m;
      if (v === target) { found = m; done = true; flash(M.bHit(m, v, target, steps)); }
      else if (v < target) { flash(M.bRight(m, v, target, lo, m)); lo = m + 1; }
      else { flash(M.bLeft(m, v, target, m, hi)); hi = m - 1; }
      draw();
    };
    const reset = () => { lo = 0; hi = n - 1; mid = -1; found = -1; steps = 0; done = false; flash(M.bStart(n, target)); draw(); };
    bar.append(btn(w.next, next), btn(w.reset, reset)); reset(); return;
  }
  if (mode === 'window') {
    const slot = Math.min(50, 440 / n), bw = slot - 8, X = (i: number) => 240 + (i - (n - 1) / 2) * slot, Y = 92;
    let L = 0, R = -1, sum = 0, hits: string[] = [];
    const rangeOf = (): [number, number] | null => (R >= L ? [L, R] : null);
    const draw = () => {
      const kids: SVGElement[] = [], cur = rangeOf();
      for (let i = 0; i < n; i++) {
        const inW = cur !== null && i >= cur[0] && i <= cur[1];
        const hit = hits.some((h) => { const [x, y] = h.split('..').map(Number); return i >= x && i <= y; });
        kids.push(tile(X(i), Y, bw, a[i], `box${inW ? ' on' : ''}`, 16, hit ? 'stroke:var(--good)' : ''), txt(X(i), Y + 36, i, { class: 'm dim', style: 'font-size:11px' }));
      }
      kids.push(txt(240, Y - 38, `${w.win}: ${cur ? `${cur[0]}..${cur[1]}` : '—'}    ${w.sumL}: ${sum}    ${w.target}: ${target}`, { class: 'm', style: 'font-size:13px' }));
      st.replaceChildren(svg(480, 160, w.label, ...kids));
      info.textContent = `${w.found}: ${hits.length ? hits.join(', ') : w.none}`;
    };
    const sayW = () => {
      const cur = rangeOf();
      if (!cur) { flash(M.wEmpty(sum, target)); if (sum === target && !hits.length) hits.push('empty'); return; }
      if (sum === target && !hits.includes(`${cur[0]}..${cur[1]}`)) hits.push(`${cur[0]}..${cur[1]}`);
      flash(M.wState(cur[0], cur[1], a.slice(cur[0], cur[1] + 1).join(' + '), sum, target));
    };
    const grow = () => { if (R >= n - 1) return; R++; sum += a[R]; sayW(); draw(); };
    const shrink = () => { if (L > R) return; sum -= a[L]; L++; sayW(); draw(); };
    const reset = () => { L = 0; R = -1; sum = 0; hits = []; sayW(); draw(); };
    bar.append(btn(w.grow, grow), btn(w.shrink, shrink), btn(w.reset, reset)); reset(); return;
  }
  // prefix sums
  const slot = Math.min(48, 430 / (n + 1)), bw = slot - 8, X = (i: number) => 240 + (i - n / 2) * slot, Y1 = 56, Y2 = 130;
  let k = 0, pref: (number | null)[] = Array(n + 1).fill(null), hl: [number, number, number, number] | null = null;
  const nin = h('input', { type: 'number', min: 0, max: n - 1, value: 1, 'aria-label': w.from, dir: 'ltr', style: 'width:70px' }), tin = h('input', { type: 'number', min: 0, max: n - 1, value: 3, 'aria-label': w.to, dir: 'ltr', style: 'width:70px' });
  const sumBtn = btn(w.sum, () => {
    const l = Math.floor(Number(nin.value)), r = Math.floor(Number(tin.value));
    if (!Number.isFinite(l) || !Number.isFinite(r) || l < 0 || r < 0 || l > r || r >= n) { flash([w.bad, w.bad]); return; }
    hl = [l, r, l, r + 1]; flash(M.pRange(l, r, pref[r + 1]!, pref[l]!, pref[r + 1]! - pref[l]!)); draw();
  }, { disabled: true });
  const draw = () => {
    const kids: SVGElement[] = [];
    for (let i = 0; i < n; i++) kids.push(tile(X(i), Y1, bw, a[i], `box${hl && i >= hl[0] && i <= hl[1] ? ' on' : ''}`, 16), txt(X(i), Y1 + 34, i, { class: 'm dim', style: 'font-size:11px' }));
    for (let i = 0; i <= n; i++) {
      const filled = pref[i] !== null, on = hl && (i === hl[2] || i === hl[3]);
      kids.push(tile(X(i), Y2, bw, filled ? pref[i]! : '?', filled ? `box${on ? ' on' : ''}` : 'box', 16, filled ? '' : 'opacity:.5'), txt(X(i), Y2 + 34, i, { class: 'm dim', style: 'font-size:11px' }));
    }
    kids.push(txt(X(0) - 34, Y2 + 6, w.prefixRow, { class: 'm dim', style: 'font-size:12px' }));
    st.replaceChildren(svg(480, 190, w.label, ...kids));
  };
  pref[0] = 0; draw();
  const add = () => {
    if (k >= n) return;
    pref[k + 1] = pref[k]! + a[k]; k++; hl = null;
    flash(M.pAdd(k, a[k - 1], pref[k - 1]!, pref[k]!));
    if (k === n) { sumBtn.disabled = false; out.textContent += ' ' + M.pFull()[li]; }
    draw();
  };
  bar.append(btn(w.add, add), h('label', {}, w.from + ' ', nin, ' ' + w.to + ' ', tin), sumBtn, btn(w.reset, () => { k = 0; pref = Array(n + 1).fill(null); pref[0] = 0; hl = null; sumBtn.disabled = true; flash(M.pStart()); draw(); }));
  flash(M.pStart());
};
export default mount;
