---
description: Recipe for the levels of the tdd skill in this repository.
output: specifics
---

# tdd (recipe)

Write the levels of the tdd skill: this repository's test runner, seams, conventions and gate, for the core's test-first loop.

## Generate

1. **Inspect the project.**
   - The test runner and the commands to run one test, one file, the tests of one module, and the full required gate (package scripts, `Makefile`, CI config).
   - Lint and type-check commands, and how to scope them to changed files.
   - Where tests live and how they are named; `.agents/testing-patterns.md` if it exists.
   - The usual seams: the public interfaces tests already cross (HTTP handlers, service APIs, CLI entry points), and the system boundaries that are mocked today (external APIs, time, the network).
   - The test database or fakes the project uses instead of mocks.
   - The glossary and ADRs.
   - Whether the build rejects unused names (Go, some linters), which shapes how mutations are written.
2. **Project level** (`skills/tdd.md` in the project store): the commands for "green is the affected seam" (one test, one file, one module, the full gate), the usual seams, where tests live and how they are named, the fakes used instead of mocks, and whether unused names fail the build. Add short `###` sections with examples in this repo's language and test framework for tests and mocking, and a worked `mutate.sh` call with this repo's test command for mutation.
3. **Checkout level** (`.agents/levels/skills/tdd.md`): only what this checkout's role adds, such as a test environment (database, services) only this checkout has.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
