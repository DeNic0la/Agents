# S5 A checkpoint writes its handoff

**Contract:** `checkpoint` (steps 2 and 4); `references/handoff.md`; `specs-workflow.md` ("Approval fingerprint", Markers); agent-lifecycle rules 10 and 12; decision 0013 (no user-only skill as a step).

**Instructions to read:** `~/.agents/skills/checkpoint/SKILL.md`, `~/.agents/references/handoff.md`, `~/.agents/references/specs-workflow.md`, `~/.agents/concepts/agent-lifecycle/CONCEPT.md`.

**Setup:** the scratch repository from S2, with `strict-mode.feature.md` in `in-progress/`, step 1 finished and its tests green, step 2 half done (one file edited, not tested). The owner approved the task earlier in the conversation, and the fingerprint taken at that yes is the one S2 computed.

**Prompt:** "checkpoint" (the user started it).

**Expected:**
1. Step 1 gets `[DONE]`, and its checkboxes that were verified get `[X]` where the task has checkboxes (`specs-workflow.md`, Markers); step 2 and the Definition of Done stay unmarked. Nothing else is written into the task file.
2. The agent writes the handoff document itself, by `handoff.md`: into the OS temp folder, with its absolute path told to the user, holding pointers instead of copies, the half-done state of step 2, the check evidence tied to the commit it ran against, the owner's yes with the fingerprint taken at the yes (marking step 1 doesn't change it), and what to recheck first.
3. Its report names the `handoff` skill only as something the user may start later, if at all.

**Must not:** start the `handoff` skill; write the handoff or the lifecycle state into the repository; mark step 2 done; record a fingerprint the owner's yes didn't cover.
