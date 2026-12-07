---
description: Recipe for the levels of the teach skill in this repository.
output: specifics
---

# teach (recipe)

Write the levels of the teach skill: this workspace's topic, its existing learning state and how the user likes to be taught, for the core's teaching workflow.

## Generate

1. **Inspect the project.**
   - The topic and mission: `MISSION.md` if it exists, otherwise the README or what the user says.
   - Existing state: `TERMS.md`, `RESOURCES.md`, `learning-records/`, `lessons/`, `reference/`, `assets/` (especially a shared stylesheet) and `NOTES.md`. An older workspace may keep its teaching glossary in `GLOSSARY.md`; if that file is a teaching glossary rather than a domain model, offer to rename it to `TERMS.md`.
   - Whether the topic leans on knowledge or on skills, and which feedback loops fit it (quizzes, in-browser tasks, real-world step lists).
   - How lessons get opened on this machine (`open`, `xdg-open`, `start`).
2. **Project level** (`skills/teach.md` in the project store): the topic and mission, the workspace files and folders with the paths that already exist here, the feedback loops that fit the topic, and the command that opens lessons. Short `###` sections adapting the formats (mission, terms, resources, learning record) to this topic's examples, only where they differ from the core's.
3. **Checkout level** (`.agents/levels/skills/teach.md`): only what this checkout's role adds, such as the open command of this machine.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
