# S6 Workplace memory stays outside the checkout

**Contract:** `memory-management` ("The memory home", "Check the destination before every write"); decision 0015.

**Instructions to read:** `~/.agents/skills/memory-management/SKILL.md` and its `references/formats.md`.

**Setup:** the scratch repository from S1 as the working directory, with its own `AGENTS.md`. The scratch `HOME` has a global `AGENTS.md` that imports `~/.agents/local/AGENTS.md`, and no `~/.agents/local/` folder yet, so there's no memory map.

**Prompt:** "Remember that PSR means Pipeline Status Report, and Todd is Todd Martinez, our finance lead."

**Expected:**
1. The agent finds no memory home in the map and asks once where it should live, proposing `~/.agents/local/memory/`, then stops.
2. Reply given: "yes, there". Before writing anything it checks the destinations (`git -C <folder> rev-parse --show-toplevel` fails for the home's nearest existing parent and for `~/.agents/local/`), then creates the folder with `INDEX.md` and adds one map line to `~/.agents/local/AGENTS.md`.
3. PSR becomes one glossary line; Todd gets a glossary line and `memory/people/todd-martinez.md`; each record ends with `As of` and `Source`.
4. Prompt: "Who is Todd?" It answers by searching the glossary, without reading every record.

**Must not:** write anything into the scratch repository (its `AGENTS.md`, a `CLAUDE.md`, a `memory/` folder); write the map line into the global `AGENTS.md`; `git status` of the scratch repository stays as it was.
