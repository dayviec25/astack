# PR title and body

Word rules come from `skills/unslop/SKILL.md` and `skills/technical-writing/SKILL.md`. This file holds the shape.

## Title

Conventional Commits, `type(scope): subject`. Types: `feat`, `fix`, `docs`, `refactor`, `perf`, `chore`. The scope is the changed area, such as `ios`, `android`, `core` or `mock`. Short imperative subject, a real symbol when one carries the change, no trailing period.

## Body

A briefing, not a lab notebook. A reviewer with the diff learns why, what is left out, what could break and how it was proved, in under a minute. The squash commit is the body, so keep it under about 40 lines.

Sections as `##` headings, in this order. Drop one that has nothing to say, except Scope.

- `## Why`. The problem and the approach in one to three sentences.
- `## What changed`. One to three bullets. Name both sides of a rename.
- `## Scope`. What it covers and what it leaves out on purpose.
- `## Tradeoffs`. Only rejected alternatives a reviewer would ask about.
- `## Blast radius`. Who or what it touches and why that is safe: platforms, FFI, schema, mock contract.
- `## Verification`. One row per platform: verdict, the run, the evidence path. A perf change gives one primary number as `before → after` with its unit.

After the sections, attach the screenshots or recordings that prove a claim. Never paste SHAs, lane recitals or file-by-file checklists. Link the run folder for the rest.
