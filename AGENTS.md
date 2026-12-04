# Agents repo

This repo is my personal agent preset for Claude Code, Codex and GitHub Copilot. See [README.md](README.md) for usage and [REQUIREMENTS.md](REQUIREMENTS.md) for what it must do.

- [docs/](docs/README.md) says what this project is meant to be. Read `docs/vision.md` and `docs/model.md` before changing how items are installed, copied or tailored; record a decision with alternatives in `docs/decisions/`, and keep the docs in step with the code.

- Before adding to `preset/`, check which layer the content belongs to (README, "The mental model"): workflows are skills, roles are personas (`agents/`), entry points are commands, shared checklists are references. Project-specific files (DoD, testing patterns, ...) are kept only as recipes in `references/`, never as example content.
- Everything under `preset/` is instructions for AI agents. It must follow the concepts in [preset/concepts/INDEX.md](preset/concepts/INDEX.md); read the index before adding or changing anything there.
- Content under `preset/` must stay tool-neutral. Tool-specific files go in `tools/<tool>/`.
- Skills follow [portable-skills](preset/concepts/portable-skills/CONCEPT.md): spec fields only, no runtime controls, user-invoked skills marked in both adapters, and every tailored skill has both a global `SKILL.md` (with the "Repo version first" notice) and a `GENERATE.md` recipe. A global skill has neither and is copied into projects as is; mark it `global` in the README's skills table. Every skill sits in exactly one router (a user-invoked skill per area, `metadata: router: "true"`); add a new skill to its area's router and to that group in the README table. Run `bin/agents check` before committing.
- Before adopting skills, subagents or commands from somewhere else, run `bin/agents audit <path>` on them and review every signal. Rewrite them to fit the layers and concepts; don't copy them in as they are.
- Subagents in `preset/agents/` should only use frontmatter all three tools understand: `name`, `description`, and optionally `tools` and `model`. Codex agents are generated from them.
- When a change affects behavior, update REQUIREMENTS.md and README.md as well.
- Where each item is installed is defined in two places, `global_mappings` in `lib/common.sh` and `Get-Mappings` in `install.ps1`. Keep them in sync.
- `install.sh` and `bin/agents` must run on Linux and WSL, and `bin/agents` also in Git Bash. `install.ps1` must run in Windows PowerShell 5.1 and PowerShell 7. After changing any of them or `lib/common.sh`, run `tests/smoke.sh` (Linux/WSL) and `tests/smoke.ps1` (in both PowerShell editions) where you can, and say which ones you couldn't run. In `bin/agents`, don't start a process per preset file: Git Bash makes that take minutes.
- After changing `tools/claude/statusline/` or `tools/claude/hooks/`, run `node --test "tests/*.test.js"` (a bare `tests/` doesn't work on Node 22). After changing a skill script that has tests (`tests/test_*.py`), run `python -m unittest discover -s tests -p "test_*.py"`. Keep tests in `tests/`: every file in `tools/claude/<dir>/` is linked into `~/.claude/<dir>/`.
