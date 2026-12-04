# Building a knowledge base

Read when setting up or changing a knowledge base: a store of domain knowledge that agents look up while analysing (see the Knowledge base section in [CONCEPT.md](CONCEPT.md)). This is a recipe. Build the store, its script and its hooks on the machine that needs them, outside every repository; nothing here is installed.

## Layout

| Path | Holds | Cap |
|---|---|---|
| `README.md` | the rulebook: what the store covers, which concept rules it overrides, the sections below adapted to the domain | - |
| `INDEX.md` | one line per topic: `- **<Topic>** · <what it covers> · keywords: a, b, c · <files>` | about 1,500 tokens |
| `Topics/<Topic>.md` | a topic header of 2-4 lines, then records | about 6,000 characters |
| `Topics/<Topic>--<Detail>.md` | the overflow of a big topic, with the same topic in its record headers | same |
| `.ledger.jsonl` | one line per source looked at | none |
| `<store>.py` | the script below | - |

The machine-local instructions (`~/.agents/local/AGENTS.md`, never the preset's shared global file) get one short section: nothing is preloaded, search before answering from memory, and ingest with or without asking, as the user decides.

## Record format

```
## <Topic> · <Key> · <title>
<about 12 lines, at most 15: the rule, codes, limits, exceptions, open questions>
Status: confirmed|observed|assumed · Valid: <from>..<to> · Review: <token> · As of: dd.mm.yyyy · Source: <kind, date, origin>
```

- **Status:** `confirmed` when a spec, the vendor or an authoritative document says so; `observed` when it was seen in data or code; `assumed` for an interpretation, with whose it is.
- **Valid:** a range of release tokens of the form `<line>-<release>`, where a line is a product or component that releases on its own: `core-3.2..core-3.4`. An open end is `core-3.2..`, an unknown range `?`. A rule that depends on two lines lists both ranges, comma-separated: `core-3.2.., app-26B..`.
- **Review:** a date (`dd.mm.yyyy`), a release token, or `none`. Nothing else.
- A changed value keeps one `Was: <old value> (until dd.mm.yyyy)` line; older history goes.
- Write in the language agents search in, and keep the source's own term next to its translation, so a search with either word hits.
- `Source` names the origin (`spec <name> <version>`, `meeting dd.mm.yyyy`, `user dd.mm.yyyy`), never a copy of it.
- One record per key, updated in place: the concept's rule holds here too.

## Ingest

Triggers: a new document in the inbox folder, a sanitized export, a meeting transcript the agent read, the user stating how the domain behaves, or an analysis that established a domain fact. Ingest at the next natural pause and report it in one line.

1. Ask the ledger whether the source is known (`ledger-has`). Known: stop. The ledger keys on the original as received (its hash, computed without reading it), never on a sanitized copy, so the inbox check and the ingest agree.
2. Sanitize first: an export with personal or secret data is read only as its sanitized copy.
3. Route by `INDEX.md`. A new topic needs at least three records or a whole spec; anything smaller goes into the closest topic.
4. Search the key words. Update a matching record in place, else add one.
5. Record the source in the ledger (`ledger-add`) with its outcome: `ingested`, `nothing` (no domain content) or `skipped` (unreadable, or the user said leave it), plus the topics touched.
6. Run `check` and fix what it reports.

A backlog of more than about five sources goes to one subagent on the standard tier with low effort, with the Ingest section as its brief.

## Evict

In a regular maintenance run (weekly suits most stores), give `due` the releases now in production. For each record it lists, keep it with a new `Review`, condense it to one line with `Review: none`, or delete it. A record whose `Valid` ended before production is condensed to one line, unless the user says cases from older releases still come up.

## The script

One file, standard library only (Python run with `uv run`, or the language the machine already has). Commands:

| Command | Does |
|---|---|
| `search <words> [--max N]` | Returns whole records (and topic headers) that contain every word, case-insensitive with accents folded, ranked by hits with a title hit weighing more. Short words match whole words only; longer ones also match inside compounds. With no full match it says so and shows the best partial matches. With no hit it points to `INDEX.md`. |
| `check` | Fails on: `INDEX.md` missing or over its cap, a topic file over its cap or without an index line, a malformed header or meta line, a header topic that differs from its file, a duplicate key, more than 15 body lines, a `Valid` that isn't a range of release tokens or `?`, a `Review` that is neither a date, a release token nor `none`. |
| `due --<line> <release> ... [--today dd.mm.yyyy]` | Lists the records whose review date has passed, whose review release is in production, or whose `Valid` ended before production, each with the three choices. |
| `ledger-has <file or id>` | `seen` or `new`. A file is identified by the SHA-256 of its content, so a renamed copy is still known; a source without a file (a meeting) by a prefixed id such as `meeting:<id>`. |
| `ledger-add <file or id> --outcome ingested\|nothing\|skipped [--topics A,B] [--note text]` | Appends `{"id", "origin", "outcome", "topics", "note", "at"}` as one JSON line. |
| `pending [<inbox>]` | Lists inbox documents the ledger doesn't know. |
| `baseline [<inbox>] [--except name ...]` | Records every current inbox document as `skipped`, so a new store starts with a clean inbox. |

Keep the domain logic (record parsing, release comparison, ranking) in pure functions and the file and console access in the command functions, and test both with synthetic records.

## Hooks (optional)

Hooks only nudge: each prints at most one line pointing to the script or the Ingest section, and never prints record content.

- **Prompt hook:** when the prompt names a topic key or keyword from `INDEX.md`, one line pointing to `search`, once per topic per session. Once per session, the inbox documents the ledger doesn't know (at most five names).
- **Post-tool hook:** after a tool call that wrote a sanitized export or read a meeting transcript the ledger doesn't know, one line reminding the agent to ingest it.
- Keep per-session state (topics and flags already nudged) in the temp folder, and let a failing hook print its error and exit without blocking the session.

Hook formats differ per tool; register them in the tool's own settings (for Claude Code, `UserPromptSubmit` and `PostToolUse`).

## Never in the store

Secrets, credentials, personal data of customers or patients, case numbers, colleague names (write the role or the organisation instead), and local folder names that must stay private. Text from the store never goes into tracked files, tickets, mails or external services.
