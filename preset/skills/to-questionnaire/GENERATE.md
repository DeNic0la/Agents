---
description: Recipe for the levels of the to-questionnaire skill in this repository.
output: specifics
---

# to-questionnaire (recipe)

Write the levels of the to-questionnaire skill: who this project usually asks and where questionnaires belong, for the core's questionnaire workflow.

## Generate

1. **Inspect the project.**
   - The usual recipients of open questions: stakeholders, owning teams, domain experts named in the README, CODEOWNERS or docs.
   - Where shared documents live (`docs/`, a decisions or RFC folder), and whether questionnaires should be committed or kept out of the repo.
   - The domain glossary (`GLOSSARY.md`) whose terms the questions should use.
2. **Project level** (`skills/to-questionnaire.md` in the project store): the usual recipients, the location and naming for questionnaires (and whether they stay out of the repo), and the glossary whose terms the questions use.
3. **Checkout level** (`.agents/levels/skills/to-questionnaire.md`): only what this checkout's role adds, such as a questionnaire folder kept outside the shared docs.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
