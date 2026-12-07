---
description: Recipe for the levels of the code-simplification skill in this repository.
output: specifics
---

# code-simplification (recipe)

Write the levels of the code-simplification skill: this repository's languages, conventions, commands and recurring complexity, for the core's behavior-preserving simplification process.

## Generate

1. **Inspect the project.**
   - Languages and frameworks actually in use.
   - The commands for tests, the build, lint and formatting.
   - Its conventions: `AGENTS.md`/`CLAUDE.md`, linter and formatter config, and how existing code orders imports, declares functions, names things, handles errors and annotates types.
   - The complexity that actually shows up here, such as deep nesting in handlers, long components, boolean flag parameters, duplicated queries or one-strategy abstractions.
   - Hot paths where a "simpler" version could be measurably slower.
2. **Project level** (`skills/code-simplification.md` in the project store): the conventions files and style points, the real test, build, lint and format commands for the verification checklist, the complexity patterns that recur here, the hot paths to leave alone, and the tooling for changes over 500 lines (codemods, AST transforms). For each language or framework this repo uses, a short `###` section of before/after examples in its own style, such as redundant async wrappers, manual collection building, redundant boolean returns, nested conditionals turned into early returns, or verbose conditional rendering.
3. **Checkout level** (`.agents/levels/skills/code-simplification.md`): only what this checkout's role adds, such as the commands for a part of the codebase only this checkout builds.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
