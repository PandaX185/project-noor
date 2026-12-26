// Which language the learner writes code exercises in. Lessons stay in Sahl; the Arena and boss fights can use real languages too.
export type Code = 'sahl' | 'js';
const KEY = 'nour:code';
export const CODE_LANGS: { id: Code; label: string; ext: string; icon: string }[] = [
  { id: 'sahl', label: 'Sahl', ext: 'sahl', icon: 'S' },
  { id: 'js', label: 'JavaScript', ext: 'js', icon: 'JS' },
];
export const codeLang = (): Code => { try { return localStorage.getItem(KEY) === 'js' ? 'js' : 'sahl'; } catch { return 'sahl'; } };
export const setCodeLang = (c: Code) => { try { localStorage.setItem(KEY, c); } catch { /* private mode */ } };
export const langInfo = (c: Code) => CODE_LANGS.find((x) => x.id === c)!;
