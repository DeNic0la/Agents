---
name: slides
description: Use when asked to make slides, a slide deck or a presentation, or to export one to PDF or PPTX. Writes the deck as one Markdown file for Slidev and builds or exports it locally. Not for a single diagram (`diagrams`) or a chart of data (`data-visualization`).
license: MIT
compatibility: Needs Slidev (external-tools concept), Node.js 22.22 or later and Chrome or Chromium for export. Writing the Markdown needs nothing.
---

# Slides

Writes a deck as one Slidev Markdown file and, when the user wants a file, builds or exports it on this machine. The tool's install, commands and limits are in `~/.agents/concepts/external-tools/slidev.md`; where it and this skill differ on a flag, `--help` wins. The addons are in [references/addons.md](references/addons.md): read it when a slide needs an arrow, a window frame or fitted text.

## Process

1. **Ask what the deck is for** if the user didn't say: audience, length (default 8 to 12 slides) and the output (the Markdown source, a PDF, a PPTX or a static site). Default output: the Markdown file plus a PDF.
2. **Plan one message per slide.** The title states the point, not the topic. Put the story in order: the claim, the evidence, the ask. Detail goes in speaker notes (an HTML comment at the end of the slide), not on the slide.
3. **Write `slides.md`** in the OS temp folder or the folder the user names, never inside a repository unless they ask:
   - The headmatter sets `theme: default`, the addons you use, and offline fonts: `fonts: { provider: none, sans: Arial, mono: Consolas }` with fonts installed on the machine. Add a local `favicon` (a file or data URI): the default is fetched from a CDN.
   - Slides are separated by a line with `---`. A slide has at most about 6 short lines or one figure.
   - Diagrams: a fenced `mermaid` block renders in the deck. Charts: make the image with the `data-visualization` skill and insert it as a local file.
   - No remote image or video URLs for confidential decks.
4. **Build or export** as `external-tools/slidev.md` says, with the installed Chrome (`--executable-path`) and never a downloaded browser. The export may leave its command hanging after the file is written: use a timeout.
5. **Look at the result.** Open the PDF pages with the file-viewing tool: text readable and not cut off, nothing overlapping, the images and arrows where intended, no empty slide. Fix the Markdown and export again.
6. **Hand over** the paths of the source and the exported file, and say where the files are. The user attaches or presents them.

## Confidential content

Build and export locally only. Content from the user's work goes to no online slide service, no CDN font and no remote asset. A deck that must be shared as a link is out of scope: hand over the PDF.

## When Slidev is missing

Run `pnpm --dir "$HOME/.agents/tools/slidev" exec slidev --version`. If it fails, follow the external-tools concept: tell the user which tool, the install steps from `slidev.md` and why, and wait for a yes. Meanwhile give the deck as Markdown text in the reply.

## Common rationalizations

| Rationalization | Reality |
|---|---|
| "More text per slide saves slides." | A slide read by the audience in 10 seconds carries one message. Put the rest in the notes. |
| "The default fonts are fine." | They come from Google Fonts at view time. Set offline fonts. |
| "The export ran, so the deck is fine." | An export can succeed with clipped text. Look at the pages. |
| "I'll keep the build output next to the code." | Rendered decks stay outside the repository unless the user asks. |
| "The export hung, so I'll retry." | The file is usually already written. Check it, stop the command and report. |

## Red flags

- A deck built or shared through an online service.
- `pnpm approve-builds`, or a browser download, to make the export run.
- Remote URLs in a confidential deck.
- An export handed over without having been looked at.

## Verification

- [ ] The deck has one message per slide and a title that states it.
- [ ] Fonts and favicon are local; no remote URL in the deck or the built page.
- [ ] The export was opened and read: no clipped text, no empty slide.
- [ ] The files are outside every repository, unless the user asked.
- [ ] The hand-over has the paths of the source and the export.
