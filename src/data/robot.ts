// Nour, the assistant robot. Only a face, in the style of a small desk robot: a dark screen with glowing eyes that look around and blink,
// and a mouth that is a single curved line. The mood is a class on the svg (idle, happy, oops, think); what Nour wears depends on the story.
const wear: Record<string, string> = {
  machine: '<path class="gear" d="M24 34a36 30 0 0 1 72 0z"/><rect class="gear" x="18" y="32" width="84" height="6" rx="3"/><circle class="lite" cx="60" cy="13" r="7"/><path class="beam" d="M52 6 40-7M60 3V-12M68 6 80-7"/>',
  programming: '<path class="gear" d="M26 33c0-25 68-25 68 0z"/><path class="gear" d="M20 33h80v6H20z"/><circle class="gear" cx="60" cy="9" r="4"/>',
  dsa: '<path class="gear" d="M22 34h76v6H22zM28 34a32 28 0 0 1 64 0z"/><path class="ln" d="M53 10v18M67 10v18"/>',
  os: '<path class="wire2" d="M12 62V44a48 28 0 0 1 96 0v18"/><rect class="gear" x="3" y="50" width="14" height="26" rx="6"/><rect class="gear" x="103" y="50" width="14" height="26" rx="6"/><path class="wire2" d="M10 76q2 16 28 14"/><circle class="gear" cx="40" cy="90" r="4"/>',
  databases: '<circle class="wire2" cx="42" cy="57" r="17"/><circle class="wire2" cx="78" cy="57" r="17"/><path class="wire2" d="M59 57h2M25 53l-10-4M95 53l10-4"/>',
  networking: '<path class="gear" d="M26 34c2-24 66-24 68 0z"/><path class="gear" d="M20 34h72c10 0 14 5 8 8H24z"/><rect class="gear" x="82" y="88" width="28" height="20" rx="3"/><path class="ln" d="M82 90l14 9 14-9"/>',
  tools: '<path class="gear" d="M26 34c0-22 68-22 68 0z"/><rect class="gear" x="20" y="32" width="80" height="7" rx="3"/><path class="ln" d="M44 16v16M60 12v20M76 16v16"/>',
  math: '<path class="gear" d="M34 30h52v7H34z"/><path class="gear" d="M60 4 112 22 60 38 8 22z"/><path class="ln" d="M104 24v18"/><circle class="lite" cx="104" cy="45" r="4"/>',
};
const eye = (x: number, side: string) => `<g class="eye ${side}"><rect class="ball" x="${x - 8}" y="45" width="16" height="25" rx="8"/><path class="arc" d="M${x - 10} 64Q${x} 46 ${x + 10} 64"/><circle class="glint" cx="${x - 2.500}" cy="52" r="2.800"/><path class="tear" d="M${x - 6} 72q-4 6 0 9t6-3q0-3-6-6z"/></g>`;
// Every robot gets its own starting phase and tempo, so a page of Nours never blinks or bobs in lockstep.
let seq = 0;
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const robot = (story = '', mood = 'idle', label = '') => {
  const h = hash(`${story}|${mood}|${label}|${++seq}`);
  // Golden-ratio spacing gives every robot a distinct, evenly spread phase; the hash varies the tempo.
  const phase = (-(((seq * 0.61803398875) % 1) * 9)).toFixed(3);
  const speed = (0.82 + ((h >>> 10) % 45) / 100).toFixed(2);
  return `<svg class="rb ${mood}" viewBox="0 -14 120 122" style="--rb-p:${phase}s;--rb-s:${speed}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><g class="bob"><rect class="ear" x="3" y="50" width="10" height="24" rx="5"/><rect class="ear" x="107" y="50" width="10" height="24" rx="5"/><rect class="shell" x="10" y="22" width="100" height="78" rx="34"/><rect class="visor" x="18" y="30" width="84" height="63" rx="27"/><path class="shut" d="M32 64Q42 72 52 64"/><path class="shut" d="M68 64Q78 72 88 64"/><g class="look"><g class="aim"><g class="eyes">${eye(42, 'l')}${eye(78, 'r')}</g></g></g><path class="m" d="M52 78Q60 84 68 78"/>${wear[story] ?? ''}<g class="fx"><text class="zz" x="104" y="44">z</text><text class="zz z2" x="110" y="32">Z</text><path class="star" transform="translate(6 40)" d="M0-6L1.800-1.800 6 0 1.800 1.800 0 6-1.800 1.800-6 0-1.800-1.800Z"/><path class="star s2" transform="translate(114 44)" d="M0-6L1.800-1.800 6 0 1.800 1.800 0 6-1.800 1.800-6 0-1.800-1.800Z"/><path class="star s3" transform="translate(112 96)" d="M0-6L1.800-1.800 6 0 1.800 1.800 0 6-1.800 1.800-6 0-1.800-1.800Z"/></g></g></svg>`;
};
