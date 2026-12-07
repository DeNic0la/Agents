---
description: Recipe for the levels of the system-design skill in this repository.
output: specifics
---

# system-design (recipe)

Write the levels of the system-design skill: this repository's existing architecture, stack and design doc conventions, for the core's design process.

## Generate

1. **Inspect the project.**
   - The current architecture: deployables, databases, queues, caches, external services, and how they connect. Existing architecture docs and diagrams.
   - The stack and platform constraints: languages, cloud or hosting, infrastructure as code, what the team already runs in production.
   - Where design docs and ADRs live, and their format. Use those locations instead of `docs/specs/` and `docs/adr/` when they exist.
   - Known non-functional requirements: SLOs, traffic numbers, data volumes, compliance rules.
   - `GLOSSARY.md` and the bounded contexts, if the project has them.
2. **Project level** (`skills/system-design.md` in the project store): the existing components and constraints as the starting point, the known non-functional requirements, the design doc and ADR locations, and a short `###` section with the shape of this repo's existing design docs, or a pointer to one of them.
3. **Checkout level** (`.agents/levels/skills/system-design.md`): only what this checkout's role adds, such as a local environment that differs from the documented platform.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
