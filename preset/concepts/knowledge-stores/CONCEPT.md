---
name: knowledge-stores
description: How agents keep facts about the user's work (tickets, decisions, hosts, procedures) that are needed only in some tasks - indexed stores that are searched, never loaded, with a write gate that keeps one-off facts out. Use when designing, reading from or writing to a personal profile, memory folder or knowledge base for agents.
---

# Knowledge stores

Agents need two kinds of material about the user's work. **Instructions** change how they act in many tasks (style, rules, how someone works); the progressive-disclosure concept governs those. **Facts** are only looked up in some tasks: a ticket's story, a decision and its reason, a host or stage, a procedure that worked. Facts grow without bound, so they live in stores that are searched, never loaded.

## Three levels

| Level | Loaded | Holds | Size |
|---|---|---|---|
| Map | always (global `AGENTS.md`) | a short summary and one line per file or store saying when to open it | as small as possible |
| Profile files | read whole when a task needs them | instructions: who, how, style, rules | a fixed limit per file |
| Stores | searched only; the hit is read, never the file | facts, one record per key | no file limit; a limit per record |

A store index (`INDEX.md` next to the stores) lists each store: what it holds, the moment to check it, and its key. The map points to the index, not to each store.

## Reading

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
