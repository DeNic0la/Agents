# Visualization toolset

The owner's request (2026-12-07): integrate a visualization toolset for agents, built on [the toolsets options](../research/2026-12-07-visualization-toolsets.md) and [the research](../research/2026-12-07-visualization-agents.md). This spec is the input for that build.

## Routing rules (the owner's words, binding)

1. **Default is Mermaid.** If the user hasn't explicitly asked for a visualization (or a synonym: visualize, animate, show visually), agents always prefer Mermaid diagrams: Mermaid text in a reply or Markdown, rendered to PNG with Mermaid CLI only when the target can't render Mermaid.
2. **draw.io only for Confluence.** draw.io diagrams are used when exporting or syncing to a Confluence page, and for nothing else.
3. **Slides use Slidev.**
4. **Charts choose themselves.** For charts and other data visualizations, agents pick the adequate tool on their own: `data-visualization` (static Python charts), Plotly with Kaleido (interactive HTML charts, or when hover and zoom matter), `build-dashboard` (KPIs, filters, a table).
5. **Brainstorming and system design can use every visualization tool.** The `brainstorming` and `system-design` skills point to the full routing table.
6. **On demand.** draw.io, Graphviz, D2 and Slidev instructions load only when needed.
7. **Excalidraw needs a confirmed request.** It is used only when the user asks for it. An agent may suggest it, and the user must confirm before it is registered or used. Its MCP schema is not loaded otherwise.
8. **Baseline.** Mermaid CLI, `diagrams`, `visualize`, `data-visualization` and `build-dashboard` stay, and the hub links to every in-depth tool and its instructions.

## Shape

- **The hub.** `preset/skills/diagrams/SKILL.md` holds the routing table and both prohibitions (draw.io only for Confluence; Excalidraw only after the user confirms). Agents decide before reading any on-demand file, so the rules must be in the hub.
- **On demand means reference files, not new skills.** Every agent-invoked skill's description loads into each Codex and Copilot session, and name-only listing works only in Claude. So draw.io, Graphviz and D2 are `references/` files under `diagrams`, and Plotly is a reference under `data-visualization`. Slidev is the one new skill (`slides`), because its trigger is distinct.
- **External tools.** draw.io Desktop, Graphviz, D2, Slidev and the Excalidraw MCP server each get a tool file in `preset/concepts/external-tools/`, with `Check:` and `Update:` lines that `agents update-tools` can run.
  - An `Update:` line runs unattended: it must do nothing when the tool is current, never ask for elevation, and never re-download a large installer. `Update: none (...)` is allowed.
  - `Check:` must run in bash; draw.io isn't on PATH.
- **Plotly and Kaleido** are a per-project library, so they get no tool file. Use `uv run --with plotly==7.2.0 --with kaleido==1.5.2` for one-off scripts, or `uv add` in a project. Export HTML with the script embedded (`include_plotlyjs=True`, never `'cdn'` for offline or confidential use), and do static export through Kaleido with the installed Chrome, never `kaleido.get_chrome()`.

## Components (one owner each)

| Unit | Owns (new files only) | Installs and verifies here |
|---|---|---|
| draw.io | `external-tools/drawio.md`, `skills/diagrams/references/drawio-confluence.md` | draw.io Desktop from github.com/jgraph/drawio-desktop releases, per-user `.msi` (~152 MB) or portable ZIP (~184 MB), no admin, `DRAWIO_DISABLE_UPDATE=true`. Verify a CLI export of a `.drawio` file to PNG with the diagram embedded, and to SVG. Offline first: never app.diagrams.net, mcp.draw.io or `url` mode. The output for Confluence is a `.drawio` file plus an editable PNG for the Confluence draw.io macro. Agents hand files over and never write to Confluence. |
| Graphviz + D2 | `external-tools/graphviz.md`, `external-tools/d2.md`, `skills/diagrams/references/graphviz.md`, `skills/diagrams/references/d2.md` | **Graphviz:** the official Windows ZIP into `~/.agents/tools/graphviz`. **D2:** from github.com/d2lang/d2 (MPL-2.0), the per-user MSI (~16.5 MB) or the release ZIP; the TALA layout is proprietary, so don't use it. Verify `dot -Tpng` and `d2 in.d2 out.png`, and check whether D2's PNG export needs a browser. |
| Excalidraw | `external-tools/excalidraw-mcp.md`, and registration notes per tool under `tools/<tool>/` | Clone github.com/excalidraw/excalidraw-mcp at a pinned commit into `~/.agents/tools/excalidraw-mcp`, then `pnpm install --frozen-lockfile` and build. Verify that the stdio server starts. Leave it **unregistered**. Find out where `claude mcp add` writes for each scope (it must not dirty the linked settings or drop a file into a project), whether a server added mid-session works, and whether the Claude Code terminal shows a canvas at all. Take the name of the tool that uploads to json.excalidraw.com from the source at the pin, for a permission deny rule. |
| Slidev | `external-tools/slidev.md`, `skills/slides/SKILL.md`, `skills/slides/references/addons.md` | `@slidev/cli` with pnpm. Export through the installed Chrome (`--executable-path`), not a downloaded playwright-chromium. Fonts offline (no Google Fonts for confidential decks). Pick a few addons from https://sli.dev/resources/addon-gallery, vetted (maintained, licence, no CDN or network at runtime). Verify building and exporting a test deck in the temp folder. |
| Plotly | `skills/data-visualization/references/plotly.md` | Verify offline HTML with the embedded script, and a PNG through Kaleido with the installed Chrome, in a temp folder. |
| Integrator | **Every shared file:**<br>- the hub and its description;<br>- the `data-visualization`, `brainstorming` and `system-design` pointers;<br>- the external-tools `CONCEPT.md` table and its supporting files;<br>- the router row for `slides`, the README skills and external-tools rows, `REQUIREMENTS.md` K12;<br>- `"slides": "name-only"` in every Claude `skillOverrides`;<br>- a Claude permission deny rule for Excalidraw's upload tool in both Claude settings;<br>- a `cloud/pin-watch.js` entry for the Excalidraw pin, or a line saying it isn't watched;<br>- `docs/decisions/0012-visualization-toolset.md`;<br>- a decision note at the top of the toolsets research file;<br>- `docs/model.md`, if the MCP server layer changes the model. | Runs:<br>- `bin/agents check`;<br>- `node --test "tests/*.test.js"`;<br>- smoke tests, if `bin/`, `lib/` or the installers change. |

## Decision 0012 covers

The routing defaults above, loading on demand (reference files, not skills), MCP servers as an on-demand layer that is registered only after the user confirms, and Excalidraw adopted although it isn't fully local. Its guardrails: no confidential content; the upload tool is denied by a permission rule; its fonts load from esm.sh. It also covers draw.io limited to Confluence, and D2 without TALA.

## Rules for every unit

- **Hygiene:** no absolute local paths, user, company or customer names. Paths in docs are `$HOME`-relative.
- **Installs:** official sources only, user space only. Stop and report on an elevation prompt, a policy block, an unexpected browser download, or a source that isn't official.
- **Vetting:** run `dependency-vetting` before each install, and note the result in the tool file's PR section.
- **Format:** tool files follow `adding-a-tool.md` (under about 80 lines). Reference files are loaded on demand and stay short. Everything under `preset/` follows the writing-for-agents skill and stays tool-neutral.
