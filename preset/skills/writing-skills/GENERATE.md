---
description: Recipe for the levels of the writing-skills skill in this repository.
output: specifics
---

# writing-skills (recipe)

Write the levels of the writing-skills skill: where this repository keeps its skills and instruction files, how it validates them and how to run test agents here, for the core's test-driven skill writing.

## Generate

1. **Inspect the project.**
   - Where this repo's skills and agent instructions live: `.agents/skills/`, `.claude/skills/`, `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, subagents.
   - How they're validated: `agents check` when the repo is this preset, any lint or CI job for Markdown or frontmatter.
   - Which concepts the project follows (`.agents/concepts/`), especially portable-skills and progressive-disclosure.
   - How test agents can run here: subagents in the tools the team uses, API access, any existing eval or scenario files.
   - Skills or instructions that agents in this repo have been seen to skip or misapply. Ask the user.
2. **Project level** (`skills/writing-skills.md` in the project store): the directory layout of this repo's skills and instruction files, its validation command or CI job, the concepts it follows, how test agents run here, and, as a short `###` section, the skills and instructions agents here skip or misapply, as pressure scenarios, with a worked example from a skill in this repo.
3. **Checkout level** (`.agents/levels/skills/writing-skills.md`): only what this checkout's role adds, such as API access for test agents that only this checkout has.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
