---
description: Recipe for the levels of the deploy-checklist skill in this repository.
output: specifics
---

# deploy-checklist (recipe)

Write the levels of the deploy-checklist skill: how this repository is built, released and rolled back, for the core's pre-deploy checklist.

## Generate

1. **Inspect the project.**
   - Whether anything here is deployed at all. A library is released, not deployed: if so, the level describes publishing a release (version bump, changelog, tag, package publish), or says the skill doesn't fit.
   - The pipeline: CI config, deploy jobs, environments (staging, production), canary or blue-green support, who may deploy.
   - Migrations: the tool, where migrations live, how they run in deploys, and whether rollback migrations exist.
   - Feature flags: the system and how flags are defined.
   - Monitoring: where error rates, latency and dashboards live, and existing baselines or SLOs.
   - Runbooks, release notes and changelog conventions.
   - `.agents/observability-checklist.md` and `.agents/definition-of-done.md`, if they exist.
2. **Project level** (`skills/deploy-checklist.md` in the project store): the commands for checking CI status and listing the release's changes, the environments and deploy steps, the rollback command, the monitoring that gives the rollback baselines, and conditional `###` sections for only the change types this repo has (migrations, flags, breaking API changes). Point to `.agents/observability-checklist.md` and `.agents/definition-of-done.md` when they exist.
3. **Checkout level** (`.agents/levels/skills/deploy-checklist.md`): only what this checkout's role adds, such as the environment or deploy rights only this checkout has.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
