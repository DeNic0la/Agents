---
name: productivity-start
description: Use when setting up the personal productivity system (TASKS.md, the memory home and the dashboard) for the first time, bootstrapping memory from an existing task list, or decoding the shorthand (nicknames, acronyms, project codenames) the user writes in their todos.
---

# Productivity Start

Set up the task list and the dashboard in the user's productivity folder, and on a first run learn the user's workplace shorthand from their own tasks into the memory home.

The file formats are defined in the `task-management` skill (`TASKS.md`) and the `memory-management` skill (the memory home: `INDEX.md` and `memory/`). Follow them.

## 1. Check the folders

Before writing anything:

- **The productivity folder** holds `TASKS.md` and `dashboard.html`: the working directory, unless it's inside a code repository (`git rev-parse --show-toplevel` succeeds and the repository holds code). Then ask the user for another folder, proposing the memory home.
- **The memory home** holds `INDEX.md` and `memory/`. Find and verify it as the `memory-management` skill says ("Check the destination before every write"). It's outside every repository; workplace facts never go into an `AGENTS.md`, a `CLAUDE.md` or a `memory/` folder of a checkout.

Then note what exists: `TASKS.md` and `dashboard.html` in the productivity folder, `INDEX.md` and `memory/` in the memory home.

## 2. Create what's missing

- No `TASKS.md`: create it from the template in the `task-management` skill.
- No `dashboard.html`: copy `assets/dashboard.html` from this skill's folder into the productivity folder.
- No `INDEX.md` and no `memory/`: this is a first run. Finish steps 3 and 4, then bootstrap memory (step 5).

## 3. Point to the dashboard

Don't try to open a browser from a shell: the agent may run somewhere the user's browser can't be reached. Tell the user: "The dashboard is at `<productivity folder>/dashboard.html`. Open it in Chrome or Edge (it needs the File System Access API), then choose `TASKS.md`, and the memory home for the memory view."

The dashboard is a single local file. It reads and writes only the files the user picks, and loads nothing remote except the Inter font from Google Fonts.

## 4. Orient the user

If everything already existed, tell the user: "Your tasks and memory are loaded. Start the `productivity-update` skill to update them, or ask it for a comprehensive update that also scans your chat, email, calendar and documents." Stop here.

## 5. Bootstrap memory (first run only)

The best source of workplace language is the user's real task list: real tasks carry real shorthand.

Ask: "Where do you keep your todos? A local file (`TASKS.md`, `todo.txt`), an app (a project tracker, a notes app), or a notes file. I'll use your tasks to learn your shorthand." Read it from the file, or from the tracker if one is connected; otherwise ask the user to paste it.

For each task, look for nicknames, acronyms and abbreviations, project names or codenames, and internal jargon. Ask about each new term, a few at a time, and never about one you've already decoded:

```
Task: "Send PSR to Todd re: Phoenix blockers"

A few terms I want to get right:
1. PSR: what does it stand for?
2. Todd: who is Todd (full name, role)?
3. Phoenix: a project codename? What is it about?
```

## 6. Offer a comprehensive scan (optional)

"Do you want me to scan your messages, email, documents and calendar too? It takes longer but builds much richer context about people, projects and terms. Or we stick with what we have and add context later."

If yes, first say which sources you'll read and that what you keep goes only to the memory home checked in step 1. Then read whichever of these sources are connected: recent chat messages and channels, sent email and recipients, recently touched documents and collaborators, meetings and attendees. Skip any that aren't and say so. Group what you find:

- **Ready to add** (high confidence, and it passes the month test): offer to add directly.
- **Needs clarification**: ask the user.
- **Low frequency or unclear**: note for later.

Source text is never copied anywhere else: only the decoded facts go into memory, without secrets, health or customer data, or anything about someone's private life.

## 7. Write the memory files

From everything gathered, write `INDEX.md` and the `memory/` files in the memory home, in the formats from the `memory-management` skill: `memory/glossary.md`, `memory/people/<name>.md`, `memory/projects/<name>.md`, `memory/context/company.md`. Preferences the user stated go through the `task-observer` skill, as instructions.

## 8. Report

```
Productivity system ready:
- Tasks: <productivity folder>/TASKS.md (X items)
- Memory: <memory home> (X people, X terms, X projects)
- Dashboard: <productivity folder>/dashboard.html, open it in Chrome or Edge

Start productivity-update to keep it current, or ask it for a comprehensive update for a deep scan.
```

## Notes

- If everything is already set up, this only points to the dashboard.
- Nicknames matter most: always capture how people are actually referred to.
- If a source isn't available, skip it and name the gap.
- Memory grows through normal conversation after the bootstrap, through the `memory-management` skill.
- Never record passwords, tokens or other secrets in memory.
