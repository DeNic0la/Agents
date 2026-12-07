"""Anchor sentences of the workflow contracts (docs/decisions/0013, 0014, 0015 and the 0006 amendment).

`agents check` validates what can be parsed (names, paths, invocation edges, recipe format). These
tests pin the sentences each contract hangs on, in the file that owns it, and the retired wording
that must not come back. Behavior is traced on demand with tests/scenarios/.

    python -m unittest discover -s tests -p "test_*.py"
"""
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
PRESET = ROOT / "preset"


def text(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def preset_markdown():
    yield from PRESET.rglob("*.md")
    yield from (ROOT / "tools").rglob("*.md")


class Anchors(unittest.TestCase):
    """Each contract is stated once, in the file that owns it."""

    def assertHas(self, rel, *needles):
        body = text(rel)
        for needle in needles:
            with self.subTest(file=rel, needle=needle):
                self.assertTrue(needle in body, f"{needle!r} is not in {rel}")

    def test_lifecycle_owns_the_gates_and_the_work_record(self):
        self.assertHas("preset/concepts/agent-lifecycle/CONCEPT.md",
                       "**An unattended run**",
                       "parks the work for the owner",
                       "**Every piece of work has one work record.**",
                       "recorded in exactly one place",
                       "Never start it as if the user had.")

    def test_resume_needs_the_fingerprint(self):
        self.assertHas("preset/concepts/agent-lifecycle/tasks.md",
                       "approval fingerprint still matches",
                       "Which record, which executor")

    def test_specs_workflow_owns_record_inline_plan_fingerprint_and_dispositions(self):
        self.assertHas("preset/references/specs-workflow.md",
                       "## Work record", "### Inline plan", "`[REVIEWED-ACCEPTED]`",
                       "## Approval fingerprint", "git hash-object --stdin",
                       "The progress markers are left out", "never one taken later",
                       "## Dispositions report", "`failed, waiting for the owner`",
                       "takes the local route")

    def test_judged_iteration_owns_exhaustion_and_readiness(self):
        self.assertHas("preset/references/judged-iteration.md",
                       "## Out of retries", "is **FAILED**", "never a passing check",
                       "**Dependent work stops.**", "## Readiness", "none is looser",
                       "The unit is OWNER-ACCEPTED only when no Critical or High finding is left open",
                       "**Changed requirements go back through the lifecycle.**")

    def test_model_tiers_owns_every_tier_rule(self):
        self.assertHas("preset/references/model-tiers.md",
                       "**Read-only stays `fast`,**",
                       "**The evaluator follows the producer.**",
                       "## When a tier can't be selected")

    def test_handoff_is_a_reference_both_skills_follow(self):
        self.assertHas("preset/references/handoff.md", "approval fingerprint")
        self.assertHas("preset/skills/checkpoint/SKILL.md", "handoff.md")
        self.assertHas("preset/skills/handoff/SKILL.md", "handoff.md")
        self.assertHas("tools/claude/skills/claude-handoff/SKILL.md", "handoff.md")

    def test_orchestrate_states_its_authorization(self):
        self.assertHas("preset/skills/orchestrate/SKILL.md", "## Authorization", "friction log")
        self.assertHas("preset/skills/orchestrate/references/answer.md", "## In scope",
                       "leaving a verified finding or a QA fail open",
                       "A revised plan is judged the same way as the first",
                       "without a `what-would-you-do` round")
        self.assertHas("preset/skills/orchestrate/references/worker.md",
                       "| A | implement, QA restart, review restart, fix |")

    def test_executors_name_the_plan_shape_they_take(self):
        self.assertHas("preset/skills/implement-task/SKILL.md",
                       "A task with an inline plan (Quick, or from `planning-and-task-breakdown`) isn't for this skill",
                       "the phase is FAILED: write its `failed, waiting for the owner` row",
                       "(only Medium and Low ones can be accepted)")
        self.assertHas("preset/skills/implement-task/references/modes.md",
                       "`failed, waiting for the owner` row for it, dispatch and review nothing")
        self.assertHas("preset/skills/implement/SKILL.md", "inline plan", "readiness rule")
        self.assertHas("preset/skills/do-in-steps/SKILL.md", "inline plan", "readiness rule")
        self.assertHas("preset/skills/plan-task/SKILL.md", "the stage is FAILED")

    def test_memory_lives_outside_checkouts(self):
        self.assertHas("preset/skills/memory-management/SKILL.md",
                       "outside every repository", "rev-parse --show-toplevel",
                       "so the map never goes there", "before anything is written")
        self.assertHas("preset/skills/productivity-start/SKILL.md", "memory home")

    def test_writing_a_level_commits_nothing(self):
        self.assertHas("preset/concepts/portable-skills/skill-anatomy.md",
                       "### Writing a level", "Stage and commit nothing here.",
                       "### Legacy full copies")


class Recipes(unittest.TestCase):
    """Every recipe writes levels and ends with the shared Finish."""

    def test_every_recipe_is_specifics_and_ends_with_writing_a_level(self):
        recipes = sorted(PRESET.glob("skills/*/GENERATE.md"))
        self.assertGreater(len(recipes), 0)
        for recipe in recipes:
            body = recipe.read_text(encoding="utf-8")
            with self.subTest(recipe=recipe.parent.name):
                self.assertRegex(body, r"(?m)^output: specifics$")
                self.assertIn('"Writing a level"', body)
                self.assertNotRegex(body, r"(?i)commit it|git (add|commit)\b|write `SKILL\.md`")


RETIRED = {
    "warn and continue": "an exhausted retry budget is FAILED (judged-iteration.md)",
    "proceed with a warning": "an exhausted retry budget is FAILED (judged-iteration.md)",
    "PROCEEDED": "status names are PASS, ACCEPTED, FAILED, OWNER-ACCEPTED, SKIPPED",
    "harness default was inherited": "a tier that can't be resolved stops the run (model-tiers.md)",
    "tasks/plan.md": "one work record: .specs/ or the tracker (specs-workflow.md)",
    "tasks/todo.md": "one work record: .specs/ or the tracker (specs-workflow.md)",
    "with the `handoff` skill": "follow the handoff reference",
    "follow-up verification section": "follow the review follow-up reference",
    "Working memory (`AGENTS.md`)": "workplace memory lives in the memory home (decision 0015)",
    "map line to the global instructions file": "the map goes to ~/.agents/local/AGENTS.md (decision 0015)",
    "A finding settled with no edit counts as fixed": "only a fix or the owner settles a finding (answer.md)",
    "not settled by an answer to your question": "an operator's answer never settles a finding",
    "a change to an approved one": "a change to one the owner approved (agent-lifecycle rule 3)",
}


class Retired(unittest.TestCase):
    """Wording the contracts replaced must not come back anywhere in the preset or tools."""

    def test_no_retired_wording(self):
        for path in preset_markdown():
            if path.name == "CREDITS.md":
                continue
            body = path.read_text(encoding="utf-8")
            for phrase, why in RETIRED.items():
                with self.subTest(file=str(path.relative_to(ROOT)), phrase=phrase):
                    self.assertFalse(phrase in body, f"{phrase!r}: {why}")

    def test_task_management_is_not_a_work_record(self):
        body = text("preset/skills/task-management/SKILL.md")
        self.assertNotRegex(body, re.escape("current working directory, a plain file"))


if __name__ == "__main__":
    unittest.main()
