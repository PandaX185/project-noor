import { h, say, choice, type Mount } from '../dom';
const S = {
  en: { inp: 'Your number', s: 'Sign', e: 'Exponent', m: 'Fraction', stored: 'What is really stored', exact: 'This one fits exactly.', off: 'The nearest pattern is slightly off. The computer keeps this value instead.', nan: 'Type a number, such as 0.1 or -6.5.', big: 'Too big for 32 bits, so it became infinity.' },
  ar: { inp: 'الرقم بتاعك', s: 'الإشارة', e: 'الـ Exponent', m: 'الـ Fraction', stored: 'اللي اتخزّن فعلًا', exact: 'ده داخل بالظبط من غير تقريب.', off: 'أقرب نمط موجود فيه فرق بسيط، والكمبيوتر هيحتفظ بالقيمة دي بدل رقمك.', nan: 'اكتب رقم، زي 0.1 أو -6.5.', big: 'أكبر من اللي 32 bit يشيلوه، فبقى infinity.' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang], bits = h('div', { class: 'cols', style: 'grid-template-columns:auto;gap:12px;margin-top:20px' }), real = h('div', { class: 'big', style: 'font-size:1.1rem;overflow-wrap:anywhere;text-align:left' }), out = say();
  const inp = h('input', { type: 'text', inputmode: 'decimal', value: '0.1', dir: 'ltr', oninput: () => draw() });
  function draw() {
    const x = Number(inp.value.trim());
    if (inp.value.trim() === '' || Number.isNaN(x)) { out.textContent = w.nan; return; }
    const f = Math.fround(x), d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x);
    const b = d.getUint32(0).toString(2).padStart(32, '0'), exp = parseInt(b.slice(1, 9), 2);
    const part = (name: string, val: string, note: string) => h('div', {}, h('h4', {}, name), h('div', { class: 'ltr', style: 'font:600 1.05rem/1.6 var(--mono);overflow-wrap:anywhere;color:var(--accent);text-align:left' }, val), h('span', { class: 'muted ltr' }, note));
    bits.replaceChildren(part(w.s, b[0], b[0] === '1' ? '-' : '+'), part(w.e, b.slice(1, 9), exp === 0 ? '2^-126' : exp === 255 ? '' : `${exp} - 127 = ${exp - 127}`), part(w.m, b.slice(9), ''));
    const abs = Math.abs(f);
    real.textContent = Number.isFinite(f) && abs < 1e21 && (abs > 1e-15 || abs === 0) ? f.toFixed(100).replace(/\.?0+$/, '') : String(f);
    out.textContent = !Number.isFinite(f) ? w.big : f === x ? w.exact : w.off;
  }
  el.append(h('div', { class: 'row', style: 'margin-top:0;margin-bottom:14px' }, h('label', {}, w.inp, inp)), choice<string>(['0.1', '0.5', '-6.5', '16777217'].map((v) => [v, v] as [string, string]), '0.1', (v) => { inp.value = v; draw(); }), bits, h('h4', { style: 'margin-top:18px' }, w.stored), real, out);
  draw();
};
export default mount;
