---
description: Recipe for the levels of the triage skill in this repository.
output: specifics
---

# triage (recipe)

Write the levels of the triage skill: this repository's tracker, labels, contributors and how to reproduce its bugs, for the core's triage workflow.

## Generate

1. **Inspect the project.**
   - The issue tracker guide (`.agents/issue-tracker.md`): read, comment, label, close; whether external PRs are triaged and who counts as external. If it's missing, write it first with the issue-tracker recipe.
   - The real label for each triage role (`bug`, `enhancement`, `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). Ask the user about any role without a label, and record the mapping in the tracker guide.
   - Issue templates (`.github/ISSUE_TEMPLATE/` or similar) and the fields they collect.
   - How to reproduce a bug here: the run and test commands, a local preview, seed data.
   - The glossary, ADRs and `.out-of-scope/` records.
2. **Project level** (`skills/triage.md` in the project store): the label for each role, the tracker commands for read, comment, label and close, who counts as external, the issue template fields, and the reproduction steps (run and test commands, preview, seed data). Add an example agent brief drawn from this repo if one exists.
3. **Checkout level** (`.agents/levels/skills/triage.md`): only what this checkout's role adds, such as the tracker access this checkout has, when it differs.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
