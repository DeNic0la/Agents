---
description: Recipe for the levels of the retro skill in this repository.
output: specifics
---

# retro (recipe)

Write the levels of the retro skill: this repository's steering files, checks, review setup and session log locations, for the core's session retrospective.

## Generate

1. **Inspect the project.**
   - The steering files: `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.agents/` (concepts, references, skills), and their size.
   - The guardrails: lint, typecheck and test commands, pre-commit hooks, CI jobs, and which of them actually run.
   - How review works here: a reviewer agent, a coding-standards file, PR review rules.
   - Which agent tools this repo is used with, so the level names the right `--host` for `scripts/session-evidence.mjs`, and where their transcripts are kept on this machine.
   - Custom tooling (CLIs, MCP servers) agents use here and any known token-heavy calls.
2. **Project level** (`skills/retro.md` in the project store): the steering files and their size, this repo's guardrails (so the automated-checks category names them, and mechanical violations get a check in this repo's linter, hook or CI), the review setup, the hosts this repo uses with the transcript locations (for `references/session-sources.md`), the custom tooling and known token-heavy calls, and which file in this repo each kind of improvement belongs in.
3. **Checkout level** (`.agents/levels/skills/retro.md`): only what this checkout's role adds, such as where this checkout's machine keeps its session transcripts.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
