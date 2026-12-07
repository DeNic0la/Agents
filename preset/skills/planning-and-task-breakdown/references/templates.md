# Planning templates

Formats for the `planning-and-task-breakdown` skill: a step, a checkpoint, and the tracker parent issue. On the local route they fill the task's sections as an inline plan, the form `specs-workflow.md` defines; on the tracker route they become issue bodies.

## Step

One per task from Step 4. In the task file it goes under `## Implementation Process`; as a tracker child issue, the same fields form the body.

```markdown
### Step [N]: [Short descriptive title]
**Goal:** One paragraph explaining what this step accomplishes.
**Files:** `src/path/to/file.ts`, `tests/path/to/test.ts`
**Criteria:** [Checklist IDs it satisfies, or specific, testable conditions]
**Verify:** [the repository's focused-test and build commands, and any manual check]
**Depends on:** [Step numbers, or None]
**Scope:** [XS | S | M]
```

## Checkpoint

After each group of 2-3 steps:

```markdown
#### Checkpoint: After Steps 1-3
- [ ] All tests pass
- [ ] Application builds without errors
- [ ] Core user flow works end-to-end
- [ ] Review with the human before proceeding
```

## Architecture Overview (local route)

```markdown
## Architecture Overview

[One paragraph summary of what we're building]

**Decisions:**
- [Key decision 1 and rationale]

**Risks:**
| Risk | Impact | Mitigation |
|------|--------|------------|
| [Risk] | [High/Med/Low] | [Strategy] |

**Open questions:**
- [Question needing human input]
```

## Parent issue (tracker route)

The same overview, decisions, risks and open questions, then an ordered list of the child issues with their links and the checkpoints between them. The children carry the steps; the parent never repeats them as a checklist.
