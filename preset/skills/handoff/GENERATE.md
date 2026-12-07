---
description: Recipe for the levels of the handoff skill in this repository.
output: specifics
---

# handoff (recipe)

Write the levels of the handoff skill: what a handoff in this repository needs beyond the core and the handoff reference.

## Generate

1. **Inspect the project.**
   - Where specs, plans, ADRs and task lists live, and the issue tracker (`.agents/issue-tracker.md` if present), so a handoff points to them instead of restating them.
   - Which skills are installed (`.agents/skills/`, `.agents/preset.txt`) and which of them the user starts, for the "suggested skills" section.
   - Anything sensitive this repository handles (env files, credentials, customer data) that must be redacted.
   - The processes and environments a next session must recheck: dev servers, containers, preview deployments, local databases.
2. **Project level** (`skills/handoff.md` in the project store): where this repository's artifacts live, the skills a next session here usually needs, the spots to redact, and the mutable state to recheck.
3. **Checkout level** (`.agents/levels/skills/handoff.md`): only what this checkout's role adds, such as the branch an integration checkout must stay on.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
