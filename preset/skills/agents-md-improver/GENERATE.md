---
description: Recipe for the levels of the agents-md-improver skill in this repository.
output: specifics
---

# agents-md-improver (recipe)

Write the levels of the agents-md-improver skill: this repository's instruction layout, real commands and size budget, for the core's audit and revise modes.

## Generate

1. **Inspect the project.**
   - Every agent instruction file: root and nested `AGENTS.md` and `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/instructions/`, local git-ignored files. Which one is canonical, which are aliases (`@AGENTS.md`), and which sections are managed by an installer or generator.
   - The commands an agent needs (build, test, lint, run) and where they're defined (`package.json`, `Makefile`, build files, CI), so the audit can check documented commands against them.
   - The docs that instruction files point to, or should: `docs/`, `CODING_STANDARDS.md`, `.agents/` references and concepts.
   - Any rules the repo already has for instruction files: a line budget, concepts in `.agents/concepts/`, a validation command such as `agents check`.
2. **Project level** (`skills/agents-md-improver.md` in the project store): this repo's actual instruction files and which one is canonical, where each kind of knowledge belongs here, the real commands and paths the audit checks documented commands against, and the repo's size budget and validation command.
3. **Checkout level** (`.agents/levels/skills/agents-md-improver.md`): only what this checkout's role adds, such as local git-ignored instruction files that exist only in this checkout.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
