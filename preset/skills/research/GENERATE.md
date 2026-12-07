---
description: Recipe for the levels of the research skill in this repository.
output: specifics
---

# research (recipe)

Write the levels of the research skill: this repository's notes folder and trusted sources, for the core's research process.

## Generate

1. **Inspect the project.**
   - Where research notes already live (`docs/research/`, `notes/`, `.specs/research/`, a wiki folder) and their file naming and frontmatter. Use what exists; ask the user before creating a new folder.
   - The project's primary sources: the frameworks, libraries and APIs it depends on (from the manifests), with the versions in use and their official docs.
   - Internal sources that count as primary here: ADRs, `GLOSSARY.md`, design docs, the issue tracker guide in `.agents/issue-tracker.md`.
   - Whether notes are committed or kept local.
2. **Project level** (`skills/research.md` in the project store): the notes folder with its naming and whether notes are kept local, and the main primary sources with their versions, including the internal ones.
3. **Checkout level** (`.agents/levels/skills/research.md`): only what this checkout's role adds, such as a local-only notes folder for a checkout that never changes the repository.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
