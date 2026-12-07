---
name: diagrams
description: Use when a diagram should be drawn (architecture, flow, sequence, states, data model), in a reply, a Markdown file, or as a picture for a tracker, wiki, chat or mail. Writes Mermaid and renders it locally with Mermaid CLI. Not for animated explanations (`visualize`) or charts of data (`data-visualization`).
license: MIT
compatibility: Rendering needs Mermaid CLI (external-tools concept) and Chrome or Chromium. Writing Mermaid needs nothing.
---

# Diagrams

Draws a diagram as Mermaid text and, where the target can't render Mermaid, renders it to a PNG on this machine with `mmdc`. The tool's install, flags and limits are in `~/.agents/concepts/external-tools/mermaid-cli.md`; where it and this skill differ on a flag, `mmdc --help` wins.

## Target to output

| The diagram goes into | Output |
|---|---|
| A reply in the chat | A Mermaid block, or ASCII for a sketch of a few boxes. No tool. |
| A Markdown file in a repo, or a PR body | A Mermaid block (GitHub renders it). Render only when the user asks for an image. |
| Jira, Confluence, a chat (Webex, Teams, Slack), a mail or a slide | A PNG rendered locally. |
| A diagram people edit afterwards | Out of scope: give the Mermaid source and say so. |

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

- [ ] The output matches the target (block for a reply or repo file, PNG for a tracker, wiki, chat or mail).
- [ ] Any rendered diagram parsed with no error.
- [ ] A PNG was opened and read: not blank, no clipped text.
- [ ] The files are outside every repository, unless the user asked.
- [ ] The hand-over has the path and the Mermaid source.
