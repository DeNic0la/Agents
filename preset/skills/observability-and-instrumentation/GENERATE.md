---
description: Recipe for the levels of the observability-and-instrumentation skill in this repository.
output: specifics
---

# observability-and-instrumentation (recipe)

Write the levels of the observability-and-instrumentation skill: this repository's logging, metrics, tracing and alerting tools, for the core's instrument-alongside-the-feature process.

## Generate

1. **Inspect the project.**
   - What runs in production: services, endpoints, workers, scheduled jobs, external integrations. Which entry points start a run (HTTP, scheduler, queue consumer, CLI).
   - The logging library, its configuration (structured output, levels, redaction), and how request or correlation IDs are created and propagated today.
   - The metrics system (OpenTelemetry metrics, Prometheus client, StatsD, a vendor SDK) and existing naming and label conventions.
   - The tracing setup: OpenTelemetry or a vendor agent, auto-instrumentation, sampling, and how context crosses queues and HTTP calls.
   - Alerting and dashboard tooling, where alert rules are defined, and where runbooks live.
   - Whether `.agents/observability-checklist.md` exists.
2. **Project level** (`skills/observability-and-instrumentation.md` in the project store): if nothing runs in production (a library, static tooling), a short note that observability doesn't apply here and why; stop there. Otherwise the real tools and conventions, with a short `###` section for each signal this repo uses: structured logging (logger setup, correlation ID middleware, entry-point fields, level definitions), metrics (declaring a histogram and counter, naming, allowed labels), tracing (SDK setup, adding a manual span, propagating context across its async boundaries) and runbooks (the template and location), with examples in its own language and libraries. Point to `.agents/observability-checklist.md` if it exists.
3. **Checkout level** (`.agents/levels/skills/observability-and-instrumentation.md`): only what this checkout's role adds, such as a local telemetry stack only this checkout runs.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
