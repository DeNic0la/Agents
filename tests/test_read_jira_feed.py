"""Tests for preset/skills/read-jira-feed/scripts/read_jira_feed.py, on synthetic feeds only.

Run: python -m unittest discover -s tests -p "test_*.py"
"""

import contextlib
import importlib.util
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.dont_write_bytecode = True  # keep __pycache__ out of preset/, which holds text only
SCRIPT = Path(__file__).resolve().parent.parent / "preset" / "skills" / "read-jira-feed" / "scripts" / "read_jira_feed.py"
spec = importlib.util.spec_from_file_location("read_jira_feed", SCRIPT)
feed_mod = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = feed_mod  # dataclasses look the module up by name
spec.loader.exec_module(feed_mod)

OWNER = feed_mod.Owner(("Pat Owner", "powner"))


def issue(key, summary="A ticket", status="Open", assignee="Sam Other (sother)", reporter="Sam Other (sother)",
          updated="2026-03-02T10:00:00Z", comments=(), changes=(), **extra):
    data = {"Key": key, "Summary": summary, "Status": status, "Type": "Task", "Priority": "Major",
            "Assignee": assignee, "Reporter": reporter, "Creator": reporter, "Created": "2026-01-01T08:00:00Z",
            "Updated": updated, "Description": "Text of " + key, "Links": [], "Labels": [], "Components": [],
            "FixVersions": [], "AffectsVersions": [], "Comments": list(comments), "Changes": list(changes),
            "CommentsComplete": True, "HistoryComplete": True}
    data.update(extra)
    return data


def comment(cid, created, author="Sam Other (sother)", body="A comment"):
    return {"Id": cid, "Author": author, "Created": created, "Updated": created, "Body": body}


def change(cid, created, items, author="Sam Other (sother)"):
    return {"Id": cid, "Author": author, "Created": created,
            "Items": [{"Field": f, "From": a, "To": b} for f, a, b in items]}


def feed(generated, start, end, issues, status="Complete", **window):
    return {"Format": "Example.JiraFeed", "SchemaVersion": 1, "GeneratedAt": generated, "Status": status,
            "Window": {"Start": start, "End": end, **window}, "Issues": issues}


class MergeTests(unittest.TestCase):
    def test_newest_state_wins_and_entries_kept_once_per_id(self):
        older = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z", [
            issue("AB-1", status="Open", comments=[comment("c1", "2026-03-01T09:10:00Z", body="first")],
                  changes=[change("h1", "2026-03-01T09:11:00Z", [("status", "New", "Open")])])])
        newer = feed("2026-03-01T11:00:00Z", "2026-03-01T09:55:00Z", "2026-03-01T11:00:00Z", [
            issue("AB-1", status="Done", comments=[comment("c1", "2026-03-01T09:10:00Z", body="first, edited"),
                                                   comment("c2", "2026-03-01T10:30:00Z")])])
        merged = feed_mod.merge_feeds([("b.json", newer), ("a.json", older)])
        (only,) = merged["Issues"]
        self.assertEqual(only["Status"], "Done")
        self.assertEqual([c["Id"] for c in only["Comments"]], ["c1", "c2"])
        self.assertEqual(only["Comments"][0]["Body"], "first, edited")
        self.assertEqual([c["Id"] for c in only["Changes"]], ["h1"])
        self.assertEqual(merged["Window"], {"Start": "2026-03-01T09:00:00Z", "End": "2026-03-01T11:00:00Z"})
        self.assertEqual(merged["Notes"], [])

    def test_noise_fields_are_dropped(self):
        data = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z", [
            issue("AB-2", changes=[change("h1", "2026-03-01T09:10:00Z", [("Rank", "a", "b")]),
                                   change("h2", "2026-03-01T09:20:00Z", [("Rank", "b", "c"), ("labels", "", "x")])])])
        (only,) = feed_mod.merge_feeds([("a.json", data)])["Issues"]
        self.assertEqual([c["Id"] for c in only["Changes"]], ["h2"])
        self.assertEqual([i["Field"] for i in only["Changes"][0]["Items"]], ["labels"])

    def test_partial_and_uncovered_are_noted_but_empty_stretches_are_not(self):
        first = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z", [], status="Partial",
                     LookbackCapped=True, UncoveredSince="2026-02-01T00:00:00Z")
        later = feed("2026-03-01T14:00:00Z", "2026-03-01T13:00:00Z", "2026-03-01T14:00:00Z", [])
        merged = feed_mod.merge_feeds([("a.json", first), ("b.json", later)])
        notes = " | ".join(merged["Notes"])
        self.assertNotIn("gap", notes)
        self.assertIn("were not exported", notes)
        self.assertIn("partial", notes)
        self.assertEqual(merged["Status"], "Partial")

    def test_a_later_file_repeating_the_window_heals_a_partial_one(self):
        partial = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z", [], status="Partial")
        repeat = feed("2026-03-01T11:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T11:00:00Z", [])
        merged = feed_mod.merge_feeds([("a.json", partial), ("b.json", repeat)])
        self.assertEqual(merged["Status"], "Complete")
        self.assertEqual(merged["Notes"], [])

    def test_a_merged_feed_merges_again(self):
        one = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z",
                   [issue("AB-3", comments=[comment("c1", "2026-03-01T09:30:00Z")])])
        two = feed("2026-03-02T10:00:00Z", "2026-03-01T09:55:00Z", "2026-03-02T10:00:00Z",
                   [issue("AB-3", comments=[comment("c2", "2026-03-02T09:30:00Z")])])
        merged = feed_mod.merge_feeds([("merged.json", feed_mod.merge_feeds([("one.json", one)])), ("two.json", two)])
        self.assertEqual([c["Id"] for c in merged["Issues"][0]["Comments"]], ["c1", "c2"])
        self.assertEqual(merged["Sources"], ["one.json", "two.json"])


