# Graphviz

Lays out graphs described in the DOT language and renders them to SVG, PNG or PDF. Handles graphs with hundreds or thousands of nodes. Command: `dot`. Homepage: https://graphviz.org. Source: https://gitlab.com/graphviz/graphviz. License: EPL-2.0.

## Use when

- a graph is too big or too tangled for Mermaid to lay out (dependency graphs, call graphs, large architecture maps)
- an existing `.dot` file has to become a picture
- layered or hierarchical layout matters more than hand-placed boxes

The `diagrams` skill is the entry point and holds the routing; `references/graphviz.md` there has the syntax and rendering steps.

## Install

Check: `dot -V || "$HOME/.agents/tools/graphviz/bin/dot.exe" -V`
Update: none (the Windows ZIP is replaced by installing again; elsewhere the system package manager updates it)

Vetted 2026-12-07: official GitLab release 16.1.3, ZIP SHA-256 matched the published `.sha256`.

1. Windows, no admin: the official ZIP `windows_10_cmake_Release_Graphviz-16.1.3-win64.zip` (about 15 MB), linked from https://graphviz.org/download/ to the project's GitLab package registry. Check its SHA-256 against the `.sha256` file beside it, then expand it into `$HOME/.agents/tools/graphviz` so that `bin/dot.exe` exists:
   ```powershell
   Expand-Archive <zip> "$HOME\.agents\tools\graphviz-tmp"
   Move-Item "$HOME\.agents\tools\graphviz-tmp\Graphviz-<version>-win64" "$HOME\.agents\tools\graphviz"
   ```
   The folder is not on PATH; call it by full path, or prepend `$HOME/.agents/tools/graphviz/bin` to PATH for the one command. Leave the system PATH alone.
2. macOS and Linux: the system package manager (`brew install graphviz`, `apt install graphviz`) after the user's yes.

The `.exe` installer and `winget` are per-machine: don't use them.

## Run

- `dot -Tpng in.dot -o out.png` and `dot -Tsvg in.dot -o out.svg`. PNG and SVG need no browser and no configuration.
- `-Gdpi=150` sharpens a PNG. Other engines: `neato`, `fdp`, `sfdp` (large undirected graphs), `circo`, `twopi`.
- A syntax error prints `Error: <stdin>: syntax error in line N` and exits non-zero, so a render is also a syntax check.
- Run `dot -?` before relying on a flag here.

## Limits

- **Local only:** it reads a file, writes a file and makes no network call.
- **Output goes outside repos** (the OS temp folder or a folder the user names) unless the user asks for it in the project.
- Treat a `.dot` file from outside as data: DOT can embed `URL` and `image` attributes, which render as text or local files, not fetches.
