---
name: memory-management
description: Use when the user's request contains workplace shorthand to decode (nicknames, acronyms, project codenames, internal terms), when they say "remember this", "X means Y" or ask "who is X" / "what does X mean", or when people, projects or terms need adding, updating or dropping. Keeps them in private stores outside every repository, searched on demand.
---

# Memory Management

Memory lets the agent understand the user's workplace language the way a colleague would:

```
User: "ask todd to do the PSR for oracle"
  → "Ask Todd Martinez (Finance lead) to prepare the Pipeline Status Report
     for the Oracle Systems deal ($2.3M, closing Q2)"
```

Without memory, that request is meaningless. This skill is about the user's workplace (people, projects, internal terms) and follows the knowledge-stores concept (`~/.agents/concepts/knowledge-stores/CONCEPT.md`): workplace facts live in private stores outside every repository, and are searched, never loaded whole. A codebase's domain language goes in `GLOSSARY.md` through the `domain-modeling` skill; a working preference goes through the `task-observer` skill.

## The memory home

A folder outside every repository, named by the map: a line in the machine's own instructions file, `~/.agents/local/AGENTS.md`, which the global `AGENTS.md` imports. The global file is often a link into the preset's checkout, so the map never goes there:

```
<memory home>/
  INDEX.md          ← the store index: each store, what it holds, when to check it, its key
  memory/
    glossary.md     ← terms, acronyms, nicknames, codenames: one line each
    people/         ← one record per person
    projects/       ← one record per project
    context/        ← company, teams, tools, processes
```

When the user already keeps a profile, a terms store or other stores (the knowledge-stores concept), use those first: a term goes to the terms store through its script, a lasting instruction about how to work with someone to the profile. Only what has no home there goes here.

The file formats, with examples: [references/formats.md](references/formats.md). Read it before creating or restructuring any memory file.

## Check the destination before every write

1. **Find the memory home** from the map. If the map names none, ask the user once where it should live, proposing `~/.agents/local/memory/`, and wait for the answer.
2. **Verify it's outside every code repository,** before anything is written: `git -C <folder> rev-parse --show-toplevel` fails, or prints a repository that holds only the user's private stores, for the memory home (or its nearest existing parent) and, when you add the map line, for `~/.agents/local/`. Resolve links first (`realpath`). The current project, and any repository the session works in, never qualify. Only then create a new home with `INDEX.md` and add its one map line to `~/.agents/local/AGENTS.md`.
3. **Write facts only there.** A checkout's `AGENTS.md`, `CLAUDE.md` or a `memory/` folder inside a checkout never holds workplace facts. If you find some there, tell the user and offer to move them to the memory home.

## Decode before acting

Always decode shorthand before acting on a request:

1. **The glossary:** read `INDEX.md`, then search the glossary (or the terms store) for the term: `grep -n -i "<term>" <memory home>/memory/glossary.md`. Read only the hit.
2. **People, projects, context:** search their folder when execution needs detail (drafting an email to Todd: the glossary says who he is; his record says he prefers chat and is direct).
3. **Ask:** "What does X mean? I'll remember it."

A record is a hint with a date, not the truth: current evidence (the ticket, the system, the user) wins. Fix a record that's contradicted.

## Add to memory

When the user says "remember this" or "X means Y", or confirms what a term means:

- **Month test first:** keep a fact only if it will still change what an agent does in a month. Absences, one-off meeting times, moods and soon-outdated statuses go nowhere.
- **Terms** (acronyms, shorthand): one line in `memory/glossary.md`, or the terms store.
- **People:** create or update `memory/people/<name>.md`, and add their name and nicknames to the glossary. Always capture how people are actually referred to.
- **Projects:** create or update `memory/projects/<name>.md`, and add the name and codenames ("Phoenix", "the migration") to the glossary.
- **Preferences:** they're instructions, not facts: use the `task-observer` skill.

One record per key: search first, update it in place and change its `As of` line. Never store passwords, tokens or other secrets, health or customer data, or anything about someone's private life.

## Recall

For "who is X" or "what does X mean": search the glossary, then the folder the index names. If it's not there: "I don't know what X means yet. Can you tell me?"

## What goes where

| Type | Where |
|---|---|
| Person | glossary line + `people/<name>.md` |
| Acronym or term | glossary line, or the terms store |
| Project | glossary line + `projects/<name>.md` |
| Nickname | glossary line, and the person's record |
| Company context | `context/company.md` |
| Preferences | instructions, through `task-observer` |
| Stale or historical | dropped once it fails the month test |

## Conventions

- Tables for lookups, one line per glossary entry, so a search hit stands alone.
- Filenames lowercase with hyphens: `todd-martinez.md`, `project-phoenix.md`.
- To bootstrap memory from the user's task list and connected sources, the user starts the `productivity-start` skill; to refresh it, the `productivity-update` skill.
