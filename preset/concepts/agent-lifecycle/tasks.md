# Lifecycle and work records

All work that reaches Refine and isn't trivial has one **work record** (rule 11): a task in `.specs/tasks/`, Quick changes included, or the tracker issue for work planned in the tracker. The lifecycle state itself is never stored; it lives only in the conversation.

The task format is a contract shared by many projects, and by the `add-task`, `plan-task`, `planning-and-task-breakdown`, `implement-task`, `implement`, `do-in-steps`, `analyze-issue` and `checkpoint` skills. It's defined in `specs-workflow.md`: `.agents/references/` in the project, else `~/.agents/references/`. The same file defines the work-record fields, the tracker route and the approval fingerprint. The lifecycle uses that format as it is and never changes it.

## Which record, which executor

| Planned by | Work record | Built by |
|---|---|---|
| the agent itself (Quick) | task with an inline plan | the agent, through the Build states; or `implement` when the user starts it |
| `planning-and-task-breakdown` | task with an inline plan | the agent, through the Build states; or `implement` or `do-in-steps` when the user starts them |
| `plan-task` (any mode) | task with sub-task files | `implement-task` |
| `to-spec`, `to-tickets`, `triage`, `wayfinder`, a cloud workflow | the tracker issue: a spec and its tickets | `implement`, `implement-spec` or `orchestrate` |

Each executor names the record it accepts and refuses the others with the right executor's name. Whichever builds it, a record reaches done only under the readiness rule in `judged-iteration.md`.

## Where each state lives

| Lifecycle state | In `.specs/` | Moved or written by |
|---|---|---|
| Triage (from an issue) | `issues/<NNN>-<title>.md`, then its `.specs.md` | `analyze-issue`, which recommends `add-task` |
| Discovery | `analysis/` | the `code-explorer` agent (inside `plan-task`), or a discovery subagent |
| Research | `research/`, reusable across tasks | the `researcher` agent (inside `plan-task`), or `source-driven-development` |
| Refine starts | `tasks/draft/<name>.<type>.md`, with the user's words verbatim | the agent, in the task-file format of `specs-workflow.md`; or `add-task` when the user starts it |
| Refine (spec) | the draft gets Description and Acceptance Criteria; the spec gate is `--human-in-the-loop 2` | the agent itself for Quick or a lightweight plan, or `plan-task` |
| Plan | the plan sections (an inline plan, or the Architecture Overview, Implementation Process and the files in `sub-tasks/<task-name>/`); then the task moves to `tasks/todo/` | the agent itself, `planning-and-task-breakdown` or `plan-task` |
| Confirm | the task waits in `tasks/todo/`. The user's `//` comments send it through `plan-task --refine`; an explicit yes starts Implement | the user |
| Implement, Test, Debug, Review | `tasks/in-progress/`, with `[DONE]` on steps, `[REVIEWED]` or `[REVIEWED-ACCEPTED]` on phases, and reports in `reports/` | the executor (table above) |
| Finish (done) | `tasks/done/` | the executor, once the readiness rule holds |
| Finish (paused) | the task stays where it is, with its markers and checkboxes up to date | the markers `specs-workflow.md` allows (what `checkpoint` writes); the session in a handoff document (`handoff.md`) |
| Finish (abandoned) | ask the user: delete the task file and its `sub-tasks/` folder, or leave it in `draft/` or `todo/` for later | the user decides |

## Resuming a task

A new session works out the state from the task's status, then announces the state it worked out, so the user can correct it:

| Task is in | Resume in |
|---|---|
| `draft/`, without Acceptance Criteria | Refine |
| `draft/`, with Acceptance Criteria | Plan |
| `todo/` | Implement, when a handoff records the owner's yes to this task, its approval fingerprint still matches (`specs-workflow.md`) and every `depends_on` task is done. Otherwise Confirm. |
| `in-progress/` | Implement, when the user starts its executor again (`implement-task --continue`) or a handoff records the yes with a fingerprint that still matches: at the first phase marked neither `[REVIEWED]`, `[REVIEWED-SKIPPED]` nor `[REVIEWED-ACCEPTED]`, or the first unfinished inline step. Otherwise Confirm. |
| `done/` | Polish or Finish only |

A yes carries over only with its fingerprint. Before acting on it, recheck what can change between sessions: the branch and worktree, the `depends_on` tasks, and the tracker. Anything that changes the approved scope (an edited task or sub-task file, a dependency no longer done, a new requirement) sends the task back through Confirm. Say what the recheck found: uncommitted changes to the files the task covers are its work in progress, and any other difference from the handoff is reported before you act. When the fingerprint differs, name the files whose hash changed, and show their diff when `.specs/` is tracked. A tracker issue resumes from its labels, as the issue-tracker reference defines them.

## Rules

- **The task file is a specification, never a log.** No lifecycle state, transition log or session notes go into it; only the markers and checkboxes `specs-workflow.md` allows.
- **Every non-trivial piece of work has a record, Quick ones too.** For a Quick change, write the draft in the task-file format of `specs-workflow.md` and its short sections directly into the task (see plan-types.md). It still goes draft → todo → in-progress → done.
- **No task without Refine.** Explore, Discovery and Research create no task while they only answer questions.
- **Off-goal notes become drafts, if the user wants.** Finish offers to capture each one as a draft task in `tasks/draft/`, written in the task-file format of `specs-workflow.md`. It goes through Refine later.
- **Polish after the executor** works on the finished task, already in `done/`, and is announced as its own state. It runs Test and a short Review again, but doesn't move the task.
- **Only the orchestrator announces.** The agents that `plan-task` and `implement-task` dispatch work inside the orchestrator's state and don't announce their own.
