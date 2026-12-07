---
description: Recipe for the levels of the pr skill in this repository.
output: specifics
---

# pr (recipe)

Write the levels of the pr skill: this repository's pull request template, evidence and blast radius, for the core's PR-body steps.

## Generate

1. **Inspect the project.**
   - An existing pull request template (`.github/pull_request_template.md`, `.gitlab/merge_request_templates/`). If there is one, the level says to fill that template and add the Summary, Evidence and Merge danger content inside its sections instead of replacing it.
   - Recent merged PR bodies, to see what reviewers here expect.
   - Where the domain glossary lives (`GLOSSARY.md` or equivalent).
   - What evidence the project can produce: the test command, whether UI changes can be screenshotted, demo or preview environments.
   - What blast radius means here: public APIs and their consumers, database migrations, deploy targets.
2. **Project level** (`skills/pr.md` in the project store): the template handling, the evidence commands, the typical blast radii, the glossary location, and which of the core's summary views fit this codebase.
3. **Checkout level** (`.agents/levels/skills/pr.md`): only what this checkout's role adds, such as the target branch an integration checkout opens its PRs against.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
