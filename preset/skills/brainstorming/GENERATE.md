---
description: Recipe for the levels of the brainstorming skill in this repository.
output: specifics
---

# brainstorming (recipe)

Write the levels of the brainstorming skill: this repository's product, users, stack and design-doc location, for the core's request-to-design conversation.

## Generate

1. **Inspect the project.**
   - What the project does and who uses it, from the README, docs and code.
   - The stack and the established choices a new feature should build on (frameworks, UI kit, storage, deployment).
   - Where specs, design docs, RFCs or ADRs live, and their naming. Use that location instead of `docs/specs/` when one exists.
   - Whether the project has UI where visual mockups help, and which design system or components a mockup should imitate.
   - Which related skills are installed (`interview-me`, `idea-refine`, `planning-and-task-breakdown`) to hand off to.
2. **Project level** (`skills/brainstorming.md` in the project store): what the product does and for whom, the stack and established choices a design builds on, the design-doc location and naming, the examples from this repo's domain for the approaches and the written design, and, only if the project has UI, the design system a mockup imitates. Name the installed skills to hand off to.
3. **Checkout level** (`.agents/levels/skills/brainstorming.md`): only what this checkout's role adds, such as a different design-doc folder for a checkout that keeps its own drafts.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
