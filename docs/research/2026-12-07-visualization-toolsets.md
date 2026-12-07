# Visualization toolsets: options to choose between

> **Decision:** [0012](../decisions/0012-visualization-toolset.md) chose from these options: Mermaid by default, draw.io only for Confluence, Graphviz and D2 as on-demand references, Slidev as the `slides` skill, Plotly through a reference, and Excalidraw as an on-demand MCP server after the user confirms.

Written 2026-12-07 from [the visualization research](2026-12-07-visualization-agents.md); every item's facts and sources are in its Candidates table and "Settled" list, linked below only where a claim needs them. **Inference** marks my own reasoning. Sizes are release asset sizes read from the GitHub releases API.

**Baseline being adopted in a parallel pull request:** Mermaid CLI as an external tool plus a new agent-invoked `diagrams` skill. It sits on the existing `visualize` and `data-visualization` skills. Mermaid CLI needs a Chromium via Puppeteer and can reuse the Chrome Visualize already needs ([research](2026-12-07-visualization-agents.md#what-to-adopt)).

**Layers:** skill = text in `preset/skills/`; external tool = a file in `preset/concepts/external-tools/` for a program installed after the user's yes ([ADR 0010](../decisions/0010-third-party-skill-toolkits-are-pinned-external-tools.md)); plugin = Claude-only; MCP = a server process per tool.

**Updating, [ADR 0011](../decisions/0011-external-tools-update-themselves.md):** every external tool file carries an `Update:` line; `agents update-tools` runs it for installed tools only, a Claude SessionStart hook triggers it daily, a weekly workflow watches pinned items. ADR 0011 defines Update recipes only for Python tools (`uv tool upgrade`), Store apps and the pinned toolkit; **inference:** a pnpm, MSI or ZIP tool needs a new recipe, which is a small design decision per tool.

## The toolsets

### A. Baseline

- **Components:** Mermaid CLI (external tool), `diagrams` (skill), `visualize` (skill plus pinned toolkit), `data-visualization` and `build-dashboard` (skills).
- **Outputs added:** SVG/PNG/PDF from Mermaid, locally; nothing else beyond today's HTML lessons and charts.
- **Footprint:** pnpm and a Chromium already needed by Visualize; no admin rights; user-space `pnpm add -g`.
- **Privacy:** fully local if `mmdc` is used and no hosted renderer; avoid mermaid.ink URL modes ([research](2026-12-07-visualization-agents.md)).
- **Portability:** shell CLI plus a skill: works in Claude, Codex and Copilot.
- **Effort:** already in flight; decide only the pin and the Update recipe.
- **Update (0011):** a new npm recipe, pinned in the tool file. **Budget:** one command per diagram, no subagents.
- **Risks:** Puppeteer's browser download under pnpm's build-script approval is untested on the work laptop (open question in the research).

### B. Baseline + editable diagrams (draw.io local)

- **Components:** A plus the draw.io skill (skill from the [jgraph repo](https://github.com/jgraph/drawio-mcp), vetted and written as our own thin skill per ADR 0010) and draw.io Desktop (external tool).
- **Outputs added:** `.drawio` files people edit; PNG/SVG/PDF with the diagram embedded so it stays editable ([README](https://github.com/jgraph/drawio-mcp)).
- **Footprint:** Desktop v32.8.0: per-user `.msi` 152 MB or portable ZIP 184 MB, no admin; the `.exe` installer is per-machine and needs admin ([desktop README](https://github.com/jgraph/drawio-desktop), [release](https://api.github.com/repos/jgraph/drawio-desktop/releases/latest)).
- **Privacy:** local if `url` mode, hosted `mcp.draw.io` and Mermaid conversion without Desktop are forbidden (those reach `app.diagrams.net`, `mcp.draw.io`, Google Fonts). Desktop itself only checks github.com for updates and can turn that off with `DRAWIO_DISABLE_UPDATE=true`.
- **Portability:** the repo lists skills for Claude Code, Codex CLI and Copilot CLI; a skill using the Desktop CLI is shell-only.
- **Effort:** one skill (router entry, README row, both adapters if tailored), one tool file, one decision: which skill rules forbid the hosted modes.
- **Update (0011):** MSI and ZIP builds do not self-update, they only notify ([desktop README](https://github.com/jgraph/drawio-desktop)); a recipe has to fetch the MSI, which is large and per-user.
- **Budget:** low. **Risks:** 150-180 MB for an occasional need; the headless CLI export on the locked-down laptop is untested.

### C. Baseline + heavy-layout renderer (D2 or Graphviz)

- **Components:** A plus one external tool and a section in `diagrams` (not a new skill). Choose one: D2 for readable declarative syntax and good layouts; Graphviz `dot` for graphs with thousands of nodes and wide tool support.
- **Outputs added:** SVG/PNG with layouts Mermaid does badly; D2 also PDF (built from PNG, [exports docs](https://d2lang.com/tour/exports/)).
- **Footprint:** D2 v0.10.1 per-user MSI 16.5 MB, no admin, no browser for PNG ([install](https://d2lang.com/tour/install/)). Graphviz 16.1.3 ZIP, no installer (**inference:** no admin; sizes not shown), winget is machine scope ([manifest](https://github.com/microsoft/winget-pkgs/blob/master/manifests/g/Graphviz/Graphviz/16.1.3/Graphviz.Graphviz.installer.yaml)).
- **Privacy:** fully local; no network at render time (**inference** from the docs; not tested).
- **Portability:** shell CLI, so any agent.
- **Effort:** one tool file and one section; the MSI route needs a recipe. **Update (0011):** MSI or ZIP, new recipe.
- **Budget:** one command. **Risks:** a second syntax for agents to choose from; MPL-2.0 (D2) and EPL-2.0 (Graphviz) licences ok for use as CLIs; Graphviz ZIP behaviour on a managed laptop is untested.

### D. Interactive canvas (Excalidraw or tldraw MCP, built locally)

- **Components:** MCP server built from source, plus a skill saying when to open it.
- **Outputs added:** hand-drawn diagrams edited live in a chat widget. No file export: the only export tool uploads to `json.excalidraw.com`.
- **Footprint:** pnpm build from [source](https://github.com/excalidraw/excalidraw-mcp), stdio run; Claude Desktop or another MCP-Apps client.
- **Privacy:** not fully local. The UI loads fonts from `esm.sh` and the export tool posts to the hosted service ([server.ts](https://github.com/excalidraw/excalidraw-mcp/blob/main/src/server.ts)). tldraw's MCP app has an unclear licence and hosting ([research](2026-12-07-visualization-agents.md#open-questions)).
- **Portability:** MCP-Apps clients only; **inference:** Codex and Copilot show no canvas.
- **Effort:** high: a build step, a per-tool MCP config in `tools/<tool>/`, no recipe for a built-from-source tool.
- **Update (0011):** pin a commit, rebuild per bump; fits the pinned toolkit pattern. **Budget:** MCP schemas cost context every session. **Risks:** v0.3.2, last release 2026-02-09; leaks if the share tool is used.

### E. Explainer media (decks and animation)

- **Components:** Slidev or Marp CLI for decks, Manim for maths video; each an external tool plus a skill.
- **Outputs added:** PDF/PPTX/PNG slides; MP4/GIF.
- **Footprint:** Slidev export needs `playwright-chromium` ([guide](https://sli.dev/guide/exporting)); Marp needs Chrome, Edge or Firefox for PDF, PPTX, images, and ships standalone binaries ([README](https://github.com/marp-team/marp-cli)); Manim needs ffmpeg and LaTeX. No admin for Slidev or Marp; LaTeX usually needs one (**inference**).
- **Privacy:** local. **Portability:** shell CLIs.
- **Effort:** two to three tools and a skill each; overlaps `visualize` and the `pptx` skill on the machine. **Update (0011):** pnpm or uv recipes; Manim under `uv tool upgrade`.
- **Budget:** video renders cost CPU, not tokens. **Risks:** low use; none embeds in Jira or a wiki.

### Plotly, a side option for A to C

Plotly 7.2.0 and Kaleido 1.5.2, both MIT: static export needs Chrome ([Kaleido README](https://github.com/plotly/Kaleido/blob/master/src/py/README.md)). `uv add` in a project, no admin. **Inference:** adopt only when interactive HTML charts matter; `data-visualization` covers the rest.

## Comparison

Scale: low, mid, high. Admin = needed on Windows.

| | A | B | C | D | E |
|---|---|---|---|---|---|
| New outputs | PNG/SVG | + `.drawio` | + better layouts | live canvas | decks, video |
| Disk added | Chromium (shared) | +150-180 MB | +16 MB (D2) | build tree | 100s of MB |
| Admin | no | no (MSI/ZIP) | no (D2 MSI, Graphviz ZIP) | no | maybe (LaTeX) |
| Local only | yes | yes with rules | yes | **no** | yes |
| Claude / Codex / Copilot | all | all | all | Claude-class only | all |
| Adoption effort | in flight | mid | low | high | high |
| 0011 fit | new recipe | new recipe, no self-update | new recipe | pin and rebuild | mixed |
| Budget | low | low | low | mid (schemas) | low |

## Recommendation by scenario

- **Work laptop (content must stay local, no admin):** A, plus C with D2's per-user MSI when a layered drawing is needed. Take B only when users must hand-edit diagrams; use the `.msi` or ZIP. Skip D and E.
- **Personal machine:** A+C+B. Add E (Marp or Slidev) for the deck task you have; consider D only for brainstorming, and only if the hosted fonts and share upload do not matter.
- **Sharing with colleagues:** A only. Mermaid renders natively on GitHub, so a Markdown block needs no tool at all; PNGs go to Jira and chat. Anything colleagues must install, or that sends data out, belongs in an opt-in tool file, not the shared default.

## How agents choose (recommended set: A + C + B)

| The user wants | Use | Why |
|---|---|---|
| A sketch in the reply | Mermaid or ASCII text | no tool |
| A diagram for Jira, chat, mail | `diagrams` then `mmdc` to PNG | target cannot render Mermaid |
| A diagram in a Markdown file or PR | Mermaid block | target renders it |
| A dense architecture or large graph | D2 or Graphviz, one-off | Mermaid lays out badly |
| A diagram others will edit | draw.io skill, local export | `.drawio` stays editable |
| A step-through explanation | `visualize` | interactive HTML |
| Numbers and trends | `data-visualization`, `build-dashboard` | charts |
| Confidential content | local renderers only | no hosted MCP, no `url` mode |

## Still unverified

- Mermaid CLI, Graphviz ZIP and the draw.io CLI on the work laptop (security software, proxy, Puppeteer download).
- Graphviz ZIP size and whether it needs admin: the download page says nothing about scope.
- D2's browser-free PNG holds for v0.10.1 per the current docs; older versions untested.
