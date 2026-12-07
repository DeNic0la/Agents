---
name: planning-and-task-breakdown
description: Use when a spec, approved design or clear requirements exist and the work must become implementable tasks, when a task feels too large or vague to start, when scope needs estimating, or when work could run in parallel across agents or sessions. Produces an ordered plan with acceptance criteria and checkpoints.
---

# Planning and Task Breakdown

> **Repo version first:** if this repository has `.agents/skills/planning-and-task-breakdown/SKILL.md`, follow that file instead of this one. It's tailored to the repository.

## Overview

Decompose work into small, verifiable tasks with explicit acceptance criteria. Good task breakdown is the difference between an agent that completes work reliably and one that produces a tangled mess. Every task should be small enough to implement, test, and verify in a single focused session.

## When to Use

- You have a spec or an approved design (for example from the `brainstorming` or `interview-me` skill) and need to break it into implementable units
- A task feels too large or vague to start
- Work needs to be parallelized across multiple agents or sessions
- You need to communicate scope to a human
- The implementation order isn't obvious

**When NOT to use:** Single-file changes with obvious scope, or when the spec already contains well-defined tasks.

## The Planning Process

### Step 1: Plan read-only

Before writing any code, work read-only (use your tool's plan or read-only mode if it has one):

- Read the spec and relevant codebase sections
- Identify existing patterns and conventions
- Map dependencies between components
- Note risks and unknowns

**Write no code during planning.** The output is the plan in the work's record (see Output), not implementation.

### Step 2: Identify the Dependency Graph

Map what depends on what:

```
Database schema
    │
    ├── API models/types
    │       │
    │       ├── API endpoints
    │       │       │
    │       │       └── Frontend API client
    │       │               │
    │       │               └── UI components
    │       │
    │       └── Validation logic
    │
    └── Seed data / migrations
```

Implementation order follows the dependency graph bottom-up: build foundations first.

### Step 3: Slice Vertically

Instead of building all the database, then all the API, then all the UI, build one complete feature path at a time:

**Bad (horizontal slicing):**
```
Task 1: Build entire database schema
Task 2: Build all API endpoints
Task 3: Build all UI components
Task 4: Connect everything
```

**Good (vertical slicing):**
```
Task 1: User can create an account (schema + API + UI for registration)
Task 2: User can log in (auth schema + API + UI for login)
Task 3: User can create a task (task schema + API + UI for creation)
Task 4: User can view task list (query + API + UI for list view)
```

Each vertical slice delivers working, testable functionality.

### Step 4: Write Tasks

Every task has a title, a one-paragraph description, acceptance criteria, verification steps naming the repository's real commands, dependencies, files likely touched and an estimated scope. The exact task and checkpoint formats are in [references/templates.md](references/templates.md).

### Step 5: Order and Checkpoint

Arrange tasks so that:

1. Dependencies are satisfied (build foundation first)
2. Each task leaves the system in a working state
3. Verification checkpoints occur after every 2-3 tasks
4. High-risk tasks are early (fail fast)

Add an explicit checkpoint to the plan after each group of tasks.

## Task Sizing Guidelines

| Size | Files | Scope | Example |
|------|-------|-------|---------|
| **XS** | 1 | Single function or config change | Add a validation rule |
| **S** | 1-2 | One component or endpoint | Add a new API endpoint |
| **M** | 3-5 | One feature slice | User registration flow |
| **L** | 5-8 | Multi-component feature | Search with filtering and pagination |
| **XL** | 8+ | **Too large: break it down further** | — |

If a task is L or larger, break it into smaller tasks. An agent performs best on S and M tasks.

**Break a task down further when:**
- It would take more than one focused session (roughly 2+ hours of agent work)
- You cannot describe the acceptance criteria in 3 or fewer bullet points
- It touches two or more independent subsystems (e.g., auth and billing)
- You find yourself writing "and" in the task title (a sign it is two tasks)

## Output

The plan goes into the work's one record (agent-lifecycle rule 11), in the formats of `specs-workflow.md` (`.agents/references/` in the project, else `~/.agents/references/`):

- **Local route (the default):** the task in `.specs/tasks/`. If there's none yet, write the draft first, in the task-file format of `specs-workflow.md`. Fill its sections: the Description; the Acceptance Criteria (at least the Checklist, Regular Checks with the repository's real commands, and the Definition of Done); `## Architecture Overview` with the decisions, risks and open questions; and `## Implementation Process` as an **inline plan**, one `### Step N` per task from Step 4 with a `#### Checkpoint` after each group (formats in [references/templates.md](references/templates.md)). Then move the task to `todo/`. Its executor is the agent itself through the lifecycle's Build states, or `implement` or `do-in-steps` when the user starts them; name it when you ask for the yes.
- **Tracker route:** when the work is planned in the project's tracker (`.agents/issue-tracker.md` routes planned work there, or the user asks), create a parent issue holding the overview, decisions, risks and open questions, and one child issue per task with its blockers linked, as the tracker guide describes. Record no `.specs/` task for it: one record per piece of work.

**Never overwrite an incomplete plan.** Before writing, check whether the record already holds a plan with unfinished steps (or open child issues):

- Same work being replanned (the user asked to revise or extend this plan) → update it in place.
- Different work → **stop and ask.** The unfinished steps may be mid-build in another session. Leave them as they are; present the conflict and let the user decide (finish the old plan first, explicitly discard it, or tell you where the new plan should go).

Never bulk-close or delete another plan's open tracker items to make room for new ones.

## Parallelization Opportunities

When multiple agents or sessions are available:

- **Safe to parallelize:** Independent feature slices, tests for already-implemented features, documentation
- **Must be sequential:** Database migrations, shared state changes, dependency chains
- **Needs coordination:** Features that share an API contract (define the contract first, then parallelize)

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll figure it out as I go" | That's how you end up with a tangled mess and rework. 10 minutes of planning saves hours. |
| "The tasks are obvious" | Write them down anyway. Explicit tasks surface hidden dependencies and forgotten edge cases. |
| "Planning is overhead" | Planning is the task. Implementation without a plan is just typing. |
| "I can hold it all in my head" | Context windows are finite. Written plans survive session boundaries and compaction. |
| "The old plan is stale, I'll just replace it" | Unchecked tasks may be mid-build in another session. Overwriting them destroys work state that exists nowhere else. Stop and ask. |

## Red Flags

- Starting implementation without a written task list
- Overwriting a record's unfinished plan for different work, without asking
- Recording the same work both as a `.specs/` task and in the tracker, or in a separate plan file
- Tasks that say "implement the feature" without acceptance criteria
- No verification steps in the plan
- All tasks are XL-sized
- No checkpoints between tasks
- Dependency order isn't considered

## Verification

Before starting implementation, confirm:

- [ ] Every task has acceptance criteria
- [ ] Every task has a verification step
- [ ] Task dependencies are identified and ordered correctly
- [ ] The plan is in the work's one record, in the form its executor accepts (an inline plan, or tracker issues)
- [ ] No pre-existing incomplete plan was overwritten without explicit user confirmation
- [ ] No task touches more than ~5 files
- [ ] Checkpoints exist between major phases
- [ ] The human has reviewed and approved the plan

## Supporting files

- [references/templates.md](references/templates.md): read when writing a step, a checkpoint or a tracker parent issue: the exact formats.

Acceptance criteria are per-task and answer "did we build the right thing?". They sit on top of the project's Definition of Done (`.agents/definition-of-done.md` when the project has one), the standing bar every task clears before it counts as done.
