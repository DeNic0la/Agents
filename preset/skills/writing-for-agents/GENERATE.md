---
description: Recipe for the levels of the writing-for-agents skill in this repository.
output: specifics
---

# writing-for-agents (recipe)

Write the levels of the writing-for-agents skill: this repository's own instruction files, skills and pointers, for the core's agent-document writing guidance.

## Generate

1. **Inspect the project.**
   - Every document an agent reads here: `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.agents/` (concepts, references, skills), `.claude/` (skills, agents, commands, rules), and docs those point to.
   - The always-loaded pointers: lines in `AGENTS.md`/`CLAUDE.md` and skill descriptions. Note which are weakly worded, duplicated or stale.
   - The project's shared vocabulary: terms in a glossary, README or domain docs that could serve as leading words.
   - Which concepts the project follows (`.agents/concepts/`).
2. **Project level** (`skills/writing-for-agents.md` in the project store): the agent documents here and the concepts the project follows, the shared vocabulary that can serve as leading words, and, optionally, a short audit of the always-loaded pointers with suggested rewrites. If this repo's agents and LLM calls use prompts, a short `###` section adapting the core's prompt-pattern examples to them.
3. **Checkout level** (`.agents/levels/skills/writing-for-agents.md`): only what this checkout's role adds, such as pointers that exist only in this checkout's local instruction files.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
