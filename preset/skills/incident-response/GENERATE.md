---
description: Recipe for the levels of the incident-response skill in this repository.
output: specifics
---

# incident-response (recipe)

Write the levels of the incident-response skill: this project's severity levels, tools, runbooks and rollback paths, for the core's four-phase incident workflow.

## Generate

1. **Inspect the project.**
   - Whether anything here runs in production. If not (a library, internal tooling), tell the user the skill doesn't fit and stop.
   - Existing incident docs: severity definitions, on-call rotation, escalation contacts, status page, postmortem folder and format. Use what exists.
   - Runbooks, and the fastest mitigation paths: the rollback command, feature flag system, failover or scaling controls.
   - Monitoring: dashboards, alerting, log search, and where deploy history is visible.
   - `.agents/observability-checklist.md` and whether `.agents/issue-tracker.md` exists.
2. **Project level** (`skills/incident-response.md` in the project store): this project's severity table, its mitigation commands and runbooks, the monitoring and deploy-history places, and where postmortems are saved. The status update and postmortem formats it already uses go in as short `###` sections or as pointers to its own docs.
3. **Checkout level** (`.agents/levels/skills/incident-response.md`): only what this checkout's role adds, such as the production access only this checkout has.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
