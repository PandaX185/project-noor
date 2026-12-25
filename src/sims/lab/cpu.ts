import { h, btn, choice, say, player, bin, type Mount } from '../dom';
import { Cpu, AsmError, decode, show } from '../cpu-core';
const S = {
  en: { step: 'Next step', reset: 'Restart', load: 'Assemble', ph: ['Fetch', 'Decode', 'Execute'], regs: 'Registers', mem: 'Memory', out: 'Output', ir: 'Instruction register', code: 'Your program', ready: 'Ready. The program counter points at address 0.', f: (a: number) => `Fetch: read the word at address ${a} into the instruction register, then move PC forward.`, d: (t: string) => `Decode: the bits mean “${t}”. The control unit sets up the right wires.`, e: (t: string) => `Execute: ${t} is done.`, jump: (a: number) => ` PC now points at ${a}.`, halt: 'HALT. The CPU has stopped.', err: (l: number, x: string) => `Line ${l}: I do not understand “${x}”.`, stop: 'Paused after 400 instructions. Is there a loop that never ends?' },
  ar: { step: 'الخطوة اللي بعدها', reset: 'من الأول', load: 'حوّل وشغّل', ph: ['Fetch', 'Decode', 'Execute'], regs: 'الـ Registers', mem: 'الذاكرة', out: 'الخرج', ir: 'الـ Instruction register', code: 'البرنامج بتاعك', ready: 'جاهز. الـ program counter واقف عند العنوان 0.', f: (a: number) => `Fetch: هات الكلمة اللي في العنوان ${a} وحطها في الـ instruction register، وقدّم الـ PC.`, d: (t: string) => `Decode: الـ bits دي معناها \u2068${t}\u2069. الـ control unit بتجهّز الأسلاك المناسبة.`, e: (t: string) => `Execute: \u2068${t}\u2069 اتنفّذت.`, jump: (a: number) => ` الـ PC بقى عند ${a}.`, halt: 'HALT. الـ CPU وقف.', err: (l: number, x: string) => `سطر ${l}: مش فاهم \u2068${x}\u2069.`, stop: 'وقفت بعد 400 أمر. يمكن عندك loop مبيخلصش؟' },
};
const mount: Mount = (el, lang, o) => {
  const w = S[lang], progs: { name: string; src: string }[] = o.programs; let src = progs[0].src, c = new Cpu(src), last = -1;
  const phs = w.ph.map((x) => h('div', { class: 'cell', style: 'flex:1;font-size:.95rem;padding:5px' }, x)), regs = h('div', { class: 'cells', style: 'grid-template-columns:repeat(5,1fr)' }), mem = h('div', { class: 'cells', style: 'grid-template-columns:repeat(auto-fill,minmax(138px,1fr))' }), ir = h('div', { class: 'ltr', style: 'font:600 1rem/1.8 var(--mono);text-align:left' }), out = say(), port = h('div', { class: 'big', style: 'min-height:1.4em;overflow-wrap:anywhere;text-align:left' });
  const ta = h('textarea', { rows: 10, spellcheck: 'false', dir: 'ltr', style: 'width:100%;line-height:1.6', 'aria-label': w.code }); ta.value = src;
  function draw() {
    phs.forEach((p, i) => p.classList.toggle('on', i === last));
    regs.replaceChildren(...[['PC', c.pc, -2], ...c.r.map((v, i) => [`R${i}`, v, i])].map(([n, v, i]) => h('div', { class: `cell${i === c.hotR ? ' on' : ''}`, style: 'padding:4px' }, h('div', { class: 'muted' }, n as string), h('div', { style: 'font-size:1.15rem' }, v as number))));
    ir.textContent = last < 0 ? '—' : `${bin(c.ir, 16).replace(/(....)(..)(..)(.*)/, '$1 $2 $3 $4')}   ${last > 0 ? show(decode(c.ir)) : ''}`;
    mem.replaceChildren(...c.mem.map((v, a) => h('div', { class: `cell${a === c.hot ? ' hit' : a === c.pc && !c.halted ? ' on' : ''}`, style: 'text-align:left;padding:0 8px;white-space:nowrap' }, h('span', { class: 'muted' }, `${String(a).padStart(2, ' ')} `), a < c.size ? show(decode(v)) : v)));
    port.textContent = c.out.join(' ') || '—'; nx.disabled = c.halted;
  }
  const step = () => {
    const ph = c.tick(); if (ph < 0) return false; last = ph; const i = decode(c.ir), t = show(i);
    out.textContent = ph === 0 ? w.f(c.at) : ph === 1 ? w.d(t) : c.halted ? w.halt : w.e(t) + (i.op.startsWith('J') ? w.jump(c.pc) : '');
    draw(); if (c.steps >= 400) { out.textContent = w.stop; c.steps = 0; return false; } return !c.halted;
  };
  const p = player(lang, step, o.ms ?? 750), nx = btn(w.step, () => { p.stop(); step(); });
  const reset = () => { p.stop(); try { c = new Cpu(src); last = -1; out.textContent = w.ready; draw(); } catch (e) { if (!(e instanceof AsmError)) throw e; out.textContent = w.err(e.line, e.token); } };
  el.append(progs.length > 1 ? choice<number>(progs.map((x, i) => [i, x.name]), 0, (i) => { src = progs[i].src; ta.value = src; reset(); }) : '',
    o.edit ? h('div', {}, h('h4', {}, w.code), ta, h('div', { class: 'row', style: 'margin-bottom:18px' }, btn(w.load, () => { src = ta.value; reset(); }))) : '',
    h('div', { style: 'display:flex;gap:6px;direction:ltr;margin-bottom:14px' }, ...phs), h('div', { class: 'row', style: 'margin-top:0' }, nx, p.button, btn(w.reset, reset)), out,
    h('div', { class: 'cols' }, h('div', {}, h('h4', {}, w.regs), regs), h('div', {}, h('h4', {}, w.ir), ir, h('h4', { style: 'margin-top:8px' }, w.out), port)), h('h4', { style: 'margin-top:16px' }, w.mem), mem);
  reset();
};
export default mount;
