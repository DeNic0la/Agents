# Judged iteration

How an orchestrating skill uses a `judge` or `code-reviewer` agent's score to decide whether work passes, gets retried or is accepted. The orchestrator owns the decision; the evaluator only scores.

## Threshold blindness

Never tell the evaluator the threshold, a floor, an expected verdict or any pass line, in any form. An evaluator that knows the target scores toward it. Pass only the artifact, its context and the criteria.

## Reading the result

Evaluators return a short structured header and write their full report to a file. Read the header only: the score (out of 5.0), the issues (each with a priority: Critical, High, Medium, Low) and the report path. Don't read the full report yourself; pass its path to whoever fixes the work.

Reject the result and re-run the evaluator with the same inputs when:

- the score is missing;
- the weighted score is exactly 5.0 (a lazy or hallucinated evaluation; a single criterion at 5 is fine);
- it returned a long report inline instead of writing it to a file;
- it states a PASS/FAIL verdict or mentions a threshold;
- it penalizes criteria that aren't due at this checkpoint.

Never repair an evaluator's report yourself.

## Deciding

With `THRESHOLD` (the target) and `FLOOR` (3.0, or the skill's own floor):

| Score | Decision |
|---|---|
| `>= THRESHOLD` | PASS |
| `< FLOOR` | FAIL, unconditionally: retry with feedback |
| between | discretion band (below) |

**Discretion band.** Both failure modes are real: burning retries on nitpicks so the work never finishes, and accepting work too poor to count as done (worse). Inside the band:

- Any Critical or High issue, or an issue that breaks a requirement of this unit, removes discretion: retry.
- Work that doesn't build, lint or test green is never in the band.
- If only Low and Medium nitpicks remain, decide deliberately, before retrying, whether another attempt is worth its cost. Allow at most **one** nitpick-driven retry (it counts against the retry budget). If that retry again leaves only nitpicks, mark the unit **ACCEPTED**, carry the outstanding issues forward and report them at the end.
- Be critical, not lenient. Stopping below target is an intentional decision grounded in the absence of real issues.

**`--strict`** disables the discretion band: pass only at `>= THRESHOLD`, otherwise retry until the budget runs out.

## Retrying

Each retry passes the evaluator's issues for that unit verbatim and the full report's path, and asks for those issues to be fixed, not for a rewrite. Re-evaluate against the **same** criteria (never regenerate them mid-unit). Choose the retry's model tier per the escalation rules in `model-tiers.md`.

Every loop has a budget: the skill's `MAX_ITERATIONS`, 3 unless the user passes another. `unlimited` only when the user passes it, and the `deep` ceiling in `model-tiers.md` still ends escalation.

## Out of retries

A unit whose budget runs out without a PASS or ACCEPTED is **FAILED**: an exhausted budget is never a passing check. Keep its evidence (every score, the open issues, the report paths).

- **Dependent work stops.** Nothing that builds on a FAILED unit starts, and the work it belongs to can't become ready. Units that don't build on it may still run.
- **The owner decides.** Show the requirements, each attempt's score and the open issues, and offer: more guidance and a retry, one tier higher (unless already at the ceiling), changed requirements, accepting the named open findings, or stopping with partial progress. Wait for the choice.
- **An accepted exception stays visible.** Only the owner can accept a FAILED unit's findings, and only by naming them. Acceptance covers Medium and Low findings: a Critical or High one (P0, P1) is fixed, or the owner changes the requirements it was judged against. The unit is OWNER-ACCEPTED only when no Critical or High finding is left open and the owner has accepted every other open one by name. Record each one the way the work record says (for a task: the `[REVIEWED-ACCEPTED]` marker and the dispositions report in `specs-workflow.md`) and list it in the final report.
- **Changed requirements go back through the lifecycle.** The executor doesn't edit the criteria it's judged against: the change is made in the work record through Refine or Plan and Confirm (agent-lifecycle rule 6), and the unit is then evaluated again against the changed requirements.

## Readiness

One rule for every executor. Work is **ready** (a phase passes on to the next, a task moves to `done/`, a branch is ready to ship) only when:

1. every required check (build, lint, tests, the Definition of Done) is green;
2. every required review ran and its unit is PASS, ACCEPTED or OWNER-ACCEPTED; none is FAILED, and none was skipped unless the user asked;
3. no Critical or High finding (P0 or P1) is open;
4. every other finding is fixed or has a disposition: carried forward (a Low one from a PASS unit, or a Low or Medium one from an ACCEPTED unit), accepted by the owner, or deferred to a recorded follow-up;
5. no question to the owner is unanswered.

A skill may be stricter (`implement` lets only the user disposition a finding); none is looser.

## Reporting

Per unit, report the final score, the number of retries, the status (PASS, ACCEPTED, FAILED, OWNER-ACCEPTED or SKIPPED) and any tier changes with their reason. List every finding that wasn't fixed with its disposition.
