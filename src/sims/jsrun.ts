// Runs learner JavaScript for the Arena and boss fights. Each test is `print(f(...))`, compared as text, exactly like Sahl.
// The code runs in a Web Worker so a loop that never ends can be stopped, and it never touches the page.

/** Shared by the worker and the Node checker. `print` shows values the way Sahl does, so expected outputs are the same. */
export const CORE = `
const show = (v, inner) => {
  if (v === null || v === undefined) return 'nothing';
  if (typeof v === 'string') return inner ? '"' + v + '"' : v;
  if (Array.isArray(v)) return '[' + v.map((x) => show(x, true)).join(', ') + ']';
  if (typeof v === 'function') return 'function ' + v.name;
  if (typeof v === 'object') return '{' + Object.entries(v).map(([k, x]) => k + ': ' + show(x, true)).join(', ') + '}';
  return String(v);
};
const run1 = (code, call) => {
  const out = [];
  const print = (...a) => { out.push(a.map((x) => show(x)).join(' ')); };
  try { new Function('print', '"use strict";\\n' + code + '\\n' + call)(print); return { out: out.length ? out[out.length - 1] : '', error: null }; }
  catch (e) { return { out: out.length ? out[out.length - 1] : '', error: (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)) }; }
};
`;

export interface JsResult { out: string; error: string | null; timeout?: boolean }

const WORKER = `${CORE}
onmessage = (m) => { const { code, call, i } = m.data; postMessage({ i, ...run1(code, call) }); };`;

/** Runs every call against the code. A call that takes longer than `ms` is stopped and reported as a timeout. */
export async function runJs(code: string, calls: string[], ms = 2000): Promise<JsResult[]> {
  const url = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }));
  const results: JsResult[] = [];
  let w: Worker | null = null;
  try {
    for (let i = 0; i < calls.length; i++) {
      w ??= new Worker(url);
      const worker = w;
      results.push(await new Promise<JsResult>((resolve) => {
        const t = setTimeout(() => { worker.terminate(); w = null; resolve({ out: '', error: null, timeout: true }); }, ms);
        worker.onmessage = (e) => { clearTimeout(t); resolve({ out: e.data.out, error: e.data.error }); };
        worker.onerror = (e) => { clearTimeout(t); e.preventDefault(); resolve({ out: '', error: e.message || 'Error' }); };
        worker.postMessage({ code, call: calls[i], i });
      }));
    }
  } finally { w?.terminate(); URL.revokeObjectURL(url); }
  return results;
}

const KW = new Set('function return if else for while do break continue const let var of in new class extends this typeof instanceof true false null undefined switch case default throw try catch finally async await'.split(' '));
const GLOBALS = new Set('print Math String Number Array Object JSON Map Set parseInt parseFloat console isNaN'.split(' '));
/** Colours one line of JavaScript with the same classes the Sahl highlighter uses. */
export function paintJs(line: string): [string, string][] {
  const out: [string, string][] = []; let last = 0;
  for (const m of line.matchAll(/(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|([\p{L}_$][\p{L}\p{M}\p{N}_$]*)|(\d+(?:\.\d+)?)/gu)) {
    if (m.index! > last) out.push(['', line.slice(last, m.index)]);
    out.push([m[1] ? 'com' : m[2] ? 'str' : m[4] ? 'num' : KW.has(m[3]) ? 'kw' : GLOBALS.has(m[3]) ? 'fn' : '', m[0]]);
    last = m.index! + m[0].length;
  }
  if (last < line.length) out.push(['', line.slice(last)]);
  return out;
}
