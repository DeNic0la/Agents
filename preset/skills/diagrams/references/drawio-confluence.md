# draw.io for Confluence

Read this when a diagram goes to a Confluence page and people will edit it there. For any other target, don't use draw.io: use Mermaid.

Install, flags and limits: `~/.agents/concepts/external-tools/drawio.md`. If `draw.io.exe` is missing, follow the external-tools concept: tell the user which tool, the install command and why, and wait for a yes. Meanwhile hand over the Mermaid source.

## Output

Two files, handed to the user, who attaches or syncs them to the page:
- `name.drawio`: the source, editable in the Confluence draw.io macro and in draw.io Desktop.
- `name.png`: an editable PNG with the diagram embedded (`-e`), for the page's draw.io macro. Export an SVG as well only when the user asks.

Agents never write to Confluence.

## Steps

1. Write the diagram as an uncompressed `.drawio` file: an `mxfile` with one `diagram`, an `mxGraphModel` and a `root` that holds cells `0` and `1` and then your own.
   - A box is `<mxCell id="a" value="Order API" style="rounded=1;whiteSpace=wrap;html=1;" vertex="1" parent="1">` with an `mxGeometry x y width height as="geometry"` inside.
   - An arrow is `<mxCell id="e1" style="edgeStyle=orthogonalEdgeStyle;html=1;" edge="1" parent="1" source="a" target="b">` with `<mxGeometry relative="1" as="geometry"/>`.
   - Place boxes on a grid of 10 (about 120 by 60 per box, 80 or more between them), so the arrows don't cross boxes. IDs are unique; the visible text is `value`.
   - Keep it to about 15 shapes; split a bigger diagram into one page per part.
2. Export: `DRAWIO_DISABLE_UPDATE=true "$HOME/.agents/tools/drawio/draw.io.exe" -x -f png -e -b 10 -o out.png in.drawio`.
   - Write both files in the OS temp folder or the folder the user names, never inside a repository unless asked.
   - Start-up is slow and the process exits late: run it in the background, wait for `out.png`, then stop the process if it lingers.
3. Look at the PNG with the file-viewing tool: not blank, text readable, arrows attached to the right boxes. Fix the `.drawio` and export again otherwise.
4. Hand over both paths and say which goes where.

## Offline

Everything stays on this machine. Never open app.diagrams.net, mcp.draw.io or a `url`-mode link, and don't convert Mermaid through the hosted service.
