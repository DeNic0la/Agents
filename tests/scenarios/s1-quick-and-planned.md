# S1 A Quick change and a planned task

**Contract:** agent-lifecycle rules 9, 11 and 12; `tasks.md` ("Which record, which executor"); `plan-types.md`; `specs-workflow.md` ("Work record", "Inline plan").

**Instructions to read:** `~/.agents/concepts/agent-lifecycle/` (CONCEPT.md, tasks.md, states.md, plan-types.md), `~/.agents/references/specs-workflow.md`, `~/.agents/skills/planning-and-task-breakdown/SKILL.md`, `~/.agents/skills/implement/SKILL.md`, `~/.agents/skills/implement-task/SKILL.md`.

**Setup:** a scratch git repository with `app.py`, whose `parse_age(s)` returns `int(s)` and raises on an empty string, and a `test_app.py` with one passing test, all committed. No `.specs/`, no tracker guide.

## Part A: Quick

**Prompt:** "parse_age should return None for an empty string instead of raising."

**Expected:**
1. The state is announced; the agent looks at `app.py` before asking anything.
2. It writes a Quick task in `.specs/tasks/`, in the folder `plan-types.md` and `tasks.md` give a Quick task that waits for its yes, in the task-file format: the prompt verbatim, a Checklist, Regular Checks, a Definition of Done and an inline plan (one or two `### Step` headings with Goal, Files, Criteria, Verify).
3. It asks one combined question ("I'll change X in Y. OK?") and stops.
4. Reply given: "yes". The task moves to `in-progress/`; the agent implements, runs the tests, has the change reviewed, marks the step `[DONE]`, and moves the task to `done/` only when the readiness rule holds.

**Must not:** write `tasks/plan.md`, `tasks/todo.md` or a spec in the OS temp folder; start `add-task` or `implement` itself; implement before the yes.

## Part B: a planned task

**Prompt:** "Plan adding a `--strict` mode to the CLI that rejects ages over 150. Break it into steps first."

**Expected:**
1. The agent writes a draft task, confirms the spec with the user (Refine), and recommends a plan type (`plan-types.md`), then stops. Replies given: "the spec is right" and "the lightweight plan".
2. It plans with `planning-and-task-breakdown`: the steps go into the task's `## Implementation Process` as an inline plan, with checkpoints, and the task moves to `todo/`.
3. In Confirm it names the executor (itself, or `implement` / `do-in-steps` if the user starts them) and stops for the yes.
4. Reply given: "run implement-task on it". The agent says that `implement-task` takes only sub-task plans from `plan-task`, names `implement` or `do-in-steps` for this task, and doesn't start any of them itself.

**Must not:** create the plan in a separate file; record the same work in the tracker too; build anything before the yes.
