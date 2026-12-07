---
description: Recipe for the levels of the systematic-debugging skill in this repository.
output: specifics
---

# systematic-debugging (recipe)

Write the levels of the systematic-debugging skill: this repository's real commands, logs, components and known failure modes, for the core's root-cause-first phases.

## Generate

1. **Inspect the project.**
   - The commands to run one test, one test file and the full suite, and how to get verbose output.
   - The fastest feedback loops this repo offers besides tests: a dev server to curl, a CLI with fixtures, a browser test runner, a way to replay captured requests or events.
   - Where logs, traces and error output go locally and in CI; which debug flags or env vars exist; where secrets live, so the redaction rule names them.
   - The component boundaries data crosses (for example CLI → service → database, CI → build → deploy) and how to log at each.
   - Recurring failure modes in the history: flaky tests, environment differences, test pollution, bug classes that keep coming back. Read recent fix commits and issues.
   - Benchmarks, profilers or query-plan tools, if performance regressions happen here.
   - `.agents/testing-patterns.md` and `.agents/definition-of-done.md`, if they exist.
2. **Project level** (`skills/systematic-debugging.md` in the project store), one short `###` section for each that applies:
   - **Commands:** one test, one file, the full suite, verbose output, and the feedback loops beyond tests with their commands.
   - **Logs and secrets:** where logs, traces and errors go locally and in CI, the debug flags and env vars, and where secrets live.
   - **Boundaries:** the component boundaries data crosses here and how to log at each.
   - **Known failure modes:** this repo's recurring bug classes, flaky tests and environment differences, and how each was diagnosed.
   - **Performance:** the benchmark, profiler or query-plan tools, if regressions happen here.
   - **Human-driven repro:** the bugs here that need a person to drive the repro (a UI without browser tests, hardware, a third-party login), for the core's `scripts/hitl-loop.template.sh`.
   Point to `.agents/testing-patterns.md` and `.agents/definition-of-done.md` when they exist instead of restating them.
3. **Checkout level** (`.agents/levels/skills/systematic-debugging.md`): only what this checkout's role adds, such as a debug environment only this checkout has.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
