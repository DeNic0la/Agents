# Visualization-capable agents: alternatives and supplements to Visualize

Researched 2026-12-07. Facts carry a source link; **Inference** marks my own conclusion. Release dates come from the projects' GitHub release APIs read on that day.

## Summary

- **Fact:** Visualize builds one kind of output, an interactive offline HTML lesson. Its own skill says results for Jira, Confluence, chat or mail need "a static picture the target can show", and a quick sketch should be Mermaid or ASCII in the reply ([skill](../../preset/skills/visualize/SKILL.md)). Nothing in the preset produces that static picture as a file.
- **Inference:** the gap is a local renderer for diagram-as-code (SVG or PNG) plus, optionally, an editable diagram format. Nothing in the candidates replaces Visualize; the animation tools are alternatives only in the loosest sense and fail the setup's constraints (licence, staleness, cost).
- **Recommendation (detail below):**
  1. Add **Mermaid CLI** (`mmdc`) as an external tool: local, MIT, SVG/PNG/PDF, renders Mermaid blocks inside Markdown files.
  2. Add the **draw.io skill** only when someone needs a diagram people edit afterwards. Use its local-CLI mode, never the hosted server.
  3. Keep `data-visualization` and `build-dashboard` for numbers. Adopt no hosted MCP server on the locked-down laptop.

## Already in this setup

| Item | What it covers | Source |
|---|---|---|
| `visualize` skill + toolkit (pinned external tool) | Animated step-through HTML for mechanisms; agent-invoked; excludes tracker, wiki, chat, mail targets | [SKILL.md](../../preset/skills/visualize/SKILL.md), [tool file](../../preset/concepts/external-tools/visualize.md), [ADR 0010](../decisions/0010-third-party-skill-toolkits-are-pinned-external-tools.md) |
| `data-visualization` skill | Choose and build an honest, accessible chart in Python | README skills table |
| `build-dashboard` skill | Self-contained interactive HTML dashboard (KPIs, charts, filters) | README skills table |
| `pr` skill (`references/summary-views.md`) | Mermaid, call trees, ASCII for PR summaries | [pr/SKILL.md](../../preset/skills/pr/SKILL.md) |
| `system-design` skill | "Draw it (ASCII or Mermaid)" for high-level design | [system-design/SKILL.md](../../preset/skills/system-design/SKILL.md) |
| `brainstorming` Visual Companion | Mockups and diagrams as one local HTML file | `preset/skills/brainstorming/references/visual-companion.md` |
| `prototype`, `design` skills | Prototypes and design work (not diagram rendering) | `preset/skills/` |

**Fact:** no skill, tool file or concept in the preset renders Mermaid, Graphviz, D2 or PlantUML to an image file. Mermaid is only written as text for a target that renders it. **Inference:** that is the one real gap.

Context only, machine-local and Claude-only (not in the repo): a `dataviz` skill, the `frontend-design` plugin, a `web-artifacts-builder` skill, a claude.ai artifacts connector that publishes HTML pages, and a Claude Docs connector with charts. They cover chart styling, UI design and published pages; none is a local diagram renderer, and the two connectors send content to a hosted service.

## Candidates

Columns: **Role** A = alternative to Visualize, S = supplement (output Visualize lacks). **Render**: L = local, R = public or hosted service involved. **Port.**: works in Claude / Codex / Copilot.

