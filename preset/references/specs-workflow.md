# Spec-driven task workflow

The contract shared by the `add-task`, `plan-task`, `planning-and-task-breakdown`, `implement-task`, `implement` and `do-in-steps` skills, the agents they dispatch, and an agent that writes a task itself (lifecycle Quick). A task moves through folders under `.specs/`; its file is the specification, never a log.

## Work record

Every non-trivial piece of work has exactly one record (lifecycle rule 11), chosen by where it's planned:

- **Local route:** a task file here, for work planned in a session.
- **Tracker route:** the issue in the project's tracker (`.agents/issue-tracker.md`), for work planned there: a spec with its tickets, a triaged issue, a cloud workflow issue. The tracker guide holds its format.

Either way the record carries the same five things: the **objective** (a task's Description), the **acceptance criteria**, the **approved scope** (the plan the owner said yes to), the **dependencies** (`depends_on`, or the tracker's blockers) and the **verification evidence** (reports in `.specs/reports/`, or comments on the issue). Work changes route only by moving: a task that goes to the tracker is deleted once the issue holds its content. Never keep both. An issue read from the tracker and planned in a session (`analyze-issue`, then `add-task`) takes the local route: the task is the record, and the issue only links to it until Finish closes it.

## Layout

| Path | Holds |
|---|---|
| `.specs/tasks/draft/` | new tasks, not yet planned |
| `.specs/tasks/todo/` | planned tasks, ready to implement |
| `.specs/tasks/in-progress/` | tasks being implemented |
| `.specs/tasks/done/` | finished tasks |
| `.specs/sub-tasks/<task-name>/` | one file per implementation step; never moves |
| `.specs/analysis/` | codebase impact analyses |
| `.specs/research/` | research notes, reusable across tasks |
| `.specs/reports/` | judge and review reports |
| `.specs/scratchpad/` | agents' working notes |

Whether `.specs/` is tracked by version control is up to each project; nothing here depends on it. Create missing folders before writing into them. Move task files between the status folders; the sub-task folder stays where planning created it, so recorded paths keep resolving.

**Scratchpad:** an agent that needs working notes writes them to `.specs/scratchpad/<8 random hex characters>.md` and returns the path, not the notes.

## Task file

Named `<short-name>.<type>.md`: the title lowercased and hyphenated, 3-5 words, unique across all four status folders. Types: `feature`, `bug`, `refactor`, `test`, `docs`, `chore`, `ci`. `<task-name>` is the filename without `.md`.

```markdown
---
title: <action-oriented title, starting with a verb>
depends_on: <task files this depends on; omit the key if none>
---

## Initial User Prompt
<the user's request, verbatim>

# Description                  ← business-analyst
## Acceptance Criteria          ← business-analyst
## Architecture Overview        ← software-architect
## Implementation Process       ← tech-lead
```

A draft has only the frontmatter, the prompt and `## Description` holding `// Will be filled in future stages by business analyst`.

**`## Acceptance Criteria`** holds six sub-blocks, in this order, mixing business and technical criteria:

1. `**Checklist:**` — table `| ID | Question | Category | Importance |`; each row a yes/no question; IDs `CK-n` (principle) or `HR-n` (hard rule).
2. `**Regular Checks:**` — checkboxes using the project's real build, lint and test commands.
3. `**Rubric:**` — table `| Criterion | Weight |`, task-specific criteria, weights summing to 1.0.
4. `**Rubric Score Definitions:**` — one `###` section per criterion, ending in an `Anchors` list: `score_2` (a concrete excerpt that clearly fails), `score_4` (one that clearly satisfies) and `contrast` (the single observable difference between them). No 1-5 bins.
5. `**Test Strategy:**` — criticality, a test matrix `| Type | Size | Framework | Dependencies | Gate |`, and `Test Cases to Cover` grouped under `#### CK-n:` headings as `- [type] description`. If nothing is testable, say so and why.
6. `**Definition of Done:**` — checkboxes derived from the criteria above.

**`## Implementation Process`** holds:

- the execution directive: one agent per step, parallel steps in parallel, each given the task file and its sub-task file, at its own model tier and agent, implementing exactly that step; one review per phase at the phase's reviewer tier;
- `### Parallelization Overview` — an ASCII dependency diagram with phase boundaries, and the table `| Step | Phase | Model | Agent | Depends on | Parallel with | Sub-Task File |`;
- `### Phase Overview` — per `#### Phase N[: title]`: `Steps:`, `Reviewer model:`, and the acceptance criteria due at that milestone as `Checklist items:` (IDs) and `Rubrics:` (criterion names).

