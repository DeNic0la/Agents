# 0014 One work record, one readiness rule, one owner per policy

- **Status:** accepted, built (2026-12-07)
- **Builds on:** the agent-lifecycle concept and the shared references `specs-workflow.md`, `judged-iteration.md` and `model-tiers.md`

## Context

A review traced the planning and building skills end to end and found that they didn't compose. Planners wrote to `.specs/tasks/`, `tasks/plan.md`, `tasks/todo.md`, temporary spec files or the tracker, and each executor accepted only some of these, so a Quick change or a lightweight plan had no executor that took it. When review retries ran out, one skill stopped, one proceeded with a warning, and dependent phases started on top of a failed one. Model tiers were set in four places that disagreed: a worker could inherit the harness default, a re-review could escalate above its producer, and the planner tiered read-only research at the task's baseline. `agents check` validated catalogs, not whether these contracts held.

## Decision

- **Every piece of work has one record, chosen by where it was planned.** Work planned in the session (Quick, a lightweight plan, `plan-task`) is a task in `.specs/tasks/`; work planned in the tracker (`to-spec`, `to-tickets`, `triage`, `wayfinder`, the cloud workflow) is the tracker issue. Never both. `tasks/plan.md`, `tasks/todo.md` and temporary spec files are retired. A record has five fields: objective, acceptance criteria, approved scope, dependencies and verification evidence.
- **Two plan shapes, each with its executor.** An inline plan (`### Step N` with Goal, Files, Criteria, Verify, and checkpoints) is built by the agent, `implement` or `do-in-steps`; a sub-task plan from `plan-task` is built by `implement-task`. Each executor refuses the other shape and names the right one.
- **An exhausted retry budget is FAILED, never a pass.** Dependent work stops; independent work may go on; the owner decides among more guidance, a higher tier, changed requirements, accepting named findings, or stopping. Accepted findings are visible: the `[REVIEWED-ACCEPTED]` marker on the phase and `.specs/reports/<task>-dispositions.md`. Acceptance covers Medium and Low findings; a Critical or High one is fixed, or the requirements change.
- **One readiness rule for every executor** (`judged-iteration.md`): checks green; every review PASS, ACCEPTED or OWNER-ACCEPTED; no open Critical or High finding; every other finding fixed or dispositioned; no unanswered owner question. A skill may be stricter, never looser. A task moves to `done/` only then.
- **Outcomes that aren't a plain pass stay on record.** A FAILED unit gets a `failed, waiting for the owner` row in the task's dispositions report until the owner decides, so `implement-task --continue` in a new session shows it and waits instead of retrying. A PASS unit's open Low findings are `carried forward`. Changed requirements go back through Refine or Plan and Confirm: an executor never edits the criteria it's judged against.
- **In an `orchestrate` lane only a fix closes a finding.** An open finding of any severity parks the lane, and the operator's answer to a worker never settles one; accepting or deferring it is the owner's.
- **`model-tiers.md` owns every tier rule.** Read-only work runs `fast`, except exploration that a `deep` unit decides on, which runs `standard`. A multi-producer unit takes its highest producer's tier, and the evaluator follows the producer, going above it only when it let a clear defect through. `orchestrate`'s implement session takes the same `deep` triggers as its review and fix, so its review runs at the producer's tier. When a harness has no per-dispatch model choice, the session model is the one stated fallback; an unknown model stops the run before its first dispatch. Skills name their exceptions instead of restating rules.
- **`agents check` validates composition**, in one pass over the preset: every named skill, shared reference and concept exists; no line runs a user-invoked skill as a step (0013); every recipe uses the specifics format and none tells the agent to commit what it generated (0006). `tests/test_contracts.py` pins the anchor sentences of these contracts, and `tests/scenarios/` holds the behavioral traces an agent runs on demand.

## Rejected

- **A workflow engine or a schema per task:** the contracts are short rules in references the skills already read; a script checks what can be checked statically.
- **One executor for every plan shape:** `implement-task`'s judged phases need sub-task files; forcing them on a Quick change costs more than it checks.
- **Proceed with a warning after the last retry:** dependents built on a failed phase, and the warning was lost in the report.
- **The owner may accept any finding:** a Critical or High finding accepted by name would still ship the defect; changing the requirements is the honest route.

## Consequences

- The lifecycle concept's rule 11 and its `tasks.md` table name the record and executor for each plan type.
- `plan-task` stops at a FAILED stage; `implement-task` stops at a FAILED phase; `do-in-steps` keeps its task's steps marked.
- A skill that kept its own tier or retry rule now points to the reference.
