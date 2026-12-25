import { h, bin, hex, type Mount } from '../dom';
const S = {
  en: { inp: 'Type anything, up to 12 characters', ch: 'Character', cp: 'Code point', by: 'UTF-8 bytes', tot: (c: number, b: number) => `${c} code points, ${b} bytes` },
  ar: { inp: 'اكتب أي حاجة، لحد 12 حرف', ch: 'الحرف', cp: 'الـ Code point', by: 'الـ UTF-8 bytes', tot: (c: number, b: number) => `${c} code points، و ${b} bytes` },
};
const mount: Mount = (el, lang) => {
  const w = S[lang], body = h('tbody'), tot = h('p', { class: 'say', style: 'min-height:0' });
  const inp = h('input', { type: 'text', value: 'Hi نور ☕', dir: 'auto', oninput: () => draw() });
  function draw() {
    const cs = [...inp.value].slice(0, 12), enc = new TextEncoder(); let n = 0;
    body.replaceChildren(...cs.map((c) => { const b = [...enc.encode(c)]; n += b.length; return h('tr', {}, h('td', { style: 'font-family:var(--body);font-size:1.2rem' }, c === ' ' ? '␠' : c), h('td', { class: 'ltr' }, `U+${hex(c.codePointAt(0)!, Math.max(4, c.codePointAt(0)!.toString(16).length))}`), h('td', {}, ...b.map((x) => h('span', { class: 'ltr', style: 'display:inline-block;margin:0 5px', title: bin(x) }, bin(x))))); }));
    tot.textContent = w.tot(cs.length, n);
  }
  el.append(h('label', { style: 'margin-bottom:14px' }, w.inp, inp), h('div', { class: 'scroll' }, h('table', { dir: 'ltr', style: 'width:100%' }, h('thead', {}, h('tr', {}, h('th', {}, w.ch), h('th', {}, w.cp), h('th', {}, w.by))), body)), tot);
  draw();
};
export default mount;
