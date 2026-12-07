---
description: Recipe for the levels of the diagnosing-sessions skill in this repository.
output: specifics
---

# diagnosing-sessions (recipe)

Write the levels of the diagnosing-sessions skill: the harnesses, transcript locations, issue targets and redaction defaults of this project's agents, for the core's session diagnosis.

## Generate

1. **Inspect the project.**
   - Which harnesses its agents run in (Claude Code, Codex, Copilot, others), and where each keeps session transcripts on this machine. Confirm the locations on disk and note the record shapes for human messages, tool calls and results, usage and timestamps.
   - The skills and instructions in play: `.agents/skills/`, `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, project plugins and MCP servers, hooks.
   - Where issues go for each source: `.agents/issue-tracker.md` for the project's own instructions (write it with the issue-tracker recipe if it's missing), the agent preset's repository, and any third-party plugin repositories.
   - Redaction defaults: which repositories are public, and terms the user names as proprietary. Ask; don't guess.
   - The test runners and plan or spec locations, for the quality-evidence and plan-adherence dimensions.
2. **Project level** (`skills/diagnosing-sessions.md` in the project store): short `###` sections for the harnesses with their transcript locations and record meanings, the issue targets per source, the agreed public repositories and proprietary terms as redaction defaults, and the runners and plan locations the analysis dimensions use. Where the core's `references/` differ for this repo (workspace path, runners), say how.
3. **Checkout level** (`.agents/levels/skills/diagnosing-sessions.md`): only what this checkout's role adds, such as the transcript folder of this machine when it differs from the project's.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