A task file never carries thresholds, scores, judge counts or review notes. Scoring configuration belongs to the orchestrator.

### Inline plan

The form above is a **sub-task plan**, written by `plan-task` and built by `implement-task`. A Quick task, a plan from `planning-and-task-breakdown` and a `do-in-steps` run use an **inline plan** instead: no sub-task files, no Parallelization or Phase Overview. Its `## Implementation Process` holds the steps in order:

```markdown
## Implementation Process

### Step 1: <title>
**Goal:** <one sentence>
**Files:** <paths it touches>
**Criteria:** <checklist IDs it satisfies>
**Verify:** <the command or check that shows it's done>
**Depends on:** <step numbers, or None>   (optional)
**Scope:** <XS | S | M>                   (optional)

#### Checkpoint: <what must hold before the next group of steps>
```

An inline-plan task may leave out the Rubric, Rubric Score Definitions and Test Strategy blocks; a Quick task holds at least the Checklist, Regular Checks and Definition of Done. Steps get `[DONE]` on their heading. It's built by the agent through the lifecycle's Build states, or by `implement` or `do-in-steps`. `implement-task` refuses it and names `implement`.

## Sub-task file

`.specs/sub-tasks/<task-name>/<NN>-<step-slug>.md` (parallel siblings get letters: `02a`, `02b`). The **step name** is the basename without `.md`.

```markdown
# Step NN: <title>

**Task File:** <path>
**Phase:** Phase N
**Model:** fast | standard | deep
**Agent:** <agent name>
**Depends on:** <step names or None>
**Parallel with:** <step names or None>
**Note:** <or None>

**Goal:** <one sentence>

<step description: every path, symbol and decision it builds on, so it reads standalone>

#### Expected Output
#### Success Criteria
#### Subtasks          (includes writing this step's tests)
#### Blockers & Risks  (table: item, impact, likelihood, resolution or mitigation)
```

## Markers

| Marker | Where | Set by |
|---|---|---|
| `[DONE]` | next to a step name in the Parallelization Overview, or on an inline `### Step N` heading | the executor, after the step reports completion |
| `[REVIEWED]` | on a `#### Phase N` heading | implement-task, after the phase review passes |
| `[REVIEWED-SKIPPED]` | on a `#### Phase N` heading | implement-task, when reviews were skipped |
| `[REVIEWED-ACCEPTED]` | on a `#### Phase N` heading | implement-task, after the phase ran out of retries and the owner accepted its open findings by name; the dispositions are in `.specs/reports/<task-name>-dispositions.md` |
| `[X]` | subtask, success-criteria and Definition of Done checkboxes | the agent that verified the item |
| `// <comment>` | anywhere in a task or sub-task file | the user, as feedback for a `--refine` run |

## Approval fingerprint

The owner's yes in Confirm approves the task file and its sub-task files as they stand. Take the fingerprint at that yes and keep it with the approval; a handoff records that value, never one taken later. It's what this command prints from the repository root, one hash per file, the task file first and then its sub-task files in name order:

```bash
for f in <task file> <sub-task files>; do sed -E 's/ ?\[(DONE|REVIEWED|REVIEWED-SKIPPED|REVIEWED-ACCEPTED)\]//g; s/\[[xX]\]/[ ]/g' "$f" | git hash-object --stdin; done
```

The progress markers are left out, so marking steps and checkboxes doesn't change it; any other edit does. It works whether or not `.specs/` is tracked, and in whichever folder the task is. In a later session, the yes still holds only when the same command prints the same hashes; any difference sends the task back through Confirm.

## Dispositions report

`.specs/reports/<task-name>-dispositions.md` records how each finding that wasn't simply fixed ended, one row per finding:

| Phase or step | Finding | Priority | Disposition | Reason | Date |
|---|---|---|---|---|---|

Dispositions: `carried forward` (a Low finding of a PASS unit, or a Low or Medium one of a unit the orchestrator ACCEPTED), `accepted by owner` (the owner named it; Medium or Low only), `deferred to <task or issue>`, or `failed, waiting for the owner` (one row for a FAILED unit, with its final score and report path, until the owner's decision replaces it). The executor's final report lists every row. The task file stays a specification: only the marker points here.
