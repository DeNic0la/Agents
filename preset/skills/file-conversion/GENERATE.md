---
description: Recipe for the levels of the file-conversion skill in this repository.
output: specifics
---

# file-conversion (recipe)

Write the levels of the file-conversion skill: the formats this repository converts, the tools its contributors and CI have, and where outputs belong, for the core's local conversion rules.

## Generate

1. **Inspect the project.**
   - Conversions the project already does: build scripts, Makefile or package scripts, CI steps and docs that call FFmpeg, ImageMagick, Pandoc, LibreOffice or a data script. Note the exact commands and flags.
   - The tools available in the dev environment and CI (dev container, Dockerfile, CI image, setup docs) and their versions where they're pinned.
   - Where converted files belong (asset folders, `docs/`, build output) and which outputs are generated rather than committed (`.gitignore`).
   - Format rules the project has: image sizes or quality, document templates (`--reference-doc`), data schemas, encodings.
2. **Project level** (`skills/file-conversion.md` in the project store): the formats and tools of this project first, the project's own conversion scripts and commands (preferred over ad-hoc ones) as a short section, where outputs go, and the format rules. Add any of the core's example routes that still apply only if they need a repository-specific flag.
3. **Checkout level** (`.agents/levels/skills/file-conversion.md`): only what this checkout's role adds, such as the tools actually installed on this machine, when they differ from the project's.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
