# draw.io Desktop

Desktop editor for draw.io diagrams, with a command line that exports a `.drawio` file to PNG, SVG or PDF without opening a window. Executable: `draw.io` (not on PATH). Homepage: https://github.com/jgraph/drawio-desktop. License: GPL-3.0 (used as an application; the repository's own code isn't changed or linked).

## Use when

- a diagram goes to a Confluence page and people will edit it there: a `.drawio` file plus an editable PNG for the Confluence draw.io macro
- an existing `.drawio` file has to become a PNG or SVG

For nothing else: every other diagram is Mermaid. The `diagrams` skill holds that rule and the routing; `references/drawio-confluence.md` there has the steps.

## Install

Check: `test -f "$HOME/.agents/tools/drawio/draw.io.exe"`
Update: none (the portable ZIP never updates itself, and a new one is about 180 MB: replace it by installing again when the user asks)

Vetted 2026-12-07: official GitHub release v32.8.0, ZIP SHA-256 matched the digest GitHub shows for the asset.

1. Windows, no admin: the portable ZIP `draw.io-<version>-windows.zip` (about 184 MB) from https://github.com/jgraph/drawio-desktop/releases. The similarly named `draw.io-x64-<version>.zip` is the macOS build: don't take it. Check the SHA-256 against the asset's digest on the release page, then:
   ```powershell
   Expand-Archive <zip> "$HOME\.agents\tools\drawio"
   ```
   `draw.io.exe` is then in that folder.
2. The per-user `draw.io-<version>.msi` (about 152 MB) also needs no admin; the `-installer.exe` is per-machine: don't use it.
3. macOS and Linux: the release's own packages, after the user's yes; not verified here.

Set `DRAWIO_DISABLE_UPDATE=true` for every call: it stops the update check against github.com.

## Run

`DRAWIO_DISABLE_UPDATE=true "$HOME/.agents/tools/drawio/draw.io.exe" -x -f png -e -b 10 -o out.png in.drawio`

- `-x` exports and opens no window. `-f png|svg|pdf`. `-e` embeds the diagram in a PNG or SVG so it stays editable. `-b <px>` border. `-s <scale>` scales a PNG.
- `-o` is the output file, or a folder when the input is a folder (add `-r` to recurse).
- Run `draw.io.exe --help` before relying on a flag here.

**Slow start, late exit.** On the machine this was verified on, the output file appeared after about 40 seconds and the process kept running for another one to two minutes before it exited with code 0. Start it in the background, wait for the output file, then give the process a short grace period and stop it if it lingers. Processes of a stopped export can stay listed for a while: that is harmless.

## Limits

- **Offline only.** Never open app.diagrams.net, mcp.draw.io or a `url`-mode link, and don't convert Mermaid through the hosted service: those send the diagram to a third party and load Google Fonts.
- **Agents hand files over; they never write to Confluence.** The user attaches or syncs them.
- **Output goes outside repos** (the OS temp folder or a folder the user names) unless the user asks for it in the project.
- **Leave the app's files as they are.** Its data folder holds user settings: don't edit it.
