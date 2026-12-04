# 0009 Hooks are tool-specific, not a preset layer

- **Status:** accepted, built (issue #43)

## Context

The README listed Hooks as one of six layers, at `preset/hooks/`, and both installers linked that folder into `~/.agents/hooks/` (and `bin/agents` could copy items from it into projects). But the folder held only `.gitkeep`. The one real hook, `usage-guard.js`, is Claude Code only: it lives in `tools/claude/hooks/` and is registered in `tools/claude/settings.json`, like the work environment's hooks.

The layer table is how content gets placed (see `AGENTS.md`), so a layer the docs promise and nothing delivers invites files that no tool ever runs. Hooks also can't be neutral the way skills are: the events, matchers, input and output formats and registration files differ per tool (`.claude/settings.json`, `.codex/hooks.json`, `.github/hooks/*.json`), and a script copied to `.agents/hooks/` is not registered by any of them.

## Decision

- **Hooks are not a preset layer.** `preset/hooks/` is removed, and so is the hooks kind in `lib/common.sh`, `install.ps1` and `bin/agents`. The preset has five layers: skills, personas, commands, references, concepts.
- **Hooks are tool-specific.** They live in `tools/<tool>/hooks/` and are registered by that tool's settings. Today only Claude Code has any: `tools/claude/hooks/` plus `tools/claude/settings.json`, and the environment settings under `tools/environments/`.
- **Tool-neutral hook rules stay a possible later step.** Writing rules once and compiling them into each tool's hook format is the way to bring a neutral layer back. It is cut for now as cost over value.
- **Existing installs are tidied.** The installers remove an empty `~/.agents/hooks` folder left by an earlier install. No project can hold a hooks item, as the folder never had one.

## Rejected

- **Keep an empty neutral layer and mark it as "none yet":** the table would still promise a place for content, and the installers and `bin/agents` would keep a kind with nothing in it. Someone adding a script there would get a file no tool registers.
- **Compile neutral rules per tool:** it needs a rule format, a generator per tool and checks of the Codex and Copilot hook formats, which haven't been verified here. With one Claude-only hook in use, that's cost without a user.

## Consequences

- The README's mental model is true again: every layer in the table has content and an installer path.
- A new hook goes under `tools/<tool>/hooks/` and into that tool's settings in the same change, and in every environment that replaces the settings file.
- The cloud merge rules still treat any path with a `hooks` folder as `merge:human`, so hook changes keep their owner review.
- If a second tool gets hooks worth sharing, reopen the compile option with that case as the evidence.
