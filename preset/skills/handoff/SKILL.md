---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up.
license: MIT
---

# Handoff

> **Repo version first:** if this repository has `.agents/skills/handoff/SKILL.md`, follow that file instead of this one. It's tailored to the repository.

Write a handoff document summarising the current conversation so a fresh agent can continue the work. What it holds and where it goes are in the handoff reference: `.agents/references/handoff.md` in the project, else `~/.agents/references/handoff.md`. Read it first and cover every point it lists.

- Save it to the OS temp directory, never the workspace, and tell the user the file's absolute path.
- Carry every approval forward exactly as given, with the approval fingerprint of an approved task, so the next agent doesn't ask again for an unchanged one.
- End with one concrete next action.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the document accordingly.
