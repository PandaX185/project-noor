# Contributing to Nour

Thank you for helping. The most useful contributions are mistakes found and sentences improved.

## Quick ways to help

- **Report a problem** with a lesson: open an [issue](https://github.com/PandaX185/project-noor/issues/new/choose) and name the lesson and the language.
- **Improve the wording**, especially the Egyptian Arabic. Small pull requests that fix one lesson are the easiest to review.
- **Suggest what is missing** in a lesson: an example that would have helped you, or a step that was too big.

## What every lesson should be

- **Written for a complete beginner.** Explain a term the first time it appears.
- **Hands-on first.** Each lesson has guided steps the learner does, then the full explanation, a "going deeper" part, a quiz and an exercise with a solution.
- **In both languages, written separately.** The Arabic is everyday Egyptian Arabic, not a word-for-word translation. Technical terms and code stay in English.
- **Plain and honest.** No filler, no hype. If something is simplified, say so.
- **Nour has no gender.** Do not use she/her or he/him for Nour. In Arabic, first-person lines use verbs or neutral wording.
- **Examples use the teaching language, Sahl**, and every code sample must really run.

## Running the project

You need Node 24 or newer.

```sh
npm install
npm run dev        # http://localhost:4321 (search needs a build)
npm run build      # checks content, builds, indexes search, checks links
npm test           # opens every built page in a browser, runs every simulation and solves every guided step
```

The first `npm test` needs a browser: `npx playwright install chromium`. When testing a build locally, set `SITE_BASE` to the path you serve it from, for example `SITE_BASE=/nour npm run build`.

## How the project is organised

| Where | What |
| --- | --- |
| `src/content/lessons/en`, `.../ar` | One `.mdx` file per lesson and language. The two must have the same structure. |
| `src/guides/scenes/<slug>.ts` | The guided steps of a lesson. All text is an `[English, Arabic]` pair. |
| `src/sims/lab/` | Interactive simulations used inside lessons. |
| `src/sims/mini.ts` | The interpreter of the teaching language. |
| `src/data/curriculum.ts` | The list of stories and lessons. |
| `src/data/build.ts` | What a lesson adds to the drawing of its story. |
| `src/data/rules.ts` | The rule book of the teaching language. |
| `src/sims/nour.ts`, `src/data/robot.ts` | Nour's face and moods. |

## Adding a lesson

1. Find its slug in `src/data/curriculum.ts`. All planned lessons are already listed.
2. Write `en/<slug>.mdx` and `ar/<slug>.mdx`. Copy an existing pair for the structure.
3. Write `src/guides/scenes/<slug>.ts`, about six steps.
4. Run `npm run build` and `npm test`. The build fails if a language is missing or the two versions differ in structure, and the tests solve every guided step.

Components in a lesson: `<Sim name caption opts />`, `<Quiz items />`, `<Exercise title>`, `<Note kind="life|trap" title>` and `<Rules of="<slug>" />`. The `mission` at the top of a lesson is what Nour says, so write it in the first person.

## Authoring tools

To write lessons, guided scenes, and Sahl samples using the same spec-based workflow, see [docs/authoring.md](docs/authoring.md) and the scripts in `scripts/authoring/`.

## Pull requests

- Keep them small and about one thing.
- Say which lesson and language you changed, and why.
- Make sure `npm run build` and `npm test` pass.
- Do not add generated files (`dist/`, `.astro/`).

By contributing, you agree that your work is released under the [MIT license](LICENSE).
