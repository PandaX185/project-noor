// Lesson levels. Not "easy, medium, hard": five steps of a climb, in both languages.
// A lesson's level comes from where it sits in its story: each story has a range of levels it moves through.
import { districts, type Text } from './curriculum';

export interface Level { n: 0 | 1 | 2 | 3 | 4; id: string; name: Text; line: Text; icon: string }
export const LEVELS: Level[] = [
  { n: 0, id: 'spark', name: { en: 'Spark', ar: 'شرارة' }, line: { en: 'First steps. No experience needed.', ar: 'أول خطوة. من غير أي خبرة.' }, icon: '<path d="M11 2 4 11h5l-1 7 7-9h-5z"/>' },
  { n: 1, id: 'gear', name: { en: 'Gear', ar: 'ترس' }, line: { en: 'The basics start to click together.', ar: 'الأساسيات بتبدأ تتركّب على بعض.' }, icon: '<circle cx="10" cy="10" r="3"/><path d="M10 2v3M10 15v3M2 10h3M15 10h3M4.3 4.3l2.1 2.1M13.6 13.6l2.1 2.1M4.3 15.7l2.1-2.1M13.6 6.4l2.1-2.1"/>' },
  { n: 2, id: 'engine', name: { en: 'Engine', ar: 'موتور' }, line: { en: 'Real depth. You build with it now.', ar: 'عمق حقيقي. دلوقتي بتبني بيها.' }, icon: '<path d="M3 7h3l1-2h5l1 2h4v7H3z"/><path d="M7 14v2M13 14v2"/>' },
  { n: 3, id: 'orbit', name: { en: 'Orbit', ar: 'مدار' }, line: { en: 'Many ideas circling together.', ar: 'أفكار كتير بتلف مع بعض.' }, icon: '<ellipse cx="10" cy="10" rx="8" ry="3.5" transform="rotate(-25 10 10)"/><circle cx="10" cy="10" r="2" fill="currentColor"/>' },
  { n: 4, id: 'summit', name: { en: 'Summit', ar: 'قمة' }, line: { en: 'The sharp end of the course.', ar: 'أحدّ حتة في الكورس.' }, icon: '<path d="M2 16 8 5l3 5 2-3 5 9z"/><path d="M8 5v0"/>' },
];
/** First and last level a story moves through. */
const RANGE: Record<string, [number, number]> = {
  machine: [0, 2], programming: [0, 3], math: [1, 3], dsa: [1, 4], os: [2, 4], databases: [2, 4], networking: [2, 4], tools: [0, 2],
};
const table: Record<string, Level> = {};
for (const d of districts) {
  const [lo, hi] = RANGE[d.id] ?? [1, 3];
  d.lessons.forEach((l, i) => { table[l.slug] = LEVELS[Math.round(lo + ((hi - lo) * i) / Math.max(1, d.lessons.length - 1))]; });
}
export const levelOf = (slug: string): Level => table[slug] ?? LEVELS[1];
