---
description: Recipe for the levels of the improve-codebase-architecture skill in this repository.
output: specifics
---

# improve-codebase-architecture (recipe)

Write the levels of the improve-codebase-architecture skill: this repository's structure, hot spots, domain language, recorded decisions and test commands, for the core's architecture review.

## Generate

1. **Inspect the project.**
   - The top-level structure: packages, layers, services, and how a request or job flows through them.
   - Its size: under about 20 files with low coupling, say in the level that the default verdict is Healthy.
   - Recent hot spots from `git log` (files and areas that change most), as the default scope, and which commits to leave out of the count (bots, bulk reformats).
   - Whether a symbol-aware search (an LSP, a code graph tool) is available for counting callers.
   - The domain glossary (`GLOSSARY.md`, `GLOSSARY-MAP.md`) and where ADRs live.
   - The test setup: where tests live, how they reach modules (through interfaces or through mocks of internals), and the real test commands.
   - Known pain points mentioned in docs, TODOs or issues, and earlier runs of this skill whose changes were implemented (for the idempotency rule).
2. **Project level** (`skills/improve-codebase-architecture.md` in the project store): the structure map, the default scope from the hot spots and what to leave out of the count, the symbol-aware search if any, the glossary and ADR locations, the known pain points and earlier runs, and, as a short `###` section for the plan, the real test commands and migration conventions.
3. **Checkout level** (`.agents/levels/skills/improve-codebase-architecture.md`): only what this checkout's role adds, such as a local code graph tool only this checkout has.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
