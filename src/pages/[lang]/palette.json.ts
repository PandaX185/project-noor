// The list the Ctrl+K palette searches: lessons, glossary terms, Arena problems and main pages.
import { districts, type Lang } from '../../data/curriculum';
import { glossary } from '../../data/glossary';
import { ARENA_CHALLENGES } from '../../data/arena';
import { t, href } from '../../data/ui';
import { levelOf } from '../../data/levels';
import { BOSSES } from '../../data/bosses';
export const getStaticPaths = () => [{ params: { lang: 'en' } }, { params: { lang: 'ar' } }];
export function GET({ params }: { params: { lang: Lang } }) {
  const lang = params.lang, other: Lang = lang === 'en' ? 'ar' : 'en', u = t(lang), l = lang === 'ar' ? 1 : 0;
  const items = [
    ...districts.flatMap((d) => d.lessons.map((x) => ({ k: 'lesson', t: x.title[lang], s: `${d.place[lang]} · ${levelOf(x.slug).name[lang]}`, u: href(`${lang}/${d.id}/${x.slug}/`), w: `${x.title[other]} ${x.slug.replace(/-/g, ' ')}` }))),
    ...Object.entries(glossary).map(([k, v]) => ({ k: 'term', t: k, s: v[lang], u: href(`${lang}/glossary/#${k.replace(/\W+/g, '-').toLowerCase()}`), w: v[other] })),
    ...ARENA_CHALLENGES.map((c) => ({ k: 'arena', t: c.title[l], s: c.description[l], u: href(`${lang}/arena/?exercise=${c.id}`), w: `${c.title[1 - l]} ${c.id.replace(/-/g, ' ')}` })),
    ...BOSSES.map((b) => ({ k: 'page', t: `${u.bossTitle}: ${b.name[l]}`, s: '', u: href(`${lang}/boss/${b.id}/`), w: b.name[1 - l] })),
    ...districts.map((d) => ({ k: 'page', t: d.title[lang], s: d.place[lang], u: href(`${lang}/${d.id}/`), w: d.title[other] })),
    ...([['map', ''], ['index', 'lessons/'], ['paths', 'paths/'], ['arena', 'arena/'], ['language', 'language/'], ['glossary', 'glossary/'], ['search', 'search/'], ['journey', 'journey/']] as const).map(([k, p]) => ({ k: 'page', t: u[k], s: '', u: href(`${lang}/${p}`), w: '' })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'content-type': 'application/json' } });
}
