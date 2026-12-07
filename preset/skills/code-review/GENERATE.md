---
description: Recipe for the levels of the code-review skill in this repository.
output: specifics
---

# code-review (recipe)

Write the levels of the code-review skill: this repository's commands, standards, spec locations and risk areas, for the core's pinned, per-axis review.

## Generate

1. **Inspect the project.**
   - The real check commands: build, lint, type check, tests (package scripts, `Makefile`, CI config). Note which are slow and which CI runs.
   - Where standards live: `AGENTS.md`, `CONTRIBUTING.md`, coding-standards files, `.agents/definition-of-done.md`, `.agents/testing-patterns.md`, linter configs (what the linters already enforce is out of scope for the review).
   - Where specs live: the issue tracker (`.agents/issue-tracker.md`), `docs/`, `specs/`, `.specs/tasks/`; and how commits reference issues.
   - The domain glossary and ADRs.
   - Risk areas worth a closer look on every review: money, auth and permissions, migrations, public APIs, hot paths, code with a bug history (`git log` on fix commits).
   - The default branch name.
2. **Project level** (`skills/code-review.md` in the project store): the check commands (slow ones marked), the standards files and spec locations, the default branch, and a `###` section per review axis (`SP`, `CO`, `SE`, `PE`, `ST`) that has this repository's risk areas or documented rules. The axis codes, severities and verdict line stay the core's: other skills parse them.
3. **Checkout level** (`.agents/levels/skills/code-review.md`): only what this checkout's role adds, such as the base branch an integration checkout reviews against.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
