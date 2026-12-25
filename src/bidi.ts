// In right-to-left text, browsers reorder "-5" and "2 + 3 = 5". Isolate such runs so they always read left to right.
const NUM = '\\(*[−-]?(?:\\d+(?:[.,]\\d+)*|[½¼⅛])\\)*[⁰¹²³⁴-⁹ⁿ]*%?';
const OP = '\\s*[×+−=≈/-]\\s*';
const LOGIC = '(?:\\(*\\b(?:NOT|AND|OR|XOR|NAND|NOR|[A-C01])\\b\\)*[ ]?){3,}';
const RUN = new RegExp(`${LOGIC}|${NUM}(?:${OP}${NUM})+|(?<![\\w.])\\d+(?:\\.\\d+)?%|(?<![\\w)])[−-]\\d+(?:[.,]\\d+)*`, 'g');
function balance(run: string): [string, string, string] {
  let a = 0, b = run.length;
  const count = (c: string) => run.slice(a, b).split(c).length - 1;
  while (run[b - 1] === ' ') b--;
  while (run[b - 1] === ')' && count(')') > count('(')) b--;
  while (run[a] === '(' && count('(') > count(')')) a++;
  return [run.slice(0, a), run.slice(a, b), run.slice(b)];
}
export const isolate = (text: string, open = '\u2066', close = '\u2069') =>
  text.replace(RUN, (m) => { const [x, y, z] = balance(m); return `${x}${open}${y}${close}${z}`; });
export function isolateHtml(html: string) {
  let skip = 0;
  return html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<\/?([a-z][\w-]*)\b(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/gi, (part, _raw, tag?: string) => {
    if (part.startsWith('<')) {
      if (tag && /^(head|pre|code|svg)$/i.test(tag)) skip += part.startsWith('</') ? -1 : 1;
      return part;
    }
    return skip ? part : isolate(part, '<bdi dir="ltr">', '</bdi>');
  });
}
