---
description: Recipe for the levels of the improve-file-structure skill in this repository.
output: specifics
---

# improve-file-structure (recipe)

Write the levels of the improve-file-structure skill: this repository's languages, path contracts, excluded directories and checks, for the core's file-layout assessment.

## Generate

1. **Inspect the project.**
   - The languages and frameworks in use, and which of the core's language references apply.
   - Workspace and package boundaries, entry points, and what is published (package exports, gem file lists, wheels, binaries).
   - Path contracts: framework discovery (routes, autoload roots), public import paths, config globs, resource paths, CI and scripts that name paths.
   - The build, type-check, test and packaging commands, and whether test discovery can be listed (to compare before and after).
   - Generated and vendored directories to exclude.
   - Any documented layout conventions in `AGENTS.md`, `CONTRIBUTING.md` or ADRs.
2. **Project level** (`skills/improve-file-structure.md` in the project store): the path contracts and excluded directories for step 1, the commands for verification, and a short `###` section on this repo's own layout conventions for each language it uses.
3. **Checkout level** (`.agents/levels/skills/improve-file-structure.md`): only what this checkout's role adds, such as a checkout where only a part of the tree is present, so the assessment stays within it.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
