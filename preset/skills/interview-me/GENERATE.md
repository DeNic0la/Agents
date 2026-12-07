---
description: Recipe for the levels of the interview-me skill in this repository.
output: specifics
---

# interview-me (recipe)

Write the levels of the interview-me skill: this repository's domain, users and intent-doc location, for the core's intent interview.

## Generate

1. **Inspect the project.**
   - The product domain and what the project does, from the README, docs and code.
   - Who the users are: end users, internal teams, developers consuming a library. These are the people the "User" line of the restate names.
   - Where intent, specs, RFCs, ADRs or decision records live today, and their file naming. Use that location instead of `docs/intent/` when one exists.
   - The planning and spec workflow: how work goes from an ask to a spec, plan or task list, and any issue or proposal templates.
   - Which related skills are installed (for example `idea-refine`, a spec-writing or planning skill) to hand off to.
2. **Project level** (`skills/interview-me.md` in the project store): the domain and the users the restate names, the folder and naming for saved intent, the downstream paths this repo actually has (the skills to offer after the yes), and, only if it helps, a worked before-and-after interview for a realistic ask here as a short `###` section.
3. **Checkout level** (`.agents/levels/skills/interview-me.md`): only what this checkout's role adds, such as a checkout that keeps intent notes elsewhere.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
