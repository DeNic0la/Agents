---
description: Recipe for the levels of the roast skill in this repository.
output: specifics
---

# roast (recipe)

Write the levels of the roast skill: this repository's architecture, failure history and decision records, for the core's five-seat panel and verdict.

## Generate

1. **Inspect the project.**
   - The architecture and runtime: services, data stores, deployment, and who operates them.
   - Failure history the Breaker should know about: postmortems, incident docs, recurring bug areas.
   - Decision records the Investigator must check: `docs/adr/` or similar, and `.out-of-scope/`.
   - Where evidence lives: code, dependency manifests, dashboards, logs or metrics the agent can read.
   - The constraints that recur in briefs here: team size, compatibility promises, compliance, platforms.
   - The kinds of experiments that are cheap here: test commands, benchmark harnesses, preview environments.
2. **Project level** (`skills/roast.md` in the project store): short `###` sections for the recurring constraints a brief should cover, the real failure modes for the Breaker, where the evidence and decision records are for the Investigator, and the spike types that are cheap here with their actual commands. Change the verdict weights only if the user asks.
3. **Checkout level** (`.agents/levels/skills/roast.md`): only what this checkout's role adds, such as a preview environment only this checkout can start.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
