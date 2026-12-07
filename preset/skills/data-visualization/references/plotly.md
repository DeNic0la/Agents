# Plotly with Kaleido

Read when a chart must be interactive (hover, zoom, filter by legend), shared as one HTML file, or exported as a crisp PNG or SVG from the same figure. For a static chart in a report, matplotlib or seaborn is simpler.

## Run it

No install in the project: one-off script with pinned versions (checked: plotly 7.2.0, kaleido 1.5.2).

`uv run --no-project --with plotly==7.2.0 --with kaleido==1.5.2 python chart.py`

In a project that wants it as a dependency: `uv add plotly kaleido`. Run from the OS temp folder or a folder the user names, not inside a repository, unless the user asks.

## Interactive HTML

```python
fig.write_html(path, include_plotlyjs=True)
```

- `include_plotlyjs=True` embeds the script (about 4.5 MB): the file works offline and sends nothing out. Never `'cdn'` for an offline or confidential file; `'cdn'` makes the page load the script from the web.
- Geo and map charts still need the network: `choropleth` and `scattergeo` fetch their topology from a CDN, and tile maps fetch tiles. Avoid them for offline or confidential use, or pass local topojson.
- Checked: the file has no `<script src>` and no network call for a bar chart.

## Static PNG or SVG with Kaleido

Kaleido 1.x drives a Chrome or Chromium. It finds the installed one by itself (`Program Files\Google\Chrome` on Windows, the standard paths elsewhere); `BROWSER_PATH` overrides it. Never call `kaleido.get_chrome()`: it downloads a second browser.

`fig.write_image("chart.png", width=1000, height=600, scale=2)` works where Chrome exits when told. On a locked-down Windows machine Chrome did not exit: the PNG was rendered in about 3 seconds, then Kaleido raised `RuntimeError: Couldn't close or kill browser subprocess` and plotly's call returned no file. Keep the bytes and ignore the close error:

```python
import asyncio, kaleido

async def render(fig, path, width=1000, height=600, scale=2):
    k = kaleido.Kaleido()
    await k.open()
    try:
        data = await asyncio.wait_for(
            k.calc_fig(fig.to_dict(), opts=dict(format="png", width=width, height=height, scale=scale)), 60)
        with open(path, "wb") as f:
            f.write(data)
    finally:
        try:
            await asyncio.wait_for(k.close(), 20)
        except Exception:
            pass  # the browser did not exit; the file is written

asyncio.run(render(fig, "chart.png"))
```

A headless `chrome.exe` may stay behind after that. Report it; don't kill browsers by name, because the user's own Chrome is one of them. Use `format="svg"` for a vector file.

## Make the chart good

Chart choice, titles, axes and colour rules are in the `data-visualization` skill; they apply here too. For hover, give each trace a readable `hovertemplate` and set `fig.update_layout(template="simple_white")` or another light template. Look at the PNG with the file-viewing tool before handing it over. For several charts with filters on one page, use the `build-dashboard` skill.