class DigestTests(unittest.TestCase):
    def setUp(self):
        self.feed = feed_mod.merge_feeds([("a.json", feed("2026-03-03T10:00:00Z", "2026-02-01T00:00:00Z",
                                                            "2026-03-03T10:00:00Z", [
            issue("AB-1", summary="Mine, others commented", assignee="Pat Owner (powner)",
                  comments=[comment("c1", "2026-03-02T09:00:00Z")]),
            issue("AB-2", summary="Mine, only I worked", assignee="Pat Owner (powner)",
                  comments=[comment("c2", "2026-03-02T09:00:00Z", author="Pat Owner (powner)")]),
            issue("AB-3", summary="Old", updated="2026-02-02T10:00:00Z"),
            issue("AB-4", summary="Names me", comments=[comment("c3", "2026-03-02T11:00:00Z", body="ask [~powner]")]),
        ]))])

    def test_only_tickets_with_activity_since_get_a_file(self):
        result = feed_mod.build_digest(self.feed, feed_mod.parse_day("01.03.2026"), OWNER)
        self.assertEqual(sorted(result.files), ["AB-1-mine-others-commented.md", "AB-2-mine-only-i-worked.md",
                                                "AB-4-names-me.md"])
        self.assertIn("· new", result.files["AB-1-mine-others-commented.md"])

    def test_attention_lists_owner_tickets_with_activity_by_others(self):
        index = feed_mod.build_digest(self.feed, feed_mod.parse_day("01.03.2026"), OWNER).index
        attention = index.split("## Attention")[1].split("## Tickets")[0]
        self.assertIn("AB-1", attention)
        self.assertIn("assignee", attention)
        self.assertNotIn("AB-2", attention)
        self.assertIn("AB-4", attention)
        self.assertIn("named in a comment", attention)
        self.assertIn("unchanged in the window, not closed", index)

    def test_without_owner_markers_there_is_no_attention_list(self):
        index = feed_mod.build_digest(self.feed, feed_mod.parse_day("01.03.2026"), feed_mod.Owner()).index
        self.assertIn("No owner markers configured", index)


