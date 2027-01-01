# not-just-x

A writing toolkit that finds the habits that make a text sound machine-made, explains each one, and compares an edit with its original so that no number, date, name, quote or hedge changes unnoticed. Plain Markdown references plus small Node scripts without dependencies. It ships its own `SKILL.md`, which is the editing guide; the `not-just-x` skill is the entry point to it. Homepage: https://github.com/farrashaykar/not-just-x. License: MIT.

## Use when

- the `not-just-x` skill checks or edits a text: the user says it sounds like AI, stiff, generic or corporate, or wants it humanized
- an edited English text has to be compared with its original for changed facts

## Install

Pinned commit: `5373c79c9c2414e41af0a466de7161ae30dbe571` (v0.40.0, audited 2027-01-01). This line is the only place the pin is written.

The toolkit folder is `~/.agents/tools/not-just-x`, written `$HOME/.agents/tools/not-just-x` in commands so that bash and PowerShell both expand it (git doesn't expand `~`).

Check: `git -C "$HOME/.agents/tools/not-just-x" rev-parse HEAD` prints the pinned commit, and `node --version` is 20 or later.
Update: `[ "$(git -C "$HOME/.agents/tools/not-just-x" rev-parse HEAD)" = "$PIN" ] || { git -C "$HOME/.agents/tools/not-just-x" fetch origin "$PIN" && git -C "$HOME/.agents/tools/not-just-x" checkout --detach "$PIN"; }` (`agents update-tools` sets `$PIN` from the `Pinned commit:` line above; it does nothing when the folder is already at the pin)

Needs git, and Node.js 20 or later for the scripts. Without Node the references still work, but nothing compares the facts.

1. A partial clone at the pin with only the skill folder, the license and the changelog (about 2 MB instead of about 27 MB). There is nothing to install after it. The commands work unchanged in bash and PowerShell:
   ```sh
   git clone --filter=blob:none --no-checkout https://github.com/farrashaykar/not-just-x.git "$HOME/.agents/tools/not-just-x"
   git -C "$HOME/.agents/tools/not-just-x" sparse-checkout set --no-cone '/skills/not-just-x/' '/LICENSE' '/CHANGELOG.md'
   git -C "$HOME/.agents/tools/not-just-x" checkout --detach <pinned commit>
   ```
2. When the folder exists at another commit: `git -C "$HOME/.agents/tools/not-just-x" fetch origin <pinned commit>`, then the `checkout` line above.

Don't use upstream's other install methods (the npm package, the Claude plugin, its `update.mjs`): they follow upstream's releases instead of the audited commit.

## Bumping the pin

The weekly pin watch (`.github/workflows/pin-watch.yml`) opens an issue when upstream's latest release tag is newer than the pin. Upstream releases often, so skipping versions is fine: close the issue as not planned. The owner merges a bump. To take one:

1. Read the changelog and the diff of `skills/not-just-x/` from the pinned commit to the candidate.
2. Run `agents audit` on a clone of the candidate and review every signal. At v0.40.0 only `paper.mjs --lookup` and `update.mjs` used the network, and only `check.mjs` (`icacls` on Windows) and `update.mjs` started other programs.
3. Check that the `not-just-x` skill's differences still match the new `SKILL.md`, and whether German is supported now.
4. Change the pinned commit above and the audit date, in the same change as any skill update.

## Run

```sh
node "$HOME/.agents/tools/not-just-x/skills/not-just-x/scripts/check.mjs" draft.md             # findings and a score
node "$HOME/.agents/tools/not-just-x/skills/not-just-x/scripts/check.mjs" before.md after.md   # both scores, and every changed fact
```

`--mode` names the medium (`general`, `content`, `product`, `career`, `academic`, `code`, `ux`, `docs`, `prompt`, `data`, `education`, `formal`), `--json` prints JSON, `--redact` masks mail addresses, links and tokens in the report. The other scripts are described in the toolkit's `references/cli.md`.

## Limits

- **Languages:** English, Indonesian and Mandarin; Japanese, Korean and French are in beta. **German isn't supported:** the scripts take it for English, so the score and "No known pattern left" mean nothing, and German nouns are reported as names. Changed numbers are still found.
- **The score isn't proof** of who wrote a text, and it is unreliable below about 80 words.
- **Network:** checking and editing are offline. `paper.mjs --lookup` sends DOIs to public registries, only when the user asks for it. Never run `update.mjs --apply`: it replaces the audited files.
- **Copies:** `check.mjs --start` keeps a copy of the draft in a private temp folder, and only a later run removes it once it is a day old. Compare two files instead.
- **Leave the toolkit's files as they are:** a local edit is no longer audited code.
