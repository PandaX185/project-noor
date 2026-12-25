import { h, btn, choice, say, player, type Mount } from '../dom';
const S = { en: { a: 'Polling', b: 'Interrupts', key: 'Press a key', reset: 'Start over', w: 'work', c: 'check', h: 'handle', leg: 'Each box is one slice of CPU time.', out: (u: number, n: number) => `Useful work: ${u}%. Keys handled: ${n}.`, p: 'The CPU stops every third slice to ask, “Any key yet?”', i: 'The CPU works without looking. A key press interrupts it.' }, ar: { a: 'Polling', b: 'Interrupts', key: 'دوس زرار', reset: 'من الأول', w: 'شغل', c: 'بيسأل', h: 'بيرد', leg: 'كل مربع حتة من وقت الـ CPU.', out: (u: number, n: number) => `شغل مفيد: ${u}%. أزرار اترد عليها: ${n}.`, p: 'الـ CPU بيقف كل تالت حتة يسأل: «حد داس حاجة؟»', i: 'الـ CPU شغال ومش باصص. لما حد يدوس زرار، هو اللي بيقاطعه.' } };
const mount: Mount = (el, lang) => {
  const w = S[lang]; let m = 'p', log: string[] = [], wait = 0, k = 0, all = 0, use = 0, n = 0; const box = h('div', { class: 'cells', style: 'grid-template-columns:repeat(auto-fill,minmax(58px,1fr));min-height:140px;align-content:start' }), out = say(), info = h('p', { class: 'muted' });
  const reset = () => { log = []; wait = k = all = use = n = 0; info.textContent = m === 'p' ? w.p : w.i; draw(); };
  const step = () => { let t = 'w'; if (m === 'p') { if (k === 2) { k = 0; t = 'c'; if (wait) log.push('c'), all++, (t = 'h'); } else k++; } else if (wait) t = 'h'; if (t === 'h') { wait--; n++; } if (t === 'w') use++; all++; log.push(t); if (log.length > 32) log = log.slice(-32); draw(); return true; };
  const p = player(lang, step, 450);
  const K = btn(w.key, () => { wait++; draw(); });
  function draw() { K.textContent = wait ? `${w.key} (${wait})` : w.key; box.replaceChildren(...log.map((t) => h('div', { class: `cell${t === 'w' ? ' on' : t === 'c' ? ' miss' : ' hit'}`, style: 'font-family:var(--body);line-height:2.2' }, (w as any)[t]))); out.textContent = all ? w.out(Math.round((use / all) * 100), n) : w.leg; }
  el.append(choice<string>([['p', w.a], ['i', w.b]], 'p', (v) => { m = v; reset(); }), info, box, out, h('div', { class: 'row' }, p.button, K, btn(w.reset, () => { p.stop(); reset(); }))); reset();
};
export default mount;