class WatchTests(unittest.TestCase):
    def setUp(self):
        self.feed = feed_mod.merge_feeds([("a.json", feed("2026-03-03T10:00:00Z", "2026-03-01T00:00:00Z",
                                                            "2026-03-03T10:00:00Z", [
            issue("AB-1", comments=[comment("c1", "2026-03-01T12:00:00Z", body="on the record day"),
                                    comment("c2", "2026-03-02T12:00:00Z", body="after it")]),
            issue("AB-2", updated="2026-03-01T08:00:00Z"),
            issue("AB-5", comments=[comment("c5", "2026-03-02T13:00:00Z", body="Pat Owner, can you check?"),
                                    comment("c6", "2026-03-02T14:00:00Z", author="Pat Owner (powner)",
                                            body="Pat Owner here")]),
        ]))])

    def test_parse_watch_reads_plain_lines_and_records(self):
        watched = feed_mod.parse_watch("AB-9 2026-03-01\n\n## AB-1 · Something\nline\nAs of: 01.03.2026 · Source: x\n")
        self.assertEqual(sorted(watched), ["AB-1", "AB-9"])
        self.assertEqual(watched["AB-1"], feed_mod.parse_day("02.03.2026"))

    def test_reports_activity_strictly_after_the_watched_day(self):
        report = feed_mod.build_watch(self.feed, {"AB-1": feed_mod.parse_day("02.03.2026"),
                                                  "AB-2": feed_mod.parse_day("02.03.2026"),
                                                  "AB-7": feed_mod.parse_day("02.03.2026")}, {}, OWNER)
        self.assertIn("after it", report.text)
        self.assertNotIn("on the record day", report.text)
        self.assertIn("2 watched ticket(s) without new activity", report.text)

    def test_comments_naming_the_owner_on_unwatched_tickets(self):
        report = feed_mod.build_watch(self.feed, {"AB-1": feed_mod.parse_day("02.03.2026")}, {}, OWNER)
        mentions = report.text.split("## Comments naming you")[1]
        self.assertIn("can you check", mentions)
        self.assertNotIn("Pat Owner here", mentions)

    def test_advanced_state_suppresses_repeats(self):
        watched = {"AB-1": feed_mod.parse_day("02.03.2026")}
        first = feed_mod.build_watch(self.feed, watched, {}, OWNER)
        self.assertEqual(first.state["AB-1"], "2026-03-03T10:00:00Z")
        again = feed_mod.build_watch(self.feed, watched, first.state, OWNER)
        self.assertNotIn("after it", again.text)
        self.assertNotIn("can you check", again.text)


class CliTests(unittest.TestCase):
    def test_merge_digest_and_watch_from_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "feeds").mkdir()
            (root / "feeds" / "f-1.json").write_text(json.dumps(feed(
                "2026-03-03T10:00:00Z", "2026-03-01T00:00:00Z", "2026-03-03T10:00:00Z",
                [issue("AB-1", assignee="Pat Owner (powner)", comments=[comment("c1", "2026-03-02T12:00:00Z")])])),
                encoding="utf-8")
            (root / "feeds" / "broken.json").write_text("{}", encoding="utf-8")
            config = root / "config.json"
            config.write_text(json.dumps({"owner": ["Pat Owner", "powner"]}), encoding="utf-8")
            watch = root / "watch.txt"
            watch.write_text("AB-1 01.03.2026\n", encoding="utf-8")
            state = root / "state.json"
            out = io.StringIO()
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
                code_merge = feed_mod.main(["--config", str(config), "merge", str(root / "feeds"), "-o", str(root / "m.json")])
                code_digest = feed_mod.main(["--config", str(config), "digest", str(root / "m.json"), "--since",
                                             "2026-03-01", "-o", str(root / "digest")])
                code_watch = feed_mod.main(["--config", str(config), "watch", str(root / "feeds" / "f-*.json"),
                                            "--watch", str(watch), "--state", str(state), "--advance"])
            self.assertEqual(code_merge, 1)  # broken.json is reported and skipped
            self.assertEqual(code_digest, 0)
            self.assertEqual(code_watch, 0)
            self.assertTrue((root / "digest" / "INDEX.md").exists())
            self.assertIn("AB-1", (root / "digest" / "INDEX.md").read_text(encoding="utf-8").split("## Tickets")[0])
            self.assertEqual(json.loads(state.read_text(encoding="utf-8"))["AB-1"], "2026-03-03T10:00:00Z")
            self.assertIn("A comment", out.getvalue())


