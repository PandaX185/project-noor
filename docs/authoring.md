# Authoring Tools

The scripts in `scripts/authoring/` help you write and verify lessons, guided scenes, and Sahl code samples without duplicating shared structure between English and Arabic.

## 1. Generating lessons from a spec (`mk.py`, `mkdb.py`)

`mk.py` compiles a single spec file into both `src/content/lessons/en/<slug>.mdx` and `src/content/lessons/ar/<slug>.mdx`, sharing code blocks, quiz answers, links, and component structure.

```sh
python3 scripts/authoring/mk.py path/to/spec.txt
```

If a lesson spec uses the `{{DB}}` placeholder for SQL/database sample data, use `mkdb.py` instead, which expands `{{DB}}` and invokes `mk.py`:

```sh
python3 scripts/authoring/mkdb.py path/to/spec.txt
```

### Spec file format

Each lesson starts with `#slug <slug> | <needs> | <minutes>`, followed by `#refs`, `#code <id>`, `#en`, and `#ar` sections:

- `#refs`: one reference per line as `Title | URL | EN note | AR note`.
- `#code <id>`: Sahl code blocks referenced by `@c <id>` or `@run <id1>,<id2> | <name1>;<name2> | <caption>`.
- `#en` / `#ar`: frontmatter (`summary:`, `mission:`, `takeaways` list) separated from the body by `---`.
- Body directives:
  - `@c <id>` — fenced `text` code block
  - `@run <ids> | <names> | <caption> [| heap]` — `<Sim name="code" ... />`
  - `@sim <name> | <json_opts> | <caption>` — `<Sim name="..." ... />`
  - `@trap <title>` / `@life <title>` ... `@end` — `<Note kind="trap|life">`
  - `@ex <title>` ... `@sol` ... `@end` — `<Exercise>` with `<Fragment slot="solution">`
  - `? <question> | <opt1> | *<correct_opt> | <opt3> | <why>` — `<Quiz>` item

## 2. Generating guided scenes (`scn.py`)

`scn.py` compiles a guided-scene spec file (`.scn`) alongside its lesson spec file into `src/guides/scenes/<slug>.ts`:

```sh
python3 scripts/authoring/scn.py path/to/spec.txt path/to/scenes.scn
```

Each scene block in `.scn` is separated by `=` lines and uses `English ~ Arabic` pairs for `h`, `p`, `do`, `hint`, `more`, and one stage (`predict`, `order`, `trace`, `fill`, or `bug`). `trace` stages can reference `@<id>` from the lesson spec's `#code <id>` blocks.

## 3. Checking Sahl code samples

Because `src/sims/mini.ts` uses TypeScript parameter properties, bundle the TypeScript checkers with `rolldown` before running them with `node`.

- **Check `#code` blocks in a spec file:**
  ```sh
  ./scripts/authoring/chk.sh path/to/spec.txt
  ```
- **Check all guided-scene stages (`fill`, `bug`, `trace`, `guess`, `lines`) and line widths (<= 44 chars):**
  ```sh
  npx rolldown scripts/authoring/fill.ts --file /tmp/fill.out.mjs --platform node >/dev/null && node /tmp/fill.out.mjs
  ```
- **Check all exercise `<Fragment slot="solution">` Sahl blocks in `src/content/lessons/en/`:**
  ```sh
  npx rolldown scripts/authoring/sol.ts --file /tmp/sol.out.mjs --platform node >/dev/null && node /tmp/sol.out.mjs
  ```
