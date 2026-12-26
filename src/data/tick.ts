// Content strings mark code with `backticks`. tick() turns them into <code> for set:html, plain() just drops the marks.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const tick = (s: string) => esc(s).replace(/`([^`]+)`/g, '<code class="tick" dir="ltr">$1</code>');
export const plain = (s: string) => s.replace(/`([^`]+)`/g, '$1');
