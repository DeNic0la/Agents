# 0011 External tools update themselves

- **Status:** accepted, built; supersedes the update lines of [0010](0010-third-party-skill-toolkits-are-pinned-external-tools.md)

## Context

[0010](0010-third-party-skill-toolkits-are-pinned-external-tools.md) made updating manual on purpose: a pinned toolkit moved only when the user asked. The other external tools (maigret, TextFold) had no update path at all, and the TextFold Claude plugin is pinned to a tag in the settings files. The result is tools that fall behind unnoticed, and an owner who has to remember to run commands for each of them. The owner wants every tool kept current without running anything.

Two things must stay true. Code from a third party that runs in every session is audited before it moves, so a pin changes only in a pull request the owner merges ([0008](0008-cloud-development-on-github-issues.md): code that runs on the owner's machines is in the owner class). And the user's yes before a first install stays: updating a tool that is already there is a different act from putting a new program on a machine.

## Decision

- **Each tool file says how it updates.** An `Update:` line right below its `Check:` line: `uv tool upgrade <tool> --exclude-newer "7 days"` for the Python tools (the cooldown keeps a release under a week old away, as a guard against a hijacked release), `none (...)` for the Store app, and for the pinned toolkit one command that does nothing at the pin and otherwise fetches it, checks it out detached and installs from the lockfile. The pin stays written once, in the `Pinned commit:` line, which `agents` passes to the command as `$PIN`.
- **`agents update-tools` runs them** for the installed tools only, reading the files from the preset checkout and never from a project's copy. It never installs. A failed update is a warning; the command exits 0. It also brings the Claude plugin marketplaces to the ref pinned in `settings.json`, since `claude plugin marketplace update` alone does not move a pinned ref. `agents update` runs it at its end.
- **A Claude SessionStart hook is the daily trigger.** It starts `agents update-tools` detached, at most once every 20 hours, and says something only when the last run had warnings.
- **A weekly workflow watches the pins**, without AI. When the Visualize commit or the TextFold tag has a newer upstream release tag, it opens one issue per item and version, with the compare URL and the changed files under the paths that matter, as an agent recommendation. The owner approves it, an agent prepares the bump, and the owner merges it.

## Rejected

- **A Windows scheduled task or cron job created by the installers:** it runs without a session, but it changes the operating system of every machine, needs its own parity across `install.sh`, `install.ps1` and the Git Bash path, and runs where nobody sees a failure. A session-start hook needs no OS change and reports its warnings in the session.
- **Unpinning Visualize and TextFold, so they follow upstream:** no pull request would be needed, but unreviewed third-party code would run in every session on every machine. The pins stay.
- **Agents merging pin bumps:** the weekly watch could go on to open the bump pull request and merge it. It would be code that runs on the owner's machines, which [0008](0008-cloud-development-on-github-issues.md) leaves to the owner.

## Consequences

- A machine that installed a tool gets its updates within a day of starting Claude Code, with no command. Codex and Copilot have no hook of their own here; `agents update` still covers them.
- The Python tools follow upstream with a week's delay and no audit, as `uv tool upgrade` did when run by hand. Only the pinned items are audited per version.
- Every tool file needs an `Update:` line; `adding-a-tool.md` says so.
- A first install still waits for the user's yes: `update-tools` skips a tool that isn't installed.
- The hook and the workflow add two moving parts to watch. A failed update shows once as a warning line in a session, with the log in the Claude config dir; a failed watch shows as a failed run of the `pin-watch` workflow.
