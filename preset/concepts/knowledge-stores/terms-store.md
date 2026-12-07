# Building a terms store

Read when setting up or changing a terms store: the jargon store whose definitions a prompt hook injects (see the Terms store section in [CONCEPT.md](CONCEPT.md)). This is a recipe. Build the store, its script and its hook on the machine that needs them, outside every repository; nothing here is installed.

## Layout

One SQLite file next to the user's profile:

| Table | Holds |
|---|---|
| `terms` | `id`, `term` (the display key, unique), `category`, `definition`, `status` (`confirmed` or `inferred`), `source`, `as_of` |
| `aliases` | `term_id`, `alias`, `kind` (`word` or `regex`), `case_sensitive`, `ambiguous`; deleting a term deletes its aliases |
| `terms_fts` | an FTS5 index over term, aliases and definition, rebuilt after every write, for `search` |

A database keeps the store one file without a size cap, and lets the script check the whole store after every change. Categories are a short fixed list (systems, environments, tickets, organisation, codes, ...); a new one needs an explicit flag, so near-duplicates don't creep in. Backups go to a folder outside the profile, the last 30 kept.

The machine-local instructions (`~/.agents/local/AGENTS.md`, never the preset's shared global file) get one line: look unknown jargon up with the script before asking the user or guessing. A local skill carries the commands and the change format.

## Aliases and matching

The hook and `scan` find terms through their aliases, never through definitions.

- A term key gives its aliases: `A / B` and `A, B` give one alias per variant; a placeholder key such as `ABC-<n>` becomes a regex for ticket keys like `ABC-123`, and `YYYY` matches a year.
- Word aliases match whole words and phrases of up to four words. A hyphen compound (`ABC-Server`) and a trailing `s` (`RfCs`) match too.
- All-caps and digit-bearing aliases match only in exact case, so an acronym that is also a lower-case word doesn't fire on prose. Other aliases ignore case.
- An everyday word in the user's languages may be an alias only in exact case or marked `ambiguous`. An ambiguous alias is never injected or scanned by default; `lookup` still finds it.
- An alias belongs to one term. A synonym of an existing term becomes its alias, never a second term.
- A regex alias must compile and must not match empty text.

## Records

- One English line per definition, at most 200 characters, for an agent that has never heard the word: what it is and where it belongs. Keep the user's own word next to a translation, so a search with either hits.
- The status comes from the definition on write: a trailing `(?)` sets `inferred` and is stripped; the hook and `lookup` print it back.
- `source` names where the meaning came from (`user dd.mm.yyyy`, `ticket export`, `3 meeting transcripts`); after a confirmation, `confirmed: <kind of source>, dd.mm.yyyy`.

## The script

The pure logic (alias derivation, matching, validation) in a module of its own, the commands in another; standard library only (Python run with `uv run`, or the language the machine already has).

| Command | Does |
|---|---|
| `lookup <term> ...` | Exact term or alias, several per call. A compound returns the registered terms inside it; no hit shows the nearest terms. |
| `search <words>` | Full-text search over term, aliases and definition. |
| `scan <file or text> [--all]` | Every registered term in a text, in one call; `--all` includes ambiguous aliases. |
| `hook` | Reads the prompt hook's JSON on stdin and prints the hook output (see Hook). |
| `apply <changes.json> [--dry-run]` | Applies a changes file (see Changes). |
| `delete <term>` | Removes a term and its aliases, with the same backup and check as `apply`. |
| `check` | Fails on: an empty or over-long definition, an unknown status, a term without an alias, an alias that belongs to two terms, an everyday-word alias that is neither exact-case nor ambiguous, a one-character alias, a regex that doesn't compile or matches empty text. |
| `export --md --out <file>` | A readable copy for a review, kept out of the profile so a stale copy isn't grepped. |

Make the store path and the backup folder overridable by environment variables, so a test or a trial runs on a copy, and test the logic and the commands with synthetic terms.

## Changes

Agents change the store only through `apply` (and `delete`, its shortcut for one removal), from a JSON list of changes written to a scratch file.

- Fields: `term` (required: the term key; for an existing term, exactly as `lookup` prints it), `category` (required for a new term), `definition`, `aliases` (replaces all aliases, so list the ones to keep), `source`, `delete`, `new_category`, `downgrade`. An unknown field or a wrong type is refused, never guessed.
- `apply` runs all changes in one transaction, then `check` over the whole store; on any break it refuses and changes nothing. A real write backs the store up first; `--dry-run` prints the same log and writes nothing.
- The log shows per term: new or changed, the old definition, a status change, the final aliases, and the aliases no longer matched after `aliases` replaced them. Read it before the real run.
- `apply` refuses to replace a confirmed definition with an inferred one unless the change sets `downgrade`, which only a contradicting source justifies. Without this guard, an agent that re-derives a term it didn't look up first erases a confirmed meaning.

## Filling it

- **While working:** a term the context explains is added as inferred at the next natural pause; a term the user explains is added as confirmed.
- **From material:** when documents, exports or the user's other stores pile up, find the gaps by script, not by reading. Extract abbreviation-like tokens (capitals and digits, ticket-key shapes), drop the ones the store already matches and a stop list of generic technical words, and keep a few context lines per remaining token. One subagent on the standard tier drafts the definitions from those lines into a changes file: confirmed where a line spells the meaning out, inferred otherwise, plus an "unclear" list of tokens the lines don't explain. The main agent runs the dry run, reads the log and applies.
- Well-known public terms (international standards, common IT words) stay out unless the user's work gives them a local meaning.

## Hook

A prompt hook (for example Claude Code's `UserPromptSubmit`) runs `hook` and adds its output as context:

- One line per matched term, `term: definition`, with `(?)` for inferred ones, under a header saying what the lines are and that `(?)` means unconfirmed; about eight lines per prompt at most.
- Each term once per session: keep the injected term ids per session in the temp folder, drop files older than a few days, and clear the session's file after a compaction, since the summary no longer holds the lines.
- Only the user's own words: skip prompts that carry subagent results or tool notifications.
- A failure prints nothing and never blocks the prompt.

## Never in the store

Secrets, credentials, personal data of customers or patients, and colleague names (write the role or the team instead). The concept's Privacy rules hold: the store stays outside repositories, and its text is never copied into tracked files, tickets, mails or external services.
