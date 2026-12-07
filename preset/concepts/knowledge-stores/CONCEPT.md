---
name: knowledge-stores
description: How agents keep facts about the user's work (tickets, decisions, hosts, procedures), the domain knowledge they look up while analysing (business rules, specs, vendor behaviour per release) and the workplace jargon they must understand (abbreviations, codes, system names) - indexed stores that are searched, never loaded whole, with a write gate that keeps one-off facts out. Use when designing, reading from or writing to a personal profile, memory folder, knowledge base or terms store for agents.
---

# Knowledge stores

Agents need two kinds of material about the user's work. **Instructions** change how they act in many tasks (style, rules, how someone works); the progressive-disclosure concept governs those. **Facts** are only looked up in some tasks: a ticket's story, a decision and its reason, a host or stage, a procedure that worked. Facts grow without bound, so they live in stores that are searched, never loaded whole.

## Levels

| Level | Loaded | Holds | Size |
|---|---|---|---|
| Map | always (global `AGENTS.md`) | a short summary and one line per file or store saying when to open it | as small as possible |
| Profile files | read whole when a task needs them | instructions: who, how, style, rules | a fixed limit per file |
| Stores | searched only; the hit is read, never the file | facts, one record per key | no file limit; a limit per record |
| Knowledge base | searched only, by a script that returns whole records | domain knowledge: rules, specs, vendor behaviour, each valid for a release range | no file limit; longer records |
| Terms store | one line per term the user's message names, injected by a prompt hook; else looked up by a script | jargon: what an abbreviation, code, ticket prefix or system name means | no file limit; one line per term |

A store index (`INDEX.md` next to the stores) lists each store: what it holds, the moment to check it, and its key. The map points to the index, not to each store.

## Knowledge base

Domain knowledge differs from facts about the user's work: a rule with its code lists and limits loses its meaning in five lines, and it stays true until a release or a date changes it, however long that takes. A knowledge base is a store with its own rulebook (a `README.md` next to it) that overrides three rules of this concept, and says so:

- **Records** run to about 12 lines and end with `Status` (confirmed, observed or assumed), `Valid` (a release range), `Review` (a date, a release, or `none`) and `Source`.
- **Eviction** follows `Review`, not the month test. A record comes due when its review date passes or its release reaches production, and is then kept with a new `Review`, condensed to one line, or deleted. The month test still gates what enters it: one-off facts are written nowhere.
- **Reading** goes through a search command that returns whole records ranked by hits, instead of a grep.

It adds a **source ledger**: every document or meeting looked at is recorded, by content hash or by an id where there is no file, with its outcome (`ingested`, `nothing`, `skipped`), so no source is ingested twice. Its hooks may nudge an agent to search or ingest; they never inject the knowledge itself, since a record is too long to pay for on every prompt.

Build one only when domain knowledge keeps being re-derived; until then, stores are enough. To build it, read [knowledge-base.md](knowledge-base.md): layout, record format, ingest, eviction, and the recipe for its script and hooks.

## Terms store

Jargon is what an abbreviation, a code, a ticket prefix or a system name means at the user's workplace. A model can't guess it, and a wrong guess derails a whole task, so a terms store holds one line per term. It differs from a project's `GLOSSARY.md`, which holds one codebase's domain language inside its repository (see the domain-driven-design concept): a terms store holds the user's jargon across all projects, outside every repository. How a domain thing behaves belongs in the knowledge base.

- **Records:** a term key, a category, a one-line definition (at most 200 characters), a status, a source, and aliases that find the term in text.
- **Status:** `confirmed`, or `inferred` when the meaning was derived from context, shown with a trailing `(?)`. Store an inferred meaning rather than leave the term out, and confirm it while working: drop the `(?)` once the user confirms it, an authoritative text defines it, or three independent sources use it consistently with none contradicting it, and name that source. A contradicting source corrects the definition and marks it inferred; tell the user.
- **Injection:** a prompt hook gives the definitions of the terms the user's message names: one line per term, each term once per session, about eight lines per prompt at most, and everyday-word aliases never. A line is cheap enough that injecting it beats a lookup the agent might skip.
- **Lookup trigger:** jargon the hook didn't give (in a file, a ticket, a log) is looked up with the script before asking the user or guessing. Current evidence beats a definition, as it beats a record.
- **Writing** goes through a script that validates every change, backs the store up first, and refuses to replace a confirmed definition with an inferred one without an explicit flag. The month test still gates what enters.

Build one when the same jargon keeps being asked about or guessed. To build or change one, read [terms-store.md](terms-store.md): layout, matching, the script, filling it and the hook.

## Reading

The rules in Reading and Writing are for stores. A knowledge base keeps them except where its rulebook overrides them (see above); a terms store follows its own section instead.

- **Lookup trigger:** before you ask the user, answer from memory, or redo an analysis about something a store holds, read the index and grep the matching store for the key (`grep -n -i -A6 "<key>" <store>`). Read only the hit.
- A store record is a hint with a date, not the truth: current evidence (the ticket, the system, the user) wins. Note a contradiction and fix the record.

## Writing

- **Month test:** keep a fact only if it will still change what an agent does in a month. If not, write it nowhere: absences, out-of-office notes, holidays and their reasons, someone's availability on a day, one-off meeting times, moods, a status that will be outdated within days.
- A fact that passes goes to the first place that fits: a profile file when it changes how agents act or write in many tasks, else a store record. A lasting pattern ("works Mon-Thu") is an instruction; a single occurrence is not.
- **Record format:** `## KEY · title`, then at most 5 lines, the last one `As of: dd.mm.yyyy · Source: <where it came from>`. The key is what agents grep for: an ID, a system name, or the topic's main words. Write the record so the hit stands alone.
- One record per key: grep first, update it in place and change `As of`; never append a second record for the same key. Drop a record once it fails the month test.
- Profile files name the key instead of retelling the fact ("ABC-123, see Tickets").
- A new store needs a real need (at least three records waiting) and an index line. Start with few stores; split one only when greps return too much noise.

## Privacy

Stores follow the same rules as the profile: no secrets, credentials, personal health or customer data, and no private life. They stay outside repositories, and their text is never copied into tracked files, tickets, mails or external services.
