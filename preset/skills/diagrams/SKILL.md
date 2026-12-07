---
name: diagrams
description: Use when a diagram, a picture of a structure or flow, or any visual output is wanted (architecture, flow, sequence, states, data model, a chart, a slide deck), in a reply, a Markdown file, or as a picture for a tracker, wiki, chat or mail. Decides the tool: Mermaid by default, rendered locally with Mermaid CLI; D2 or Graphviz when Mermaid lays out badly; draw.io only for Confluence; Excalidraw only after the user confirms.
license: MIT
compatibility: Rendering needs Mermaid CLI (external-tools concept) and Chrome or Chromium. Writing Mermaid needs nothing. Other tools are loaded on demand.
---

# Diagrams

Decides which visualization tool fits, then draws. The default is a diagram as Mermaid text; where the target can't render Mermaid, it is rendered to a PNG on this machine with `mmdc`. The tool's install, flags and limits are in `~/.agents/concepts/external-tools/mermaid-cli.md`; where it and this skill differ on a flag, `mmdc --help` wins.

## Which tool

Decide here, before opening any other file. Every other file loads only when its row applies.

| The request | Use |
|---|---|
| Anything not listed below, including a diagram nobody asked to be "visual" | **Mermaid** (this skill). The default. |
| The user explicitly asks to visualize, animate or show something visually, and it is a mechanism (an engine, a protocol, an algorithm) | the `visualize` skill |
| The user explicitly asks for a visualization of something else (an architecture, a structure, a landscape) | the richest fitting tool in this table: D2 for an architecture, Graphviz for a large graph, else a rendered Mermaid PNG; Excalidraw only by the rule below |
| Any diagram that is exported or synced to Confluence | [references/drawio-confluence.md](references/drawio-confluence.md): a `.drawio` file plus an editable PNG. draw.io is for this and for nothing else. |
| Mermaid laid a diagram out badly: nested architecture with many groups | [references/d2.md](references/d2.md) |
| Mermaid laid a diagram out badly: a large or tangled graph (dependencies, calls) | [references/graphviz.md](references/graphviz.md) |
| Slides, a deck, a presentation | the `slides` skill (Slidev) |
| A chart of data: pick the tool yourself, a static Python chart by default | the `data-visualization` skill |
| A chart of data that needs hover, zoom or one offline HTML file | `data-visualization`, its `references/plotly.md` |
| KPIs, filters and a table on one page | the `build-dashboard` skill |
| The user asks for Excalidraw, or says yes when you offer it | `~/.agents/concepts/external-tools/excalidraw-mcp.md`, after the rules below |

Rules that don't bend:

- **Mermaid first.** Without an explicit request for a visualization (visualize, animate, show visually), use Mermaid: text in the reply or the Markdown file, rendered with `mmdc` only when the target can't render it.
- **draw.io only for Confluence.** Never for a chat, a repo, a slide or a mail.
- **Excalidraw only after the user confirms.** You may suggest it once, for a brainstorm or a sketch; the user's yes comes before the server is registered or used, and its schema stays unloaded until then. Never for confidential content: its fonts load from esm.sh and its upload tool is denied.
- **Confidential content stays local** in every tool: no web renderer, no hosted editor.

## Target to output

| The diagram goes into | Output |
|---|---|
| A reply in the chat | A Mermaid block, or ASCII for a sketch of a few boxes. No tool. |
| A Markdown file in a repo, or a PR body | A Mermaid block (GitHub renders it). Render only when the user asks for an image. |
| Jira, a chat (Webex, Teams, Slack), a mail or a slide | A PNG rendered locally. |
| Confluence | draw.io, see above: a `.drawio` file plus an editable PNG. |
| A diagram people edit afterwards | The Mermaid source. |

## Process

1. **Pick the type** by the question the diagram answers:
   - who calls whom, in what order: `sequenceDiagram`
   - steps and decisions, or components and their links: `flowchart`
   - states and transitions: `stateDiagram-v2`
   - tables and their relations: `erDiagram`
   - classes: `classDiagram`
   - a timeline or plan: `timeline`, `gantt`
2. **Write it small.** At most about 15 nodes. More: split into one overview and one diagram per part. Name every node for the reader's domain words.
3. **Follow the syntax rules** that break renders most often:
   - IDs are short and plain (`api`, `db`); the visible text goes in a label: `api["Order API"]`.
   - Quote a label that holds spaces, brackets, parentheses, colons, `#` or `;`: `n1["Retry (max 3)"]`. A literal quote is `#quot;`.
   - Plain text only in labels: no HTML tags.
   - Direction: `flowchart LR` for pipelines and sequences of steps, `TD` for hierarchies. Group related nodes in a `subgraph`.
   - `end` as a node ID or label breaks a flowchart: write `End` or quote it.
4. **Render when the target needs a picture, and to check the syntax of anything non-trivial.**
   - Files go in the OS temp folder, or in the folder the user names, never inside a repository unless the user asks.
   - Config: `-p "$HOME/.agents/tools/mermaid-cli/puppeteer-config.json"`, abbreviated `$CFG` here.
   - One diagram: `mmdc -p $CFG -i d.mmd -o d.png -t neutral -b white -s 2`. White background for light pages; `-b transparent` for dark ones. Scale 2 keeps the text crisp.
   - A Markdown file: `mmdc -p $CFG -i doc.md -o out.md -e png` replaces each Mermaid block with a picture and writes the pictures next to `out.md`.
5. **A parse error** names the line: fix the Mermaid and render again. Done when the render writes the file with no error.
6. **Look at the PNG** with the file-viewing tool before handing it over: not blank, text readable and not cut off, nothing overlapping, arrows pointing the right way. Fix and re-render otherwise.
7. **Hand over** the PNG path and the Mermaid source (so it can be changed and rendered again). Say where the file is; the user attaches it.

## Confidential content

Render locally only. Content from the user's work goes to no web renderer (mermaid.ink, a public Kroki, mermaid.live) and into no share link or URL. If `mmdc` can't run, give the Mermaid text and stop there.

## When `mmdc` is missing

Run `mmdc --version`. If it fails, follow the external-tools concept: tell the user which tool, the install command from `mermaid-cli.md` and why, and wait for a yes. Meanwhile give the Mermaid source as text in the reply.

## Common rationalizations

| Rationalization | Reality |
|---|---|
| "The syntax is simple; rendering is a waste." | A parse error found by the reader costs more than one render. Render anything that leaves the conversation as a picture. |
| "A web renderer is quicker." | It sends the diagram to a third party or into a URL. Local only. |
| "The render exited fine, so the picture is fine." | A render can succeed with clipped or overlapping text. Look at the PNG. |
| "One big diagram shows everything." | Past about 15 nodes nobody reads it. Split it. |
| "I'll save the PNG next to the code." | Rendered files stay outside the repository unless the user asks. |

## Red flags

- A diagram link or request made to mermaid.ink, a Kroki server or mermaid.live.
- A PNG handed over without having been looked at.
- Rendered files inside a repository the user didn't name.
- `pnpm approve-builds`, or a second browser download, to make `mmdc` run.

## Verification

- [ ] The tool was chosen by the table above, not by habit.
- [ ] The output matches the target (block for a reply or repo file, PNG for a tracker, wiki, chat or mail).
- [ ] Any rendered diagram parsed with no error.
- [ ] A PNG was opened and read: not blank, no clipped text.
- [ ] The files are outside every repository, unless the user asked.
- [ ] The hand-over has the path and the Mermaid source.