class ReviewFindingTests(unittest.TestCase):
    def test_a_ticket_missing_comments_makes_the_file_partial(self):
        gap = issue("AB-1")
        gap["CommentsComplete"] = False
        first = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z", [gap])
        self.assertEqual(feed_mod.merge_feeds([("a.json", first)])["Status"], "Partial")
        retry = feed("2026-03-01T11:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T11:00:00Z", [issue("AB-1")])
        self.assertEqual(feed_mod.merge_feeds([("a.json", first), ("b.json", retry)])["Status"], "Complete")

    def test_a_partial_window_survives_a_second_merge_and_heals_there(self):
        done = feed("2026-03-01T01:00:00Z", "2026-03-01T00:00:00Z", "2026-03-01T01:00:00Z", [issue("AB-1")])
        part = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z", [issue("AB-2")], status="Partial")
        merged = feed_mod.merge_feeds([("a.json", done), ("b.json", part)])
        still = feed_mod.merge_feeds([("merged.json", merged)])
        self.assertEqual(still["Status"], "Partial")
        self.assertIn("b.json", " ".join(still["Notes"]))
        retry = feed("2026-03-01T11:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T11:00:00Z", [issue("AB-2")])
        again = feed_mod.merge_feeds([("merged.json", merged), ("c.json", retry)])
        self.assertEqual(again["Status"], "Complete")
        self.assertEqual([n for n in again["Notes"] if "partial" in n], [])

    def test_a_key_that_is_not_a_jira_key_is_skipped(self):
        bad = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z",
                   [issue("../../evil"), issue("AB-1")])
        merged = feed_mod.merge_feeds([("a.json", bad)])
        self.assertEqual([i["Key"] for i in merged["Issues"]], ["AB-1"])
        self.assertIn("not a Jira key", " ".join(merged["Notes"]))

    def test_entries_without_an_id_stay_apart(self):
        data = feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z", "2026-03-01T10:00:00Z", [
            issue("AB-1", comments=[{"Author": "x", "Created": "2026-03-01T09:10:00Z", "Body": "one"},
                                    {"Author": "x", "Created": "2026-03-01T09:20:00Z", "Body": "two"}])])
        self.assertEqual(len(feed_mod.merge_feeds([("a.json", data)])["Issues"][0]["Comments"]), 2)

    def test_files_order_by_time_not_by_text(self):
        # 10:30+01:00 is 09:30Z, earlier than 10:00Z, although its text sorts later
        early = feed("2026-03-01T10:30:00+01:00", "2026-03-01T08:00:00Z", "2026-03-01T09:30:00Z", [issue("AB-1", status="Old")])
        late = feed("2026-03-01T10:00:00Z", "2026-03-01T09:25:00Z", "2026-03-01T10:00:00Z", [issue("AB-1", status="New")])
        merged = feed_mod.merge_feeds([("a.json", early), ("b.json", late)])
        self.assertEqual(merged["Issues"][0]["Status"], "New")

    def test_state_never_moves_back(self):
        data = feed_mod.merge_feeds([("a.json", feed("2026-03-01T10:00:00Z", "2026-03-01T09:00:00Z",
                                                       "2026-03-01T10:00:00Z", [issue("AB-1")]))])
        state = {"AB-1": "2026-03-05T00:00:00Z", "*": "2026-03-05T00:00:00Z"}
        report = feed_mod.build_watch(data, {"AB-1": feed_mod.parse_day("01.02.2026")}, state, OWNER)
        self.assertEqual(report.state, state)

    def test_the_owners_own_comment_does_not_name_them(self):
        mine = issue("AB-1", comments=[comment("c1", "2026-03-01T09:10:00Z", author="Pat Owner (powner)", body="Pat Owner here")])
        self.assertEqual(feed_mod.involves_owner(mine, OWNER), [])

    def test_table_cells_escape_pipes_and_brackets(self):
        self.assertEqual(feed_mod.cell("a | [b](c)"), r"a \| \[b\](c)")

    def test_cli_refuses_bad_config_and_advance_after_a_failure(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            good = root / "f-1.json"
            good.write_text(json.dumps(feed("2026-03-03T10:00:00Z", "2026-03-01T00:00:00Z", "2026-03-03T10:00:00Z",
                                            [issue("AB-1")])), encoding="utf-8")
            (root / "f-2.json").write_text("not json", encoding="utf-8")
            bad_config = root / "bad.json"
            bad_config.write_text(json.dumps({"owner": "Pat Owner"}), encoding="utf-8")
            watch = root / "watch.txt"
            watch.write_text("AB-1 01.03.2026\n", encoding="utf-8")
            state = root / "state.json"
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(feed_mod.main(["--config", str(bad_config), "merge", str(good), "-o", str(root / "m.json")]), 2)
                code = feed_mod.main(["--config", str(root / "none.json"), "watch", str(root), "--watch", str(watch),
                                      "--state", str(state), "--advance"])
            self.assertEqual(code, 2)  # a named config that doesn't exist
            config = root / "c.json"
            config.write_text(json.dumps({"owner": ["Pat Owner"]}), encoding="utf-8")
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                code = feed_mod.main(["--config", str(config), "watch", str(root), "--watch", str(watch),
                                      "--state", str(state), "--advance"])
            self.assertEqual(code, 1)
            self.assertFalse(state.exists())


if __name__ == "__main__":
    unittest.main()
