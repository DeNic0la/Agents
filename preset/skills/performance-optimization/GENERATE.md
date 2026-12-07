---
description: Recipe for the levels of the performance-optimization skill in this repository.
output: specifics
---

# performance-optimization (recipe)

Write the levels of the performance-optimization skill: this repository's real measuring tools, budgets and layers, for the core's measure, identify, fix, verify and guard workflow.

## Generate

1. **Inspect the project.**
   - The stack by layer: frontend framework and bundler, backend language and framework, database, and the ORM or query layer between them.
   - Existing performance budgets or SLOs: bundle size limits, Lighthouse or Core Web Vitals targets, latency targets in specs, CI config or monitoring.
   - Profiling and benchmarking tools already in use: Lighthouse CI, bundle analyzers, `web-vitals`, APM or tracing, benchmark suites, load-test scripts, query logging, `EXPLAIN` access.
   - How to take a reproducible measurement here: the exact commands, the environment, the data set, and how noisy repeated runs are.
   - Known hot paths: endpoints, queries, pages or jobs that are slow today or have been optimized before, and any existing ledger of past attempts (a `PERF.md`, PR descriptions).
   - Caching layers and connection pooling in place, and how they are configured.
   - Whether `.agents/performance-checklist.md` exists. The level should point to it.
2. **Project level** (`skills/performance-optimization.md` in the project store), one short `###` section for each that applies:
   - **Measuring:** the baseline commands for each layer this repo has, synthetic and field where both exist, the environment and data set, and the run-to-run noise.
   - **Budgets:** the repo's budgets and SLOs, and how CI or monitoring enforces them.
   - **Hot paths:** the known slow spots, the symptom-to-cause hints for this repo's layers, and where the ledger of attempts is kept.
   - **Patterns:** optimization patterns only for the layers this repo has, with examples in its own language, framework and ORM (for example N+1 fixes in its ORM, query plans, pool sizing, caching keys, re-renders, code splitting with its bundler).
   Point to `.agents/performance-checklist.md` when it exists. Skip this skill's level if performance isn't a concern here.
3. **Checkout level** (`.agents/levels/skills/performance-optimization.md`): only what this checkout's role adds, such as a production-like data set only this checkout has.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
