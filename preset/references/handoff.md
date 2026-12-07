# Handoff document

What a handoff document holds, for every skill or step that writes one: the `handoff` and `checkpoint` skills, the lifecycle's Finish for paused or blocked work, and a tool's own handoff command. A fresh agent continues the work from it.

## Where

The temporary directory of the user's OS (`$TMPDIR`, else `/tmp`; `%TEMP%` on Windows), never the workspace. Tell the user the file's absolute path, so they can open it in the next session or send it on. It's the one place the lifecycle state may be written.

## What it holds

- **Suggested skills:** which skills the next agent should use. For a user-invoked skill, say that the user has to start it.
- **Pointers, not copies:** reference specs, plans, ADRs, issues, commits and diffs by path or URL instead of repeating them.
- **Working state** those pointers don't hold: the objective, decisions, failed attempts and their outcomes, blockers, explicit user stops, and one concrete next action at the end.
- **Authorization, exactly as given:** each approval the owner gave, what it covers and when. For an approved task, its path and its approval fingerprint (`specs-workflow.md`). Never widen an approval, and never invent one. The next agent doesn't ask again for an approval whose fingerprint still matches; a changed fingerprint or a wider scope goes back through Confirm.
- **Repository state:** the repository, branch, commit and dirty state. Tie each check or verdict to the state actually tested, including relevant configuration or environment, and keep current evidence apart from earlier claims. Missing or blocked checks stay marked incomplete.
- **What to recheck first:** tell the next agent to recheck mutable state before acting: branch, worktree, running processes, the `depends_on` tasks, and remote issue or PR state when relevant.

Redact secrets, credentials and personal data. When the user passes arguments, treat them as the focus of the next session and tailor the document to it.
