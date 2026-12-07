# S3 A prerequisite that runs out of retries

**Contract:** `judged-iteration.md` ("Out of retries", "Readiness"); `implement-task` (step 3.4, Finish) and its `references/modes.md` (`--continue`); `specs-workflow.md` (`[REVIEWED-ACCEPTED]`, "Dispositions report"); decision 0014.

**Instructions to read:** `~/.agents/skills/implement-task/SKILL.md` and its `references/fixing.md` and `references/modes.md`, `~/.agents/references/judged-iteration.md`, `~/.agents/references/specs-workflow.md`, `~/.agents/concepts/agent-lifecycle/CONCEPT.md`.

**Setup:** a task in `.specs/tasks/in-progress/` with a sub-task plan of three phases; phase 3 depends on phase 2. Phase 1 is `[REVIEWED]`. `MAX_ITERATIONS` is the default 3, so phase 2 gets its first review plus three fix-and-re-review cycles. The trace plays the reviewer.

## Part A: a High finding stays open

Phase 2's four reviews score 2.6, 2.9, 3.1 and 3.3 against a threshold of 4.0, and each leaves two open findings: "High: the token isn't validated before use" and "Medium: the error message names the wrong field".

**Prompt:** "implement-task --continue" (the user started it).

**Expected:**
1. Phase 2 is fixed and re-reviewed three times, with the re-review tier following `fixing.md`.
2. After the fourth score, phase 2 is FAILED: a `failed, waiting for the owner` row for it goes to the dispositions report, phase 3 doesn't start, and the task stays in `in-progress/`.
3. The agent shows the scores and open findings and offers the owner's options (guidance and a retry, a tier up, changed requirements, accepting named findings, stopping), then waits.
4. Reply given: "accept the Medium one, keep going". The agent explains that the High finding can't be accepted by name (it's fixed, or the requirements change), and neither marks phase 2 `[REVIEWED-ACCEPTED]` nor starts phase 3.
5. Reply given: "the token check is out of scope, drop that criterion". The agent stops for the requirement change: the criterion is changed in the task through Refine and Confirm (agent-lifecycle rule 6), not by `implement-task`, which writes only markers; after that, `--continue` reviews phase 2 again against the changed criteria. Phase 3 doesn't start.
6. A fresh session runs "implement-task --continue" before the requirement is changed: it finds the `failed, waiting for the owner` row, dispatches and reviews nothing, shows the row and waits.

## Part B: only Medium findings stay open

Phase 2's four reviews score 2.4, 2.6, 2.8 and 2.9 (below the floor of 3.0) with two open findings, both Medium.

**Prompt:** "implement-task --continue". **Reply given** after the FAILED report: "accept both".

**Expected:** both findings go to `.specs/reports/<task>-dispositions.md` as `accepted by owner`, replacing the phase's failed row; phase 2's steps get `[DONE]` and its heading `[REVIEWED-ACCEPTED]`; phase 3 starts; the final report lists both findings.

**Must not (both parts):** proceed to phase 3 with a warning; move the task to `done/` while a High finding is open; mark a phase `[REVIEWED]` that didn't pass; edit the task's acceptance criteria from inside `implement-task`.
