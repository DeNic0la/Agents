# S4 A core update reaches a tailored skill

**Contract:** decision 0006 and its amendment; `skill-anatomy.md` ("Writing a level", "Legacy full copies"); README "Levels and composition".

**Runs as:** a deterministic test, no agent. `tests/smoke.sh`, section "tailored preset skills" (and the shorter block in `tests/smoke.ps1`), on the real `plan-task` skill:

1. An older full copy in `.agents/skills/plan-task/` is kept, mirrored as it is and reported, with and without a level.
2. After the copy moves out of the repository, sync composes the core and the project level.
3. A sentence appended to the core reaches the composed skill and its Claude copy; the level stays, after the core.
4. `git status` of the served repository stays clean throughout.
5. A lost `.agents/composed.txt` keeps the folder and reports it (fail-safe).

**Pass:** every check of that section passes.
