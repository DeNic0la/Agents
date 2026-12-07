---
description: Recipe for the levels of the grilling skill in this repository.
output: specifics
---

# grilling (recipe)

Write the levels of the grilling skill: this repository's domain, decision records and lookup sources, for the core's stress-test interview.

## Generate

1. **Inspect the project.**
   - The domain and its language: `GLOSSARY.md` or `GLOSSARY-MAP.md`, the README, docs.
   - Where decisions are recorded (`docs/adr/` or similar), so settled decisions aren't re-asked.
   - Where facts live that a subagent should look up rather than ask: code, config, schemas, docs, dashboards the agent can read.
   - The kinds of plans that typically get grilled here (features, migrations, architecture changes) and the branches they usually have.
2. **Project level** (`skills/grilling.md` in the project store): the glossary and the ADR location, where a subagent looks facts up in this repo, and, only if it clearly helps, the recurring branches of this repo's typical plans as a short `###` section.
3. **Checkout level** (`.agents/levels/skills/grilling.md`): only what this checkout's role adds, such as a local dashboard or database only this checkout can read.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
