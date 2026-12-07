# Review follow-up

How to verify fixes after a QA pass or code review, for every skill that fixes findings: `implement`, `implement-spec`, and `fix-findings` in an orchestrate lane.

A fix that changes behavior (a bug or a spec gap) goes test-first through the `tdd` skill. When the review asks for both kinds, fix the structural findings first as `refactor:` commits, then the behavior fixes on top. Once fixes are committed:

1. Run follow-up QA (the `qa` skill) on the affected behavior. A test-only fix needs the affected tests and the follow-up review, not new browser QA of unchanged runtime code.
2. Use the `code-review` skill on the fix commits only (since the commit before the first fix), passing the prior reports and their checked commits. Every later round uses the previous reviewed commit as its fixed point, not the branch base.
3. Fix what it reports the same way.

Rounds are bounded: at most 3 follow-up rounds (`judged-iteration.md`). A finding still open after them is a FAILED unit there: the work isn't ready, and it goes to the owner with its evidence.
