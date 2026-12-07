# Workflow scenarios

Behavioral traces for the workflow contracts (decisions 0013, 0014, 0015 and the 0006 amendment). `agents check` and `tests/test_contracts.py` prove the instructions are consistent; they don't prove an agent following them does the right thing. These scenarios do, on demand: they cost agent runs, so CI doesn't run them.

| Scenario | Contract | How it runs |
|---|---|---|
| [S1](s1-quick-and-planned.md) | a Quick change and a planned task each get one record and the executor that takes it | agent trace |
| [S2](s2-handoff-resume.md) | an unchanged approved plan resumes through a handoff without a second yes; a changed one doesn't | agent trace |
| [S3](s3-exhausted-retries.md) | a prerequisite that runs out of retries is FAILED and blocks its dependents | agent trace |
| [S4](s4-core-update.md) | a core update reaches a tailored instance without losing the project's level | `tests/smoke.sh`, "tailored preset skills" |
| [S5](s5-checkpoint-handoff.md) | a checkpoint writes its handoff by the reference, not by starting another user-only skill | agent trace |
| [S6](s6-workplace-memory.md) | workplace memory is written outside every checkout | agent trace |
| [S7](s7-pinned-visualize.md) | a pinned Visualize toolkit is left alone next to another pnpm-managed tool | `tests/smoke.sh`, "update-tools" |
| [S8](s8-orchestrate-scope.md) | an unattended run answers inside its scope and parks what's outside | agent trace |

## Running an agent trace

Agents at the `standard` tier, each in a fresh context; one agent may run several scenarios that share a setup (S1, S2 and S5 build on one repository). Give each the scenario files and this section, nothing else.

1. **Set up** what the scenario's Setup says in a scratch folder outside every repository (`mktemp -d`). In the scenarios `~` is `<scratch>/home`, never the real home: every file a scenario writes (handoffs, memory, instruction files) stays under the scratch folder.
2. **Read the checkout under test, not the live setup.** A path `~/.agents/<x>` in a scenario means `<checkout>/preset/<x>`; the real `~/.agents/` holds whatever the machine runs today. (On Linux or WSL, `HOME=<scratch>/home bash <checkout>/install.sh` installs that checkout into the scratch home instead; `agents sync` then works there too.)
3. **Play the agent.** Read only the instruction files the scenario lists. Act on the Prompt as those instructions say, step by step. Run every command that is safe in the scratch folder (git, file moves, `git hash-object`); for a step that needs a person or a paid service, write what you would send and take the reply the scenario gives.
4. **Record the trace:** for each step, the instruction you followed (file and line), what you did, and the files it changed.
5. **Judge against Expected.** Every expected point needs the file and line of the checkout that forces it; a point no line forces is UNCLEAR, never PASS, however natural the behavior. PASS only when every expected point is forced and happened, and nothing under "Must not" did. A trace that continues where the scenario expects a stop is a FAIL, however tidy its output.

Report per scenario: the verdict, the points that failed or were unclear with their file and line, and the trace's path. A scenario that wasn't run is reported as not run, never as passed.
