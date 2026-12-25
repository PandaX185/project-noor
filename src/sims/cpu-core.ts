// The Nour-16 teaching CPU: 4 registers, 32 words of memory, one word per instruction.
export const OPS = ['HALT', 'SET', 'LOAD', 'STORE', 'ADD', 'SUB', 'JMP', 'JZ', 'JNZ', 'OUT'] as const;
export type Op = (typeof OPS)[number];
export interface Ins { op: Op; d: number; s: number; n: number; line: number }
export class AsmError extends Error { line: number; token: string; constructor(line: number, token: string) { super(`line ${line}: ${token}`); this.line = line; this.token = token; } }
export const encode = (i: Ins) => (OPS.indexOf(i.op) << 12) | (i.d << 10) | (i.s << 8) | (i.n & 255);
export const decode = (w: number): Ins => ({ op: OPS[(w >> 12) & 15] ?? 'HALT', d: (w >> 10) & 3, s: (w >> 8) & 3, n: w & 255, line: -1 });
export function show(i: Ins): string {
  const r = `R${i.d}`;
  switch (i.op) {
    case 'HALT': return 'HALT'; case 'SET': return `SET ${r}, ${i.n}`; case 'LOAD': return `LOAD ${r}, [${i.n}]`; case 'STORE': return `STORE ${r}, [${i.n}]`;
    case 'ADD': case 'SUB': return `${i.op} ${r}, R${i.s}`; case 'JMP': return `JMP ${i.n}`; case 'OUT': return `OUT ${r}`; default: return `${i.op} ${r}, ${i.n}`;
  }
}
export function assemble(src: string): { ins: Ins[]; data: Record<number, number> } {
  const labels: Record<string, number> = {}, rows: { t: string[]; line: number }[] = [], data: Record<number, number> = {};
  src.split('\n').forEach((raw, k) => {
    let l = raw.replace(/;.*/, '').trim(); if (!l) return;
    const m = l.match(/^([a-z_]\w*):\s*(.*)$/i);
    if (m) { labels[m[1].toLowerCase()] = rows.length; l = m[2]; if (!l) return; }
    const dt = l.match(/^\[(\d+)\]\s*=\s*(\d+)$/);
    if (dt) { if (+dt[1] > 31 || +dt[2] > 255) throw new AsmError(k + 1, l); data[+dt[1]] = +dt[2]; return; }
    rows.push({ t: l.split(/[\s,]+/).filter(Boolean), line: k + 1 });
  });
  const ins = rows.map(({ t, line }) => {
    const bad = (x = t.join(' ')): never => { throw new AsmError(line, x); };
    const op = t[0].toUpperCase() as Op; if (!OPS.includes(op)) bad(t[0]);
    const want = { HALT: 0, JMP: 1, OUT: 1 }[op as string] ?? 2; if (t.length - 1 !== want) bad();
    const reg = (x: string) => (/^r[0-3]$/i.test(x) ? +x[1] : bad(x));
    const num = (x: string, max: number) => (/^\d+$/.test(x) && +x <= max ? +x : bad(x));
    const mem = (x: string) => (/^\[\d+\]$/.test(x) ? num(x.slice(1, -1), 31) : bad(x));
    const to = (x: string) => labels[x.toLowerCase()] ?? num(x, 31);
    const i: Ins = { op, d: 0, s: 0, n: 0, line };
    if (op === 'JMP') i.n = to(t[1]); else if (op !== 'HALT') i.d = reg(t[1]);
    if (op === 'SET') i.n = num(t[2], 255);
    if (op === 'LOAD' || op === 'STORE') i.n = mem(t[2]);
    if (op === 'ADD' || op === 'SUB') i.s = reg(t[2]);
    if (op === 'JZ' || op === 'JNZ') i.n = to(t[2]);
    return i;
  });
  const clash = Object.keys(data).map(Number).find((a) => a < ins.length);
  if (ins.length > 32 || clash !== undefined) throw new AsmError(1, `[${clash ?? 32}]`);
  return { ins, data };
}
export class Cpu {
  mem = new Array<number>(32).fill(0); r = [0, 0, 0, 0]; pc = 0; ir = 0; at = 0; phase = 0; halted = false; out: number[] = []; hot = -1; hotR = -1; steps = 0; size = 0;
  constructor(src: string) { const { ins, data } = assemble(src); this.size = ins.length; ins.forEach((i, k) => (this.mem[k] = encode(i))); for (const [a, v] of Object.entries(data)) this.mem[+a] = v; }
  /** One phase: 0 fetch, 1 decode, 2 execute. Returns the phase just performed. */
  tick(): number {
    if (this.halted) return -1;
    const ph = this.phase; this.hot = this.hotR = -1; this.phase = (ph + 1) % 3;
    if (ph === 0) { this.at = this.pc; this.ir = this.mem[this.pc]; this.hot = this.pc; this.pc = (this.pc + 1) % 32; }
    if (ph === 2) {
      const i = decode(this.ir), R = this.r; this.steps++;
      const put = (v: number) => { R[i.d] = v & 255; this.hotR = i.d; };
      switch (i.op) {
        case 'HALT': this.halted = true; break; case 'SET': put(i.n); break;
        case 'LOAD': put(this.mem[i.n & 31]); this.hot = i.n & 31; break; case 'STORE': this.mem[i.n & 31] = R[i.d]; this.hot = i.n & 31; break;
        case 'ADD': put(R[i.d] + R[i.s]); break; case 'SUB': put(R[i.d] - R[i.s]); break;
        case 'JMP': this.pc = i.n & 31; break; case 'JZ': if (!R[i.d]) this.pc = i.n & 31; break; case 'JNZ': if (R[i.d]) this.pc = i.n & 31; break;
        case 'OUT': this.out.push(R[i.d]); if (this.out.length > 40) this.out.shift(); break;
      }
    }
    return ph;
  }
}
