---
description: Recipe for the levels of the architecture skill in this repository.
output: specifics
---

# architecture (recipe)

Write the levels of the architecture skill: this repository's ADR location, format and constraints, for the core's decide and evaluate modes.

## Generate

1. **Inspect the project.**
   - Where decisions are recorded (`docs/adr/`, `docs/decisions/`, RFCs) and their naming, numbering, status values and sections. Use what exists. If the repo has a tailored `domain-modeling` skill, use the same location and format it uses, so both skills write one ADR series.
   - Single or multi-context: whether `GLOSSARY-MAP.md` exists and which contexts have their own ADR folder.
   - The current stack and the hard constraints a decision must respect: hosting, compliance, approved technologies, budget.
   - Who signs off on architecture decisions here, if the repo says (CODEOWNERS, a contributing guide).
   - Whether `.agents/issue-tracker.md` exists.
2. **Project level** (`skills/architecture.md` in the project store): the ADR location, naming, numbering, status values and sections, the stack and hard constraints a decision must respect, who signs off, and the conventions the evaluate checks use. For the old `references/tech-choice-adr.md`, a short `###` section with this repo's ADR format and the option comparison added, or a pointer to the repository's own ADR template.
3. **Checkout level** (`.agents/levels/skills/architecture.md`): only what this checkout's role adds, such as which context's ADR folder this checkout owns.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
