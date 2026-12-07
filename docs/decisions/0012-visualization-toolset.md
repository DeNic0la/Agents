# 0012 The visualization toolset: Mermaid by default, other tools on demand

- **Status:** accepted, built
- **Builds on:** [0010](0010-third-party-skill-toolkits-are-pinned-external-tools.md) (pinned third-party code) and [0011](0011-external-tools-update-themselves.md) (`Update:` lines)
- **Research:** [the options](../research/2026-12-07-visualization-toolsets.md) and [the survey](../research/2026-12-07-visualization-agents.md); the spec is [visualization-toolset.md](../specs/visualization-toolset.md)

## Context

The baseline had Mermaid CLI, `diagrams`, `visualize`, `data-visualization` and `build-dashboard`. Agents still lacked a tool for slides, interactive charts, Confluence diagrams and layouts that Mermaid does badly, and nothing told them which tool to pick. Every agent-invoked skill's description is in the listing of every Codex and Copilot session, so one skill per tool would cost context in every session.

## Decision

- **Mermaid is the default.** Unless the user explicitly asks for a visualization (visualize, animate, show visually), agents write Mermaid: text in the reply or Markdown, rendered with Mermaid CLI only when the target can't render it.
- **The `diagrams` skill is the hub.** Its routing table and prohibitions are in the skill itself, because an agent decides before it opens any on-demand file.
- **On demand means reference files, not skills.** draw.io, Graphviz and D2 are `references/` files under `diagrams`, Plotly one under `data-visualization`. The one new skill is `slides` (Slidev), because its trigger is distinct. Its listing is name-only in Claude, as for the other agent-invoked skills.
- **draw.io only for Confluence:** a `.drawio` file plus an editable PNG, handed over; agents never write to Confluence. It is used as an application (GPL-3.0) from the portable ZIP.
- **D2 without TALA.** D2 is MPL-2.0; its TALA layout engine is proprietary and isn't used.
- **Slidev** runs from one shared workspace in `~/.agents/tools/slidev` (a global pnpm install breaks under pnpm's strict layout), exports through the installed Chrome, uses offline fonts and a local favicon, and has three vetted addons.
- **MCP servers are an on-demand layer.** A server is registered only after the user confirms, so its tool schemas cost nothing in other sessions. The tool file holds the pinned commit and the registration command, and the weekly pin watch follows the pin.
- **Excalidraw is adopted although it isn't fully local.** Its guardrails: never for confidential content; its upload tool `export_to_excalidraw`, which posts to json.excalidraw.com, is denied by `mcp__excalidraw__export_to_excalidraw` in both Claude settings files (agents register the server under the name `excalidraw` so the rule matches); its fonts load from esm.sh. It is used only when the user asks or confirms.
- **Headless Chrome hangs on locked-down Windows machines.** After an export the browser may not exit (seen with Slidev, Kaleido and draw.io). The tool files say to run exports in the background with a timeout, look for the output file, and report a stray `chrome.exe` instead of killing browsers by name.

## Rejected

- **One skill per tool:** their descriptions would load into every Codex and Copilot session.
- **draw.io for all diagrams, or Excalidraw as the default:** both put editing UIs, hosted services or large installs in the way of a plain text diagram.
- **The draw.io MCP server and app.diagrams.net:** they send the diagram to a hosted service.
- **D2 with TALA, and the MSI installers that change the registry or PATH:** a proprietary engine, and changes to the operating system.
- **Registering the Excalidraw server by default:** its schemas would sit in every session, and the terminal shows no canvas.
- **Letting agents suggest and install on their own:** a first install still needs the user's yes ([external-tools](../../preset/concepts/external-tools/CONCEPT.md)).

## Consequences

- A change to the routing is a change to `diagrams/SKILL.md`; the other skills point to it.
- Mid-session registration of an MCP server and the canvas in the Claude Code terminal are unverified, and the tool file says so.
- The Excalidraw pin moves only through a pull request the owner merges, like the Visualize pin.
- Draw.io exports take 40 to 165 seconds on the test machine.
