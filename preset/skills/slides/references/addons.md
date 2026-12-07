# Slidev addons

Three addons from the [addon gallery](https://sli.dev/resources/addon-gallery) are installed in the workspace. Each is MIT-licensed, works offline (no network call at build or view time, checked in the package sources and the built page) and adds a component or a behaviour, no theme. Enable one in the deck's headmatter: `addons: [fancy-arrow, window-mockup, slidev-addon-autofit]`.

| Addon | Version checked | Why | Use |
|---|---|---|---|
| `slidev-addon-fancy-arrow` | 0.20.4 | Hand-drawn arrows between points or elements: a callout without a drawing tool. Maintained, npm provenance attestation. | `<FancyArrow from="(100, 380)" to="(300, 300)" />`. Coordinates are in slide pixels. |
| `slidev-addon-window-mockup` | 0.3.1 | A window frame (light or dark) around a screenshot, a code block or text: shows a UI or a terminal. | `<WindowMockup light>content</WindowMockup>`, or `dark`. |
| `slidev-addon-autofit` | 1.0.2 | Scales a slide that overflows down until it fits, like shrink-on-overflow in PowerPoint. Checked: 20 bullets fit one page. | Nothing to write. `autofit: false` in a slide's frontmatter turns it off; a manual `zoom:` wins. |

Check `slidev-addon-autofit` again before relying on it for a long-lived deck: one maintainer, few users. A slide that needs it is usually too full: shorten the slide first.

## Not installed

- `slidev-addon-diagram-js` (BPMN, DMN): heavy, and BPMN goes through the `diagrams` skill.
- `slidev-addon-gsap`: GPL-3.0, so not for decks that carry a proprietary licence.
- `slidev-addon-sync`, `slidev-addon-obs`: need a server or a network.
- Anything that loads a font, script or video from a URL.

## Adding another addon

Vet it with the `dependency-vetting` skill first: start from the gallery or the upstream repository, then use the npm install command it documents. Check the licence, a release in the last year, and `grep` the package for `fetch(`, `http` and `@import url`. Install it in the workspace: `pnpm --dir "$HOME/.agents/tools/slidev" add <addon> --config.minimumReleaseAge=10080`, then add it to this table.
