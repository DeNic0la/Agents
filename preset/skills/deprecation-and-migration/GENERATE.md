---
description: Recipe for the levels of the deprecation-and-migration skill in this repository.
output: specifics
---

# deprecation-and-migration (recipe)

Write the levels of the deprecation-and-migration skill: this repository's release process, versioning, migration tooling and consumers, for the core's deprecation and migration process.

## Generate

1. **Inspect the project.**
   - How it ships: a library or package, a service, an app, a CLI. How deploys and rollouts work (canary, staged, all at once).
   - How it versions and announces changes: semver, changelog, release notes, deprecation annotations or warnings in the language.
   - Who consumes it: internal modules, other teams' services, public users. How usage is measured (metrics, logs, dependency analysis, code search).
   - The database and its migration tooling, whether migrations have down paths, and how backfills are run today.
   - Whether feature flags or traffic routing exist, and which tool provides them.
   - Existing deprecated code, deprecation notices or half-finished migrations.
2. **Project level** (`skills/deprecation-and-migration.md` in the project store), one short `###` section for each that applies:
   - **Shipping and versions:** how this repo ships and versions, and the format for announcing a change (changelog, annotation, notice), with a deprecation notice example in the format it already uses.
   - **Consumers and usage:** who consumes it and how usage is measured here, so the deprecation decision can be checked.
   - **Migration tooling:** the routing or flag tool, for the strangler, adapter and feature flag patterns, with examples in the repo's own language and tools.
   - **Schema migrations:** only if the repo has a database: the migration tool's commands, and how a down path is written and tested.
   - **Existing zombie code:** deprecated code and half-finished migrations found, with owners where known.
3. **Checkout level** (`.agents/levels/skills/deprecation-and-migration.md`): only what this checkout's role adds, such as a staging database only this checkout can migrate.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
