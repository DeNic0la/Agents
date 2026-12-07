# 0013 Approval and delegation: who says yes, and how long it holds

- **Status:** accepted, built (2026-12-07)
- **Builds on:** the agent-lifecycle concept (rule 3, the gates) and [0008](0008-cloud-development-on-github-issues.md) (cloud development)

## Context

A review of the workflows found three gaps around approval. The `orchestrate` skill answered its workers' questions and approved their plans itself, although the lifecycle reserves a plan's yes to the owner, and nothing said which of its decisions were the owner's. A handoff told the next session to carry the authorization forward but gave it nothing to tell an unchanged plan from a changed one, so sessions either asked again or carried a yes too far. And `checkpoint` wrote its handoff "with the `handoff` skill", although `handoff` is user-invoked: a skill can't start another user-only skill.

## Decision

- **An unattended run is a yes given in advance, to a scope the run's own document defines and prints when it starts.** For `orchestrate` the owner chose "always, but logged": starting it authorizes building every issue its queue selects (READY issues, bugs it triages to READY, gap tickets it files after verifying a spec, bugs filed during the run), the actions inside each lane's worktree and branch, answers and plan approvals that stay inside the lane's issue, and starting loop skills in workers as their operator. Every decision taken under that scope goes into the friction log.
- **What stays the owner's parks the lane:** a new or changed spec, plan work outside the issue, deleting or overwriting anything the run didn't create, weakening a safety rule, check or permission, credentials, spend, and a merge `ship-pr` leaves to a human. The cloud workflow keeps its own rule (0008): an agent's recommendation is built only with the owner's approval label.
- **A yes carries across a handoff only with its fingerprint.** The approval fingerprint is `git hash-object` over the task file and its sub-task files with their progress markers left out, so the executor's marking doesn't change it (`specs-workflow.md`). It's taken at the yes, and the handoff records that value; a resumed session that gets the same fingerprint goes on without asking, after rechecking mutable state (branch, worktree, dependencies, the tracker). A different fingerprint, or wider scope, goes back to Confirm.
- **User-invoked skills are recommended, never run as another skill's step.** Shared procedures move to references both skills follow: the handoff document (`references/handoff.md`) for `handoff`, `checkpoint`, `claude-handoff` and the lifecycle's Finish; the review follow-up (`references/review-follow-up.md`) for `implement`, `implement-spec` and fix lanes. `orchestrate` is the one documented proxy that starts skills, as its workers' operator. `agents check` reports a line that runs a user-invoked skill as a step.

## Rejected

- **Orchestrate asks the owner for every plan:** an unattended run would stop at its first lane.
- **Orchestrate approves anything a worker recommends:** spec changes and widened scope would be decided by agents with no person involved.
- **Re-asking after every handoff:** the owner answered once; an unchanged plan needs no second yes.
- **Carrying a yes by the task's name:** a plan edited after the yes would inherit it.
- **Letting `checkpoint` start `handoff`:** user-only means only the user starts it; a shared reference costs nothing.

## Consequences

- `orchestrate` prints its Authorization scope at Setup and logs delegated decisions; `answer.md` approves only plans that stay inside the lane's issue.
- `checkpoint` and the handoff skills write the fingerprint; the lifecycle's Resume table checks it.
- Several "use the `X` skill instead" pointers now say which skill the user starts.
