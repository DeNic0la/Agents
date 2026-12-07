# Graphviz

Read this when a graph is too big or too tangled for Mermaid: dependency graphs, call graphs, large architecture maps. Install, engines and limits: `~/.agents/concepts/external-tools/graphviz.md`. If `dot` is missing, follow the external-tools concept: tell the user which tool, the install command and why, and wait for a yes.

## Steps

1. Write DOT:
   ```dot
   digraph G {
     rankdir=LR; node [shape=box, style=rounded, fontname="Arial"];
     api [label="Order API"]; db [label="Orders DB", shape=cylinder];
     api -> db [label="reads"];
   }
   ```
   - IDs are plain; the visible text is `label`. Quote any ID with spaces or punctuation.
   - `rankdir=LR` for pipelines, the default top-to-bottom for hierarchies. `subgraph cluster_x { label="..."; ... }` draws a box around a group (the name must start with `cluster`).
   - Pick the engine by size and shape: `dot` for layered graphs, `sfdp` for large undirected ones, `neato` for small ones where distance should mean something.
2. Render to the OS temp folder or the folder the user names, never into a repository unless asked: `dot -Tpng -Gdpi=150 in.dot -o out.png` (SVG: `-Tsvg`).
3. A syntax error names the line and writes no file: fix and render again.
4. Look at the PNG with the file-viewing tool: not blank, labels readable, no overlap. If it is unreadable, cut the graph (one overview, one graph per part) rather than shrinking the font.
5. Hand over the PNG path and the DOT source.

Local only: no web renderer, no share link.
