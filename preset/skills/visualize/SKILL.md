---
name: visualize
description: Use when the user asks to visualize, animate or show step by step how something works (an object, machine, algorithm, protocol), or to offer it when such a mechanism is too complex to follow in text. Builds an interactive offline HTML lesson. Not for results that go into Jira, Confluence, a chat or a mail.
license: MIT
compatibility: Needs the Visualize toolkit (external-tools concept), Node.js 24 or later, pnpm, and Chrome or Chromium.
metadata:
  upstream: "https://github.com/Aaryan1524/Visualize"
---

# Visualize

Builds a lesson: a standalone offline HTML page where an animated 3D or 2D figure, driven by a tested model of the topic, walks through it step by step, with challenges and an optional voiceover. The build pipeline is the toolkit's own `SKILL.md`. This skill sets the toolkit up and says where this setup differs from it; where the two disagree, this skill wins.

**Arguments:** the topic ("how a turbofan works", "how an LRU cache evicts"), optionally `--engine A|C`, `--no-voice`, or `publish <slug>` for a lesson already built.

## When to use

- **The user asks for it:** to visualize, animate or show step by step how something works, or to see it rather than read it. Go to the process.
- **A mechanism is hard to follow in text:** moving parts, several interacting steps, or state that changes over time (an engine cycle, a consensus round, a cache eviction). Offer a lesson in one line with its cost (some minutes of build time and two to four reviewer agents), once per topic, and start only on a yes.

**Pick something else when:**

- **The result goes into Jira, Confluence, a chat (Webex, Teams, Slack) or a mail.** A lesson is an interactive page with scripts and WebGL: a ticket or wiki page won't run it, a chat shows it as a file to download, and mail filters often block HTML attachments. Make a static picture the target can show with the `diagrams` skill: a PNG works everywhere, Mermaid only where the target renders it. When a lesson exists already, pick the screenshots from `<lesson folder>/shots/` that show the point, send them as pictures, and offer the HTML file separately.
- **The question is about numbers in data:** use `data-visualization` or `build-dashboard`.
- **A quick sketch answers it** (the structure of some code, a sequence of calls): draw it as Mermaid or ASCII in the reply.

## Process

1. **Toolkit.** Open `~/.agents/concepts/external-tools/visualize.md` and run its check. If the toolkit is missing or at another commit, name the install commands from that file and wait for the user's yes, as the external-tools concept says. Those commands replace the toolkit's own install line. Done when the check prints the pinned commit.
2. **Lesson folder.** Use the folder the user names; otherwise propose `~/visualize/<slug>` and use it on a yes. The folder lies outside every repository and outside the toolkit folder.
3. **Confidential topics.** When the topic comes from the user's work or other non-public material, build only from what the user provides: no web searches about it, and no publishing.
4. **Read the pipeline:** `~/.agents/tools/visualize/SKILL.md`, then the manuals it names before the first build in a session. In it, `<skill>` is `$HOME/.agents/tools/visualize` (write `$HOME` or the absolute path in commands: PowerShell hands `node` a literal `~`), and `dist/<slug>.html` is `<lesson folder>/dist/<slug>.html`.
5. **Build** by following that pipeline step by step, with these differences:
   - **Verifiers.** Before the first dispatch, tell the user the cost: two read-only subagents per review round, at most two rounds. Dispatch each with a fresh context at the `standard` tier of `~/.agents/references/model-tiers.md`, higher only when the user asks. The toolkit's per-harness dispatch lines and its preference for a stronger model don't apply. Without subagents, say that the review can't be independent and ask the user how to go on.
   - **Voice.** Record a voiceover only when the user wants one (`--no-voice` turns it off). Without one, skip `studio-voice.mjs` in the toolkit's last step and run only the final build and the `--fast` gate. The first voice run on a machine downloads the Kokoro model from Hugging Face: say so and wait for a yes before it.
   - **Fixes** go into the lesson folder. When the toolkit itself fails, report the error and the failing command to the user, and leave the toolkit's files as they are.
6. **Hand over:** the path of `<lesson folder>/dist/<slug>.html`, the results of the final gate, and the verifiers' verdicts with any open nits.

## Publishing

Only when the user asks for it in this conversation (`publish <slug>`), and never for a confidential lesson. Follow the toolkit's publish section, with these differences:

1. The publish script reads the page only from the toolkit's `dist/`. Copy `<lesson folder>/dist/<slug>.html` to `~/.agents/tools/visualize/dist/<slug>.html`; it stages the plate in the toolkit's `.publish/<slug>/`. Both folders are ignored by the toolkit's git.
2. The "Reviewed" badge needs the review at `~/.agents/tools/visualize/examples/<slug>/review.json`. Copy the lesson's `review.json` there for the run, and delete that folder afterwards (until then git lists it as untracked).
3. Before the real run, tell the user that it forks the public upstream repository with their signed-in GitHub account and opens a pull request to its public gallery, with the page and, if copied, the review. Show the dry run and wait for a yes.

## Common rationalizations

| Rationalization | Reality |
|---|---|
| "The figure looks right; the verifiers are overhead." | The toolkit's `studio-review.mjs verify` gate refuses a page without both verdicts, and the voiceover comes after it. |
| "The toolkit says to use a stronger model, so the verifiers get the top tier." | Tiers follow `model-tiers.md` in this setup. Two `standard` verifiers per round is the cost the user agreed to. |
| "A small patch in the toolkit fixes it faster." | The patch is unaudited and disappears on the next pin change. Fix the lesson, or report the toolkit bug. |

## Red flags

- Lesson files inside a repository, or inside the toolkit folder beyond the publish copies.
- A verifier dispatched without a tier, or the builder reviewing its own page.
- The voice model downloaded, or a lesson published, without the user's yes.
- `git -C "$HOME/.agents/tools/visualize" status --porcelain` lists a change, other than the temporary `examples/<slug>/` during a publish run.

## Verification

- [ ] The toolkit check prints the pinned commit.
- [ ] `studio-review.mjs verify` passed on the lesson's `review.json`, and the final `check-studio.mjs --fast` gate passed.
- [ ] The toolkit folder has no local changes, and after publishing no `examples/<slug>/` folder.
- [ ] Nothing was downloaded for voice or published without the user's yes.
