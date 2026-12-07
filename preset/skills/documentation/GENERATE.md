---
description: Recipe for the levels of the documentation skill in this repository.
output: specifics
---

# documentation (recipe)

Write the levels of the documentation skill: where this repository's docs live, how they are built and which conventions they follow, for the core's reader-first documentation process.

## Generate

1. **Inspect the project.**
   - Where docs live: `README.md`, `docs/`, a docs site (MkDocs, Docusaurus, Sphinx, ...), generated API docs (OpenAPI, Javadoc, TypeDoc), runbooks, wiki links.
   - How docs are built and checked: the build command, link checker, linter (markdownlint, Vale), doc tests.
   - The conventions in use: headings, tone, diagram format, how docs link to ADRs and `GLOSSARY.md`.
   - Which doc types this repo actually has or needs. A library needs no runbook; a service usually does.
   - Who reads them: users, operators, contributors, API consumers.
2. **Project level** (`skills/documentation.md` in the project store): the doc locations, the build or check command for the verify step, the conventions, and the readers. A short `###` section for each doc type this repo uses, in the shape its existing docs follow.
3. **Checkout level** (`.agents/levels/skills/documentation.md`): only what this checkout's role adds, such as a docs site that only this checkout builds locally.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
