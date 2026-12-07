---
description: Recipe for the levels of the context-engineering skill in this repository.
output: specifics
---

# context-engineering (recipe)

Write the levels of the context-engineering skill: this repository's real rules files, docs, modules and commands, for the core's context hierarchy and budget.

## Generate

1. **Inspect the project.**
   - The rules files it has: `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md` or others, and what each covers.
   - Where specs, plans and architecture docs live, and how they are split into sections.
   - The module map: top-level directories, what each owns, its key files and the pattern it follows.
   - Build, test, lint and type-check commands, and how to run a single test.
   - Where task status and decisions are recorded between sessions (plan files, issues, changelog).
   - MCP servers configured for the project, e.g. in `.mcp.json`, `.codex/config.toml` or `.vscode/mcp.json`.
   - Files that must be treated as untrusted data: fixtures, generated files, vendored or external docs.
2. **Project level** (`skills/context-engineering.md` in the project store), one short `###` section for each that applies:
   - **Rules files:** which ones exist and what they hold.
   - **Specs and architecture:** where they live and which section to load for which area.
   - **Project map:** the modules found above, one short line each, plus a selective-include example using real paths. If the map is too long, point to the repository's own doc.
   - **Patterns and trust:** where to find an example of each common pattern, and the trust level of fixtures, generated and external files.
   - **Error output:** the exact commands that produce it, narrowed to a single test where possible.
   - **Session boundaries:** where status, decisions and verification results are persisted before starting fresh, including where this repo writes state outside the window (plans, scratchpads, notes).
   - **Context budget:** this repo's noisy outputs (long logs, generated files, large fixtures) to cut first.
   - **Multi-agent checkpoints:** only if agents here hand work to other agents; where a check belongs, and where decisions get recorded.
   - **MCP servers:** only the ones this repo actually configures.
   - **Rules-file gaps:** only if the repo's rules file is missing or thin, what it should hold, and a real conflict between docs and code where one exists.
3. **Checkout level** (`.agents/levels/skills/context-engineering.md`): only what this checkout's role adds, such as local MCP servers or scratch files that exist only in this checkout.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