| Name | Kind | Role | What it does | Licence | Latest release | Install | Render | Port. | Fit |
|---|---|---|---|---|---|---|---|---|---|
| [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli) | CLI | S | Mermaid to SVG/PNG/PDF; `-i file.md` replaces each Mermaid block with a rendered image | MIT | 12.2.0, 2026-11-02 ([API](https://api.github.com/repos/mermaid-js/mermaid-cli/releases/latest)) | `npm i -g` (use `pnpm add -g`), npx, Docker; needs a Chromium via Puppeteer | L | any shell agent | **High** |
| [D2](https://github.com/terrastruct/d2) | CLI | S | Declarative diagrams to SVG/PNG, good layouts | MPL-2.0 | v0.10.1, 2026-11-30 ([API](https://api.github.com/repos/terrastruct/d2/releases/latest)) | per-user MSI (16.5 MB, no admin) or `tar.gz`; all-users MSI needs admin ([install docs](https://d2lang.com/tour/install/)) | L; PNG needs no browser ([exports docs](https://d2lang.com/tour/exports/)) | any shell agent | Medium |
| [Graphviz](https://gitlab.com/graphviz/graphviz) | CLI | S | `dot` graphs to SVG/PNG; no browser | EPL-2.0 | 16.1.3, 2026-12-06 ([API](https://gitlab.com/api/v4/projects/graphviz%2Fgraphviz/releases?per_page=1)) | Windows: release ZIP "contains all tools and libraries", no installer ([download page](https://graphviz.org/download/), [16.1.3 assets](https://gitlab.com/api/v4/projects/graphviz%2Fgraphviz/releases?per_page=1)); the winget package is a machine-scope NSIS installer ([manifest](https://github.com/microsoft/winget-pkgs/blob/master/manifests/g/Graphviz/Graphviz/16.1.3/Graphviz.Graphviz.installer.yaml)) | L | any shell agent | Medium |
| [PlantUML](https://github.com/plantuml/plantuml) | CLI (Java) | S | UML and many diagram kinds | LGPL-3.0 in the repo; also ships under other licences | v1.2026.10, 2026-11-11 ([API](https://api.github.com/repos/plantuml/plantuml/releases/latest)) | jar + Java | L (Java needed) | any shell agent | Low: needs a JRE; Mermaid covers the common cases |
| [Kroki](https://docs.kroki.io/kroki/setup/install/) | Diagram gateway | S | ~28 diagram languages behind one HTTP API | MIT (docs say so) | v0.37.1, 2026-11-23 ([API](https://api.github.com/repos/yuzutech/kroki/releases/latest)) | Docker or JAR | **R if the public kroki.io is used**; L only self-hosted | HTTP | Avoid: self-host needs Docker |
| Structurizr CLI | CLI | S | C4 model as code | Apache-2.0 | v2025.11.09, 2025-11-09 ([API](https://api.github.com/repos/structurizr/cli/releases/latest)) | jar | L | any shell agent | Fails the one-year rule |
| [draw.io skill and MCP](https://github.com/jgraph/drawio-mcp) | Skill, MCP | S | Writes `.drawio`; PNG/SVG/PDF via the local draw.io Desktop CLI | Apache-2.0 | skill repo: no releases listed. **draw.io Desktop v32.8.0, 2026-12-03** ([API](https://api.github.com/repos/jgraph/drawio-desktop/releases/latest)) | skill for Claude Code, Codex CLI, Copilot CLI; or `npx @drawio/mcp`. Desktop: per-user MSI (152 MB) or portable ZIP (184 MB), no admin ([desktop README](https://github.com/jgraph/drawio-desktop)) | Skill: L except `url` mode (opens `app.diagrams.net`), and Mermaid conversion without Desktop (headless browser fetches draw.io scripts and Google Fonts). Hosted `mcp.draw.io`: **R** | Claude, Codex, Copilot | Medium (editable output) |
| [Excalidraw MCP](https://github.com/excalidraw/excalidraw-mcp) | MCP app | S | Hand-drawn diagrams streamed into the chat, fullscreen editing | MIT | v0.3.2, 2026-02-09 ([API](https://api.github.com/repos/excalidraw/excalidraw-mcp/releases)) | hosted `mcp.excalidraw.com` (recommended), or build from source with `--stdio` | **R** by default. Local build runs (`pnpm run build`, `node dist/index.js --stdio`), but its UI loads fonts from `esm.sh` and its `export_to_excalidraw` tool uploads to `json.excalidraw.com` ([server.ts](https://github.com/excalidraw/excalidraw-mcp/blob/main/src/server.ts)); no PNG/SVG export tool | MCP-Apps clients | Low: a chat widget, not a file; not fully local |
| [tldraw MCP app](https://tldraw.dev/blog/tldraw-mcp-app) | MCP app | S | Agent draws on an interactive canvas | SDK is "source available" with licence key; app licence unverified ([licence](https://tldraw.dev/legal/tldraw-license)) | not found | Cursor marketplace at launch | Unknown | Cursor first | Skip |
| [mcp-mermaid](https://github.com/hustcc/mcp-mermaid) | MCP | S | Renders Mermaid; `file` mode writes a PNG | MIT | 0.4.1, 2026-02-12 ([API](https://api.github.com/repos/hustcc/mcp-mermaid/releases/latest)) | `npx -y mcp-mermaid` | L in `file`, `svg`, `base64` modes; **R** in `svg_url` and `png_url` (mermaid.ink) | any MCP client | Low: a CLI call does the same without a server |
| [AntV mcp-server-chart](https://github.com/antvis/mcp-server-chart) | MCP | S | 25+ chart types | MIT | none listed | `npx -y @antv/mcp-server-chart` | **R by default** (AntV hosted endpoint); `VIS_REQUEST_SERVER` for a private one | any MCP client | Avoid |
| [Manim Community](https://github.com/ManimCommunity/manim) | Python lib | A (video) | Programmatic maths animation to MP4/GIF | MIT | v0.22.1, 2026-10-27 ([API](https://api.github.com/repos/ManimCommunity/manim/releases/latest)) | `uv tool`/uv add; needs ffmpeg, LaTeX | L | shell | Low: video does not embed in wikis or tickets either |
| [Remotion](https://github.com/remotion-dev/remotion) | JS lib | A (video) | React to MP4 | Company licence required above 3 people ([FAQ](https://www.remotion.dev/docs/license/faq)) | v4.0.548, 2026-11-30 ([API](https://api.github.com/repos/remotion-dev/remotion/releases/latest)) | pnpm | L | shell | Skip: licence |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | JS lib | A (video) | TS to animation | MIT | v3.17.2, 2024-12-14 ([API](https://api.github.com/repos/motion-canvas/motion-canvas/releases/latest)) | pnpm | L | shell | Skip: no release in two years |
| [Slidev](https://github.com/slidevjs/slidev) | Node CLI | S | Markdown slides, export to PDF/PNG | MIT | v53.2.1, 2026-11-29 ([API](https://api.github.com/repos/slidevjs/slidev/releases/latest)) | pnpm | L | shell | Low: only for decks |
| [Marp CLI](https://github.com/marp-team/marp-cli) | Node CLI | S | Markdown to PDF/PPTX/PNG | MIT | v4.5.1, 2026-09-06 ([API](https://api.github.com/repos/marp-team/marp-cli/releases/latest)) | pnpm | L | shell | Low: only for decks |
| [reveal.js](https://github.com/hakimel/reveal.js) | JS lib | S | HTML slide framework | MIT | 6.0.2, 2026-09-10 ([API](https://api.github.com/repos/hakimel/reveal.js/releases/latest)) | pnpm | L | shell | Skip: interactive HTML, like Visualize |
| [Vega-Lite](https://github.com/vega/vega-lite) | JS lib | S | Declarative data charts to SVG/PNG | BSD-3-Clause | v6.5.0, 2026-10-08 ([API](https://api.github.com/repos/vega/vega-lite/releases/latest)) | pnpm | L | shell | Low: `data-visualization` covers charts in Python |
| [Observable Plot](https://github.com/observablehq/plot) | JS lib | S | Data charts | ISC | 0.6.19, 2026-11-05 ([API](https://api.github.com/repos/observablehq/plot/releases/latest)) | pnpm | L | shell | Low: same reason |
| [Plotly](https://github.com/plotly/plotly.py) + [Kaleido](https://github.com/plotly/Kaleido) | Python libs | S | Interactive charts; static PNG/SVG/PDF via `fig.write_image()` | MIT (both, per PyPI) | plotly 7.2.0, 2026-11-24 ([API](https://api.github.com/repos/plotly/plotly.py/releases/latest)); kaleido 1.5.2, 2026-11-18 ([PyPI](https://pypi.org/pypi/kaleido/json)) | `uv add plotly kaleido` (`kaleido` extra, Python 3.10+) | L; **needs Chrome** since Kaleido 1.0, found on the system or via `kaleido_get_chrome` ([README](https://github.com/plotly/Kaleido/blob/master/src/py/README.md)) | shell | Low: `data-visualization` already charts in Python; add only for interactive HTML charts |
| Community Mermaid skills (for example [mermaid-render](https://skills.sh/chouheiwa/skill-mermaid-render/mermaid-render), [beautiful-mermaid](https://smithery.ai/skills/jscraik/beautiful-mermaid)) | Skills | S | Wrap `mmdc` or a similar renderer | not checked | not checked | skill registries | Mixed: one listing falls back to the Kroki API, another to an external API ([search](https://skills.sh/agents365-ai/mermaid-skill/creating-mermaid-diagrams)) | Claude-first | Do not adopt: write our own thin skill or a section instead |

Slidev PDF/PPTX/PNG export needs `playwright-chromium` ([guide](https://sli.dev/guide/exporting)); Marp CLI needs Chrome, Edge or Firefox for PDF, PPTX and images ([README](https://github.com/marp-team/marp-cli)). Licences are the SPDX identifiers the GitHub and GitLab project APIs reported on 2026-12-07 (`license.spdx_id`); confirm them in `dependency-vetting` before installing anything.

**Fact:** I found no official Anthropic plugin for diagrams and nothing equivalent in OpenAI or GitHub documentation ([search results](https://skills.sh/chouheiwa/skill-mermaid-render/mermaid-render) list only community skills, whose release dates are mostly not shown). **Inference:** treat community diagram skills as unaudited code under [ADR 0010](../decisions/0010-third-party-skill-toolkits-are-pinned-external-tools.md): learn from them, write our own.

Codex and Copilot both run local stdio MCP servers ([Codex](https://learn.chatgpt.com/docs/extend/mcp?surface=cli), [Copilot](https://docs.github.com/en/copilot/how-tos/provide-context/use-mcp/extend-copilot-chat-with-mcp)). The draw.io repository lists skills for Claude Code, Codex CLI and Copilot CLI ([README](https://github.com/jgraph/drawio-mcp)). A CLI plus a skill is the portable route, because it needs no per-tool MCP setup.

## Recommendation

The choice between whole bundles, with install footprint, privacy and update cost per bundle, is in [2026-12-07-visualization-toolsets.md](2026-12-07-visualization-toolsets.md). The list below is the single-item view.

**Principle (inference):** a CLI the agent calls from the shell beats an MCP server for this setup. It is tool-neutral, spends no context on tool schemas, installs in user space and keeps content on the machine. MCP servers matter only for interactive canvases, and those are all hosted or build-from-source.

### What to adopt

1. **Mermaid CLI as an external tool file** (`preset/concepts/external-tools/mermaid-cli.md`, as [adding-a-tool.md](../../preset/concepts/external-tools/adding-a-tool.md) describes).
   - Why: closes the one real gap, a static, locally rendered SVG or PNG; Markdown-embedded Mermaid is also what GitHub-hosted targets show natively.
   - Reuse the Chrome that Visualize already needs: Mermaid CLI documents a `puppeteer-config.json` and a guide for an already-installed Chromium ([README](https://github.com/mermaid-js/mermaid-cli)). Set `PUPPETEER_EXECUTABLE_PATH` or that config rather than downloading a second browser.
   - Install with `pnpm add -g @mermaid-js/mermaid-cli`, after the user's yes. Check that pnpm's build-script approval does not block Puppeteer's download step (open question).
   - Pin a version, as ADR 0010 does for Visualize.
2. **Extend existing skills, not a new one.** Add one line to `pr`, `system-design` and `documentation`: when the target cannot render Mermaid (Jira, a chat, a mail), render the block to PNG with the tool and attach the image. A new skill would add routing cost for one command.
3. **draw.io skill, later and only on demand.** Take it when users need to hand-edit a diagram. Allow the `.drawio` file plus local Desktop CLI export only. Forbid `url` mode and the hosted server on the work laptop. Vet it under ADR 0010 first; it needs the draw.io Desktop app for image export; the per-user MSI or portable ZIP needs no admin rights.

### What not to adopt

- Any hosted MCP server for confidential content: draw.io hosted, Excalidraw hosted, tldraw hosted, AntV default endpoint, mermaid.ink URL modes, public Kroki. The first four send the content to a third party by design; the AntV README says its default endpoint is a hosted service ([README](https://github.com/antvis/mcp-server-chart)).
- Video tools (Remotion for its licence, Motion Canvas for being stale, Manim for the ffmpeg and LaTeX weight). **Inference:** Visualize already covers "animate a mechanism", and video fits no tracker either.
- Slide tools, Vega-Lite and Observable Plot: other skills or the connectors on the machine cover them; revisit if a task needs them.

### Decision table for agents

| The user wants | Output | Use |
|---|---|---|
| A quick sketch inside the reply | Mermaid or ASCII text | write it in the reply; no tool |
| A diagram for a Jira ticket, Confluence page, chat or mail | PNG (or SVG where accepted) | Mermaid CLI, local render, attach the file |
| A diagram in a Markdown file for a repo or PR | Mermaid block | write the block; render only if the target can't |
| A diagram people will edit | `.drawio` | draw.io skill, local export (after vetting) |
| A layered architecture drawing Mermaid lays out badly | SVG/PNG | Graphviz or D2, one-off, after a yes |
| How something works, step by step, to explore | interactive HTML | `visualize` |
| Numbers, trends, a KPI view | chart or dashboard | `data-visualization`, `build-dashboard` |
| Confidential content, any of the above | local files only | local renderers only; no hosted MCP, no web lookup |

**Cost rule:** diagrams are one command, no subagents. Only `visualize` spawns verifiers.

## Open questions

- Does the pnpm global install of Mermaid CLI run on the locked-down laptop (Puppeteer download, build-script approval, Chrome path)? Needs a test there.
- tldraw's MCP app: licence, hosting and clients are unclear in the sources I could read. Still open.
- Still untested on the work laptop: whether Graphviz's ZIP runs there when unpacked into the user profile (security software may block unsigned binaries), and whether the draw.io Desktop CLI export works headless from that per-user install.

Settled on 2026-12-07 (the sources are in the Candidates table):

- **D2, admin:** no. A per-user MSI exists since v0.10.0; the all-users MSI needs admin. The install page names no winget, scoop or zip route for x64 and gives no `go install` command.
- **D2, PNG:** needs no browser per the current docs. **Correction:** the earlier remark that D2 uses Playwright for PNG is not supported by the docs (they contrast D2 with Mermaid's headless browser). Older D2 versions may differ; I did not check.
- **Graphviz:** the Windows ZIP needs no installer (inference: no admin). winget installs machine scope. Scoop is not mentioned on the download page.
- **draw.io Desktop:** v32.8.0, 2026-12-03. The `.msi` is per-user without admin; the `.exe` is per-machine with admin; a portable ZIP exists. PNG/SVG/PDF export from the draw.io skill needs the Desktop CLI; `.drawio` files alone do not.
- **Plotly:** MIT; plotly 7.2.0 and kaleido 1.5.2. Static export needs Chrome (found on the system or installed by `kaleido_get_chrome`).
- **Excalidraw MCP:** MIT; buildable and runnable locally over stdio, but not fully local (fonts from `esm.sh`, share upload to `json.excalidraw.com`) and no file export tool beyond that upload. **Inference:** unsuitable for content that must stay local unless the fonts are self-hosted and the share tool is never used.

## Sources

Project pages and release APIs are linked in the Candidates table. Further:

- [Visualize skill](../../preset/skills/visualize/SKILL.md), [tool file](../../preset/concepts/external-tools/visualize.md), [external-tools concept](../../preset/concepts/external-tools/CONCEPT.md), [ADR 0010](../decisions/0010-third-party-skill-toolkits-are-pinned-external-tools.md)
- [Mermaid CLI README](https://github.com/mermaid-js/mermaid-cli), [draw.io MCP README](https://github.com/jgraph/drawio-mcp), [Excalidraw MCP README](https://github.com/excalidraw/excalidraw-mcp), [AntV chart MCP README](https://github.com/antvis/mcp-server-chart), [mcp-mermaid README](https://github.com/hustcc/mcp-mermaid)
- [Kroki install docs](https://docs.kroki.io/kroki/setup/install/), [Remotion licence FAQ](https://www.remotion.dev/docs/license/faq), [tldraw MCP app post](https://tldraw.dev/blog/tldraw-mcp-app), [tldraw licence](https://tldraw.dev/legal/tldraw-license)
- [Codex MCP docs](https://learn.chatgpt.com/docs/extend/mcp?surface=cli), [Copilot MCP docs](https://docs.github.com/en/copilot/how-tos/provide-context/use-mcp/extend-copilot-chat-with-mcp)
