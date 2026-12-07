# 0010 Third-party skill toolkits are pinned external tools

- **Status:** accepted, built (the `visualize` skill)
- **Amended:** the skill changed from user-invoked to agent-invoked in #64 (see the first bullet of the decision).
- **Superseded in part by [0011](0011-external-tools-update-themselves.md):** "taken only when the user asks" and "Updating is manual on purpose".

## Context

Some third-party skills aren't a `SKILL.md` with a few references but a whole code project. [Visualize](https://github.com/Aaryan1524/Visualize) (MIT) has 434 files and about 134 MB: a Node/TypeScript library, build and check scripts, templates, example scenes, gallery media and voice tracks, plus npm dependencies (three, esbuild, kokoro-js, puppeteer-core). Its `SKILL.md` is the pipeline that drives that code, and it changes almost daily.

The preset's rules don't fit such a project as it is:

- `AGENTS.md` says to rewrite adopted content to fit the layers and concepts. That works for instructions, not for a 200-file library.
- Its `SKILL.md` breaks portable-skills (a description over 1024 characters) and the usage budget (verifiers dispatched without a model tier, a preference for the strongest model), and it has a step that publishes to a public repository.
- Preset skills are linked into every tool's home and copied into projects, so a large folder with `node_modules` would weigh on every install and every `agents setup`.

## Decision

- **The skill is ours, the toolkit is an external tool.** `preset/skills/visualize/` is a short, global skill written for this preset. It started as user-invoked; it is now agent-invoked, so agents use it when the user asks for a visualization and offer it for mechanisms too complex for text, but not for results headed to a tracker, a wiki, a chat or a mail. It sends the agent to the toolkit's own `SKILL.md` for the pipeline and lists only where this setup differs (model tiers for the verifiers, a yes before the voice model download, lessons outside every repository, publishing only on request and never for confidential topics). Where the two disagree, the preset skill wins.
- **The toolkit follows the external-tools concept.** `preset/concepts/external-tools/visualize.md` says how to install it: a partial, sparse clone into `~/.agents/tools/visualize` without the gallery, media and voice tracks (about 6.5 MB), then `pnpm install --frozen-lockfile`, after the user's yes.
- **One pin, bumped deliberately.** The audited commit is written once, in the tool file. A newer commit is ~~taken only when the user asks~~ (superseded by 0011: a weekly watch opens an issue, the owner merges the bump), after reading the diff, running `agents audit` on it and checking the skill's overrides against the new pipeline.
- **The installers don't change.** Nothing new is linked or copied; the toolkit lives outside the repo and is set up on first use.

## Rejected

- **Vendor the runtime subset into `preset/skills/visualize/`:** self-contained, but about 4 MB of third-party code in the repo, re-copied by hand on every update, with `node_modules` inside a linked folder and the whole folder copied into every project that selects the skill.
- **A git submodule under `vendor/`:** git pins the commit natively, but `install.sh`, `install.ps1`, `agents update` and the parity tests would all need submodule handling, and every machine would fetch the toolkit whether it uses it or not.
- **Copy the upstream skill folder as it is:** it fails `agents check`, skips the usage-budget and privacy rules, and drifts silently with every upstream commit.

## Consequences

- The next third-party skill that ships a code project follows the same pattern: a thin preset skill plus a tool file with a pinned clone.
- A machine gets the toolkit only when the skill is first used there, after a yes.
- ~~Updating is manual on purpose;~~ (superseded by 0011: installed tools update themselves, and a pin moves only through a merged pull request) the skill's overrides are checked against each new version before the pin moves.
