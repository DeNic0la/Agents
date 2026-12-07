---
description: Recipe for the levels of the codebase-design skill in this repository.
output: specifics
---

# codebase-design (recipe)

Write the levels of the codebase-design skill: this repository's own modules, dependencies and test setup, as examples for the core's deep-module vocabulary.

## Generate

1. **Inspect the project.**
   - Its main modules and how they depend on each other: one or two that are deep (small interface, a lot hidden) and one or two that are shallow or leak a decision into another module.
   - Its external dependencies, sorted into the four dependency categories of `references/deepening.md`: which have local stand-ins (an in-memory database, a fake filesystem), which are owned services across a network, which are third-party.
   - Its test setup: where tests live, whether they go through module interfaces or mock internals, and existing fakes or adapters.
   - The domain glossary (`GLOSSARY.md`) and ADRs that constrain module boundaries.
2. **Project level** (`skills/codebase-design.md` in the project store): the deep and shallow modules as examples in this repo's language, and a short `###` section for deepening with this repo's dependencies listed under each category and its real stand-ins and adapters named. Point to the glossary and the ADRs that constrain module boundaries.
3. **Checkout level** (`.agents/levels/skills/codebase-design.md`): only what this checkout's role adds, such as a local stand-in that exists only in this checkout.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
