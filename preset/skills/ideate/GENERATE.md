---
description: Recipe for the levels of the ideate skill in this repository.
output: specifics
---

# ideate (recipe)

Write the levels of the ideate skill: where this repository's knowledge, pain points and ideation files live, for the core's grounded ideation workflow.

## Generate

1. **Inspect the project.**
   - Where its knowledge lives: the README, `GLOSSARY.md`, ADRs, product docs, roadmaps, `docs/solutions/` or other learning stores.
   - Where pain shows up: the issue tracker (`.agents/issue-tracker.md`), TODO and FIXME conventions, bug-labelled history in `git log`.
   - Where ideation files should go: an existing `docs/ideation/` or an equivalent folder. Ask the user before introducing one next to an existing store.
   - Who it's for (users, operators, developers), so the frames aim at the right audience.
2. **Project level** (`skills/ideate.md` in the project store): the knowledge sources, the pain sources, the output folder for ideation files and the audience the frames aim at.
3. **Checkout level** (`.agents/levels/skills/ideate.md`): only what this checkout's role adds, such as an output folder that stays out of the shared docs.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
