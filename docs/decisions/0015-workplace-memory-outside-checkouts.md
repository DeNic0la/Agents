# 0015 Workplace memory lives outside every checkout

- **Status:** accepted, built (2026-12-07)
- **Builds on:** the knowledge-stores concept (indexed private stores, searched on demand)

## Context

The `memory-management` and productivity skills kept the user's workplace facts (people, nicknames, projects, internal terms) in a "working memory" block of `AGENTS.md` or `CLAUDE.md` and a `memory/` folder in the working directory. Run inside a code repository, that put private facts about colleagues into a file the repository may track and every agent loads whole. It also ignored the knowledge-stores model the rest of the preset follows: a small index, records searched by key, a date and source on each.

## Decision

- **The memory home is a folder outside every repository**, named by the map in the machine's own instructions file (`~/.agents/local/AGENTS.md`; never the global file, which is often a link into the preset's checkout); proposed as `~/.agents/local/memory/` when there's none. It holds `INDEX.md` (which store holds what, when to check it, its key) and `memory/` (glossary, people, projects, context).
- **Every write checks its destination first:** `git -C <home> rev-parse --show-toplevel` fails, or names a repository holding only private stores. A checkout's `AGENTS.md`, `CLAUDE.md` or `memory/` never holds workplace facts; found ones are offered for moving.
- **Existing stores come first.** A terms store or profile the user already keeps takes terms and lasting instructions; preferences go through `task-observer` as instructions.
- **Search, don't load.** Decoding greps the glossary for the term and reads the hit; records carry `As of` and `Source`, pass a month test, and never hold secrets, health or customer data, or private life.
- **The productivity folder (`TASKS.md`, the dashboard) is separate,** and never a code repository either. The dashboard picks the memory home on its own and shows `INDEX.md` as the overview.

## Rejected

- **Memory in the project's `AGENTS.md`:** loaded whole into every session and possibly committed.
- **Memory in the agents repo:** this repository is public.
- **A database:** a few Markdown files searched with grep are enough and stay readable.

## Consequences

- An older setup with `AGENTS.md` memory still opens in the dashboard; the skill offers to move it.
- `productivity-start` and `task-management` ask for another folder when the working directory is a code repository; `productivity-update` writes memory only to the memory home.
