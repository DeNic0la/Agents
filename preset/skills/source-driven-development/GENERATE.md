---
description: Recipe for the levels of the source-driven-development skill in this repository.
output: specifics
---

# source-driven-development (recipe)

Write the levels of the source-driven-development skill: this repository's stack, versions and the official documentation for each, for the core's docs-first, cite-your-sources process.

## Generate

1. **Inspect the project.**
   - The dependency files and the exact versions of the frameworks and libraries where correctness depends on the version.
   - The official documentation for each, at the version in use: the docs root, the API reference, the changelog or migration guides. Prefer versioned URLs.
   - How the codebase already cites sources, if it does (comment style, ADRs, docs links).
   - Places where the existing code follows an older pattern the current docs deprecate. Note them; don't change them.
2. **Project level** (`skills/source-driven-development.md` in the project store): the dependency files to read, and two short `###` sections: a stack table (each framework and library, the version in use, and its official docs, changelog and migration-guide URLs) and the known deprecated patterns still present in this codebase, each with the current documented replacement. Add how the codebase cites sources, if it does.
3. **Checkout level** (`.agents/levels/skills/source-driven-development.md`): only what this checkout's role adds, such as a different dependency set in a checkout pinned to another release.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
