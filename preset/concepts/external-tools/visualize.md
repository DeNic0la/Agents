# Visualize

A toolkit that turns a one-line topic into a step-through visual explanation: a standalone offline HTML page with a 3D or 2D animated figure driven by a tested model, step captions, "now you try" challenges and an optional offline voiceover. It ships its own `SKILL.md`, which is the build pipeline; the `visualize` skill is the entry point to it. Homepage: https://github.com/Aaryan1524/Visualize. License: MIT.

## Use when

- the `visualize` skill builds a lesson: the user asked for an object, machine, algorithm, protocol or other mechanism explained visually, animated or step by step, or said yes when the skill offered one

## Install

Pinned commit: `688a8640815cfe7de3264bc7b822ca398dfc6089` (v3.2.0, audited 2026-12-07). This line is the only place the pin is written.

The toolkit folder is `~/.agents/tools/visualize`, written `$HOME/.agents/tools/visualize` in commands so that bash and PowerShell both expand it (git doesn't expand `~`).

Check: `git -C "$HOME/.agents/tools/visualize" rev-parse HEAD` prints the pinned commit, `node_modules` exists in that folder, and `node --version` is 24 or later.
Update: `[ "$(git -C "$HOME/.agents/tools/visualize" rev-parse HEAD)" = "$PIN" ] || { git -C "$HOME/.agents/tools/visualize" fetch origin "$PIN" && git -C "$HOME/.agents/tools/visualize" checkout --detach "$PIN" && pnpm -C "$HOME/.agents/tools/visualize" install --frozen-lockfile; }` (`agents update-tools` sets `$PIN` from the `Pinned commit:` line above; it does nothing when the folder is already at the pin)

Needs Node.js 24 or later, a recent pnpm, git, and Google Chrome or Chromium for the checks. On Windows the toolkit looks only in `Program Files\Google\Chrome`; for any other browser location set `CHROME_PATH` to its executable. ffmpeg is optional (lesson loops for publishing). If Node.js 24 or pnpm is missing, stop and tell the user: installing a runtime is a step of its own that needs a separate yes.

1. A partial clone at the pin, without the gallery, the README media and the example voice tracks (about 6.5 MB instead of about 134 MB; the `pnpm install` adds about 500 MB of dependencies). The commands work unchanged in bash and PowerShell:
   ```sh
   git clone --filter=blob:none --no-checkout https://github.com/Aaryan1524/Visualize.git "$HOME/.agents/tools/visualize"
   git -C "$HOME/.agents/tools/visualize" sparse-checkout set --no-cone '/*' '!gallery/' '!.github/assets/' '!examples/*/voice.json' '!examples/*/voice/'
   git -C "$HOME/.agents/tools/visualize" checkout --detach <pinned commit>
   pnpm -C "$HOME/.agents/tools/visualize" install --frozen-lockfile
   ```
   The lockfile and `pnpm-workspace.yaml` (`allowBuilds`) let only esbuild run an install script. If pnpm rejects the lockfile or reports ignored build scripts, it's older than the toolkit expects: update pnpm and install again, rather than approving build scripts by hand.
2. When the folder exists at another commit: `git -C "$HOME/.agents/tools/visualize" fetch`, then the `checkout` and `install` lines above.

## Bumping the pin

A weekly workflow (`.github/workflows/pin-watch.yml`) opens an issue when the upstream's latest release tag is newer than the pin, with the compare URL and the changed files under the paths below. The owner merges the bump: it changes code that runs on the owner's machines. To take a newer version:

1. Read the upstream changelog and the diff from the pinned commit to the candidate (`SKILL.md`, `references/`, `scripts/`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`).
2. Run `agents audit` on a partial clone of the candidate and review every signal: new network calls, install scripts, credentials, or commands that write outside the lesson folder.
3. Check that the `visualize` skill's overrides still match the new pipeline (verifier step, voice step, publish step).
4. Change the pinned commit above and the audit date, in the same change as any skill update.

## Run

The toolkit's `SKILL.md` gives the commands; `<skill>` in it means `$HOME/.agents/tools/visualize` (`node` gets `~` unexpanded from PowerShell, so write `$HOME` or the absolute path). Each lesson gets its own folder outside the toolkit (`new-studio.mjs ... --dir <folder>`), and its page lands in `<folder>/dist/<slug>.html`. The reference examples it points to (`examples/turbofan-studio/`, `examples/venturi-atomizer/`, `examples/lru-studio/`) are in the partial clone.

## Limits

- **Network:** grounding a real-world object uses web search; the first voiceover downloads the Kokoro model (`onnx-community/Kokoro-82M-v1.0-ONNX`) from Hugging Face into its library's cache, by default inside the toolkit's `node_modules`; publishing pushes to GitHub. Building and checking a page are offline.
- **Publishing is public.** `scripts/publish.mjs` forks the upstream repository with the signed-in `gh` account and opens a pull request to its public gallery. It runs only when the user asks for it in the conversation.
- **Lessons stay outside repositories.** Write them to the folder the user names, never into a project checkout or the toolkit folder. Publishing is the one exception: it needs temporary copies inside the toolkit, as the `visualize` skill says.
- **Leave the toolkit's files as they are:** a local edit is lost on the next pin change and is no longer audited code.
