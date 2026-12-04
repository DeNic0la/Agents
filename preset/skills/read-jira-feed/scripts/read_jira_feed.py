#!/usr/bin/env python3
"""Merge, digest and watch Jira JSON feed files.

A feed file holds the tickets changed in one time window: each ticket's state
when the file was generated (fields, description, links), plus only the
comments and field changes created inside the window. Consecutive windows
overlap by a few minutes.

  merge  <feed>... -o merged.json         one feed: newest ticket state wins, comments and changes by Id
  digest <feed>... --since DATE -o DIR    a Markdown file per ticket with activity, INDEX.md, an attention list
  watch  <feed>... --watch FILE           activity after each watched key's date, comments naming the owner

Owner markers (names, user IDs) come from a JSON config, never from code.
Standard library only. Run untrusted feeds with `python -I`.
"""

from __future__ import annotations

import argparse
import datetime as dt
import glob
import hashlib
import json
import os
import re
import sys
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path

DEFAULT_LOCAL = Path.home() / ".agents" / "local" / "read-jira-feed"
DEFAULT_NOISE_FIELDS = ("Rank",)
KEY = r"[A-Z][A-Z0-9_]*-[0-9]+"
EPOCH = dt.datetime(1970, 1, 1, tzinfo=dt.timezone.utc)


class NotAFeed(Exception):
    """The file is not a Jira JSON feed this script can read."""


# ---------------------------------------------------------------- domain: time and people


def parse_time(value: str | None) -> dt.datetime | None:
    """ISO 8601 timestamp (Z, +01:00 or +0100) to an aware UTC datetime."""
    if not value:
        return None
    text = value.strip().replace("Z", "+00:00")
    text = re.sub(r"([+-]\d\d)(\d\d)$", r"\1:\2", text)
    try:
        moment = dt.datetime.fromisoformat(text)
    except ValueError:
        return None
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=dt.timezone.utc)
    return moment.astimezone(dt.timezone.utc)


def parse_day(value: str) -> dt.datetime:
    """dd.mm.yyyy, yyyy-mm-dd or an ISO timestamp, as UTC. A bare day means its start in the machine's local time zone."""
    text = value.strip()
    match = re.fullmatch(r"(\d{1,2})\.(\d{1,2})\.(\d{4})", text)
    if match:
        day, month, year = (int(g) for g in match.groups())
        return dt.datetime(year, month, day).astimezone().astimezone(dt.timezone.utc)
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
        return dt.datetime.fromisoformat(text).astimezone().astimezone(dt.timezone.utc)
    moment = parse_time(text)
    if moment is None:
        raise ValueError(f"not a date: {value!r} (use dd.mm.yyyy or yyyy-mm-dd)")
    return moment


def stamp(moment: dt.datetime | None) -> str:
    return moment.strftime("%Y-%m-%d %H:%M") if moment else "-"


@dataclass(frozen=True)
class Owner:
    """Markers that identify the owner in people fields and comment text."""

    markers: tuple[str, ...] = ()

    def _patterns(self) -> list[re.Pattern[str]]:
        return [re.compile(rf"(?<!\w){re.escape(m)}(?!\w)", re.IGNORECASE) for m in self.markers if m.strip()]

    def is_owner(self, person: str | None) -> bool:
        return bool(person) and any(p.search(person) for p in self._patterns())

    def named_in(self, text: str | None) -> bool:
        return self.is_owner(text)


# ---------------------------------------------------------------- domain: merge


def check_feed(data: object, name: str) -> dict:
    if not isinstance(data, dict) or not isinstance(data.get("Issues"), list) or not isinstance(data.get("Window"), dict):
        raise NotAFeed(f"{name}: not a Jira JSON feed (needs an Issues list and a Window)")
    return data


def entry_id(entry: dict) -> str:
    """The entry's Id, or a digest of its content when the feed gave none, so two entries never collapse into one."""
    if entry.get("Id") not in (None, ""):
        return str(entry["Id"])
    content = json.dumps([entry.get("Created"), entry.get("Author"), entry.get("Body"), entry.get("Items")], sort_keys=True)
    return "content:" + hashlib.sha256(content.encode("utf-8")).hexdigest()[:16]


def _without_noise(change: dict, noise: frozenset[str]) -> dict | None:
    items = [item for item in change.get("Items") or [] if item.get("Field") not in noise]
    if not items:
        return None
    kept = dict(change)
    kept["Items"] = items
    return kept


PARTIAL_NOTE = "partial (some comments or history missing), not repeated by a later file"


def is_partial(feed: dict) -> bool:
    """A file misses data when it says so, or when one of its tickets lacks comments or history."""
    return feed.get("Status") == "Partial" or any(
        isinstance(i, dict) and (i.get("CommentsComplete") is False or i.get("HistoryComplete") is False)
        for i in feed.get("Issues") or [])


def merge_feeds(feeds: list[tuple[str, dict]], noise_fields: tuple[str, ...] = DEFAULT_NOISE_FIELDS) -> dict:
    """Merge feeds into one: the newest ticket state wins; comments and changes are kept once per Id.

    Feeds are applied in the order of their GeneratedAt, then their name, so a later file overrides
    an earlier one. A merged feed can be merged again with newer files.
    """
    noise = frozenset(noise_fields)
    ordered = sorted(feeds, key=lambda nf: (parse_time(nf[1].get("GeneratedAt")) or EPOCH, nf[0]))
    issues: dict[str, dict] = {}
    comments: dict[str, dict[str, dict]] = {}
    changes: dict[str, dict[str, dict]] = {}
    windows: list[tuple[dt.datetime, dt.datetime, str]] = []
    notes: list[str] = []
    sources: list[str] = []
    partial: list[tuple[str, dt.datetime]] = []

    for name, feed in ordered:
        sources += feed.get("Sources") or [name]
        notes += [n for n in feed.get("Notes") or [] if not n.endswith(PARTIAL_NOTE)]  # regenerated below
        window = feed["Window"]
        start, end = parse_time(window.get("Start")), parse_time(window.get("End"))
        if start and end:
            windows.append((start, end, name))
        if window.get("LookbackCapped") and window.get("UncoveredSince"):
            notes.append(f"{name}: changes between {window['UncoveredSince']} and {window.get('Start')} were not exported")
        if feed.get("Merged"):
            # a merged file covers several windows: it repeats none of them, and brings its open partial ones along
            for window_left in feed.get("PartialWindows") or []:
                left_start = parse_time(window_left.get("Start"))
                if left_start:
                    partial.append((str(window_left.get("Source")), left_start))
        else:
            # a later complete file whose window starts at or before a partial one repeats it
            if start and not is_partial(feed):
                partial = [(n, s) for n, s in partial if start > s]
            if start and is_partial(feed):
                partial.append((name, start))
        for issue in feed["Issues"]:
            key = issue.get("Key")
            if not isinstance(key, str) or not re.fullmatch(KEY, key):
                notes.append(f"{name}: skipped a ticket whose key is not a Jira key: {str(key)[:40]!r}")
                continue
            state = {k: v for k, v in issue.items() if k not in ("Comments", "Changes")}
            issues[key] = state
            for comment in issue.get("Comments") or []:
                comments.setdefault(key, {})[entry_id(comment)] = comment
            for change in issue.get("Changes") or []:
                kept = _without_noise(change, noise)
                if kept is not None:
                    changes.setdefault(key, {})[entry_id(change)] = kept
                else:
                    changes.get(key, {}).pop(entry_id(change), None)

    notes += [f"{n}: {PARTIAL_NOTE}" for n, _ in partial]
    # Stretches between windows are not gaps: a feed writes no file for a window without changes,
    # and it flags missing coverage itself (LookbackCapped with UncoveredSince, noted above).
    windows.sort()

    by_time = lambda entry: parse_time(entry.get("Created")) or EPOCH  # noqa: E731
    merged_issues = []
    for key in sorted(issues, key=_key_order):
        issue = dict(issues[key])
        issue["Comments"] = sorted(comments.get(key, {}).values(), key=by_time)
        issue["Changes"] = sorted(changes.get(key, {}).values(), key=by_time)
        merged_issues.append(issue)

    first = ordered[0][1] if ordered else {}
    return {
        "Format": first.get("Format"),
        "SchemaVersion": first.get("SchemaVersion"),
        "Merged": True,
        "GeneratedAt": ordered[-1][1].get("GeneratedAt") if ordered else None,
        "Status": "Partial" if partial else "Complete",
        "Window": {
            "Start": f"{windows[0][0]:%Y-%m-%dT%H:%M:%SZ}" if windows else None,
            "End": f"{max(w[1] for w in windows):%Y-%m-%dT%H:%M:%SZ}" if windows else None,
        },
        "Sources": sources,
        "PartialWindows": [{"Source": n, "Start": f"{s:%Y-%m-%dT%H:%M:%SZ}"} for n, s in partial],
        "Notes": list(dict.fromkeys(notes)),
        "Issues": merged_issues,
    }


def _key_order(key: str) -> tuple[str, int]:
    project, _, number = key.rpartition("-")
    return (project, int(number) if number.isdigit() else 0)


# ---------------------------------------------------------------- domain: activity


@dataclass(frozen=True)
class Activity:
    at: dt.datetime
    author: str
    kind: str  # comment | change
    text: str


def short(text: str | None, limit: int) -> str:
    flat = re.sub(r"\s+", " ", text or "").strip()
    return flat if len(flat) <= limit else flat[: limit - 1].rstrip() + "…"


def change_text(change: dict, limit: int = 120) -> str:
    parts = []
    for item in change.get("Items") or []:
        before = short(str(item["From"]), limit) if item.get("From") not in (None, "") else "-"
        after = short(str(item["To"]), limit) if item.get("To") not in (None, "") else "-"
        parts.append(f"{item.get('Field')}: {before} → {after}")
    return "; ".join(parts)


def activity_of(issue: dict) -> list[Activity]:
    events = []
    for comment in issue.get("Comments") or []:
        events.append(Activity(parse_time(comment.get("Created")) or EPOCH, comment.get("Author") or "?", "comment",
                               comment.get("Body") or ""))
    for change in issue.get("Changes") or []:
        events.append(Activity(parse_time(change.get("Created")) or EPOCH, change.get("Author") or "?", "change",
                               change_text(change)))
    return sorted(events, key=lambda e: e.at)


def involves_owner(issue: dict, owner: Owner) -> list[str]:
    reasons = [role.lower() for role in ("Assignee", "Reporter", "Creator") if owner.is_owner(issue.get(role))]
    if any(owner.named_in(c.get("Body")) and not owner.is_owner(c.get("Author")) for c in issue.get("Comments") or []):
        reasons.append("named in a comment")
    return reasons


# ---------------------------------------------------------------- domain: digest


def local_copy_name(issue: dict) -> str:
    """<KEY>-<kebab-case title>.md, as the issue-tracker concept names local copies."""
    title = issue.get("Summary") or ""
    for umlaut, plain in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("Ä", "Ae"), ("Ö", "Oe"), ("Ü", "Ue"), ("ß", "ss")):
        title = title.replace(umlaut, plain)
    ascii_title = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode()
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_title.lower()).strip("-")
    if len(slug) > 60:
        slug = slug[:60].rsplit("-", 1)[0]
    return f"{issue['Key']}-{slug}.md" if slug else f"{issue['Key']}.md"


def cell(text: str) -> str:
    """Feed text for a Markdown table cell: pipes and brackets can't break the table or add links."""
    return re.sub(r"([|\[\]])", r"\\\1", text)


def _joined(value: object) -> str:
    if isinstance(value, list):
        return ", ".join(str(v) for v in value) or "-"
    return str(value) if value not in (None, "") else "-"


def render_ticket(issue: dict, feed: dict, since: dt.datetime) -> str:
    window = feed.get("Window") or {}
    lines = [
        f"# {issue['Key']}: {issue.get('Summary') or ''}",
        "",
        f"- **Type · Status · Priority:** {_joined(issue.get('Type'))} · {_joined(issue.get('Status'))} · {_joined(issue.get('Priority'))}",
        f"- **Resolution:** {_joined(issue.get('Resolution'))}",
        f"- **Assignee · Reporter:** {_joined(issue.get('Assignee'))} · {_joined(issue.get('Reporter'))}",
        f"- **Created · Updated · Due:** {stamp(parse_time(issue.get('Created')))} · {stamp(parse_time(issue.get('Updated')))} · {_joined(issue.get('DueDate'))}",
        f"- **Components · Labels:** {_joined(issue.get('Components'))} · {_joined(issue.get('Labels'))}",
        f"- **Fix versions · Affects versions:** {_joined(issue.get('FixVersions'))} · {_joined(issue.get('AffectsVersions'))}",
        f"- **Parent:** {_joined(issue.get('Parent'))}",
        f"- **Url:** {_joined(issue.get('Url'))}",
        f"- **Feed:** state as of {feed.get('GeneratedAt') or '?'}; comments and changes only from {window.get('Start')} to {window.get('End')}; `new` marks those since {stamp(since)}",
    ]
    if not issue.get("CommentsComplete", True) or not issue.get("HistoryComplete", True):
        lines.append("- **Incomplete:** the feed says some comments or history of this ticket are missing")
    links = issue.get("Links") or []
    if links:
        lines += ["", "## Links", ""]
        lines += [f"- {l.get('Relation') or l.get('Type')} {l.get('Key')}: {l.get('Summary') or ''} ({l.get('Status') or '?'})" for l in links]
    lines += ["", "## Description", "", (issue.get("Description") or "-").strip()]
    events = activity_of(issue)
    comments = [e for e in events if e.kind == "comment"]
    if comments:
        lines += ["", "## Comments", ""]
        for event in comments:
            mark = " · new" if event.at >= since else ""
            lines += [f"### {stamp(event.at)} · {event.author}{mark}", "", event.text.strip(), ""]
    changes = [e for e in events if e.kind == "change"]
    if changes:
        lines += ["", "## Changes", ""]
        lines += [f"- {stamp(e.at)} · {e.author}{' · new' if e.at >= since else ''}: {e.text}" for e in changes]
    return "\n".join(lines).rstrip() + "\n"


@dataclass
class Digest:
    files: dict[str, str] = field(default_factory=dict)  # file name -> Markdown
    index: str = ""


def build_digest(feed: dict, since: dt.datetime, owner: Owner) -> Digest:
    digest = Digest()
    rows, attention = [], []
    for issue in feed["Issues"]:
        updated = parse_time(issue.get("Updated")) or EPOCH
        recent = [e for e in activity_of(issue) if e.at >= since]
        if updated < since and not recent:
            continue
        name = local_copy_name(issue)
        digest.files[name] = render_ticket(issue, feed, since)
        n_comments = sum(1 for e in recent if e.kind == "comment")
        n_changes = len(recent) - n_comments
        rows.append(f"| [{issue['Key']}]({name}) | {cell(short(issue.get('Summary'), 70))} | {cell(_joined(issue.get('Status')))} | "
                    f"{cell(_joined(issue.get('Assignee')))} | {stamp(updated)} | {n_comments} / {n_changes} |")
        reasons = involves_owner(issue, owner) if owner.markers else []
        by_others = [e for e in recent if not owner.is_owner(e.author)]
        if reasons and by_others:
            who = sorted({e.author for e in by_others})
            attention.append(f"- [{issue['Key']}]({name}) {cell(short(issue.get('Summary'), 70))}: {', '.join(reasons)}; "
                             f"{len(by_others)} new by {', '.join(who)}")
    window = feed.get("Window") or {}
    head = [
        "# Jira feed digest",
        "",
        f"Tickets with activity since {stamp(since)}. Times are UTC. Feed state as of {feed.get('GeneratedAt') or '?'}; "
        f"comments and changes cover {window.get('Start')} to {window.get('End')} only. "
        "A ticket missing here was unchanged in the window, not closed.",
    ]
    for note in feed.get("Notes") or []:
        head.append(f"- Note: {note}")
    head += ["", "## Attention", ""]
    if not owner.markers:
        head.append("No owner markers configured, so there is no attention list.")
    else:
        head += attention or ["Nothing: no activity by others on tickets that involve you."]
    head += ["", f"## Tickets ({len(rows)})", "", "| Key | Summary | Status | Assignee | Updated | New comments / changes |",
             "|---|---|---|---|---|---|"] + rows
    digest.index = "\n".join(head) + "\n"
    return digest


# ---------------------------------------------------------------- domain: watch


def parse_watch(text: str) -> dict[str, dt.datetime]:
    """Watch list: lines `KEY DATE`, or Markdown records `## KEY ...` with an `As of: dd.mm.yyyy` line.

    Activity counts as new when it is strictly after the watched date, so a bare day means
    the start of the next day.
    """
    watched: dict[str, dt.datetime] = {}
    current = None
    for line in text.splitlines():
        header = re.match(rf"^#+\s+({KEY})\b", line)
        if header:
            current = header.group(1)
            continue
        plain = re.match(rf"^\s*({KEY})\s+(\S+)\s*$", line)
        if plain:
            watched[plain.group(1)] = _after(plain.group(2))
            current = None
            continue
        as_of = re.search(r"As of:\s*(\d{1,2}\.\d{1,2}\.\d{4})", line)
        if current and as_of:
            watched[current] = _after(as_of.group(1))
            current = None
    return watched


def _after(value: str) -> dt.datetime:
    moment = parse_day(value)
    bare_day = re.fullmatch(r"\d{1,2}\.\d{1,2}\.\d{4}|\d{4}-\d{2}-\d{2}", value.strip())
    return moment + dt.timedelta(days=1) if bare_day else moment


@dataclass
class WatchReport:
    text: str
    state: dict[str, str]


def build_watch(feed: dict, watched: dict[str, dt.datetime], state: dict[str, str], owner: Owner,
                since: dt.datetime | None = None) -> WatchReport:
    """Activity after each watched key's cutoff, and comments naming the owner on other tickets.

    The cutoff is the later of the watched date and the state's mark for the key. The returned
    state marks everything up to the feed window's end as processed.
    """
    window = feed.get("Window") or {}
    end = window.get("End")
    issues = {i["Key"]: i for i in feed["Issues"]}
    out = ["# Jira feed watch report", "",
           f"Times are UTC. Feed state as of {feed.get('GeneratedAt') or '?'}; comments and changes cover {window.get('Start')} to {end} only."]
    out += [f"- Note: {n}" for n in feed.get("Notes") or []]

    found, quiet = [], 0
    for key in sorted(watched, key=_key_order):
        cutoff = max(watched[key], parse_time(state.get(key)) or EPOCH)
        issue = issues.get(key)
        if issue is None:
            quiet += 1
            continue
        events = [e for e in activity_of(issue) if e.at > cutoff]
        updated = parse_time(issue.get("Updated")) or EPOCH
        if not events and updated <= cutoff:
            quiet += 1
            continue
        block = [f"### {key}: {issue.get('Summary') or ''} ({_joined(issue.get('Status'))}, {_joined(issue.get('Assignee'))}) after {stamp(cutoff)}"]
        block += [f"- {stamp(e.at)} · {e.author} · {e.kind}: {short(e.text, 300)}" for e in events]
        if not events:
            block.append(f"- updated {stamp(updated)}, with no comment or change in the feed window (perhaps a dropped noise field)")
        found.append("\n".join(block))
    out += ["", f"## Watched tickets with new activity ({len(found)})", ""]
    out += ["\n\n".join(found)] if found else ["None."]

    mentions = []
    if owner.markers:
        floor = max(since or EPOCH, parse_time(state.get("*")) or EPOCH)
        for key, issue in issues.items():
            if key in watched:
                continue
            hits = [c for c in issue.get("Comments") or []
                    if (parse_time(c.get("Created")) or EPOCH) > floor and owner.named_in(c.get("Body"))
                    and not owner.is_owner(c.get("Author"))]
            if hits:
                block = [f"### {key}: {issue.get('Summary') or ''} ({_joined(issue.get('Status'))})"]
                block += [f"- {stamp(parse_time(c.get('Created')))} · {c.get('Author')}: {short(c.get('Body'), 300)}" for c in hits]
                mentions.append("\n".join(block))
        out += ["", f"## Comments naming you on unwatched tickets ({len(mentions)})", ""]
        out += ["\n\n".join(mentions)] if mentions else ["None."]
    else:
        out += ["", "No owner markers configured, so unwatched tickets were not searched for comments naming you."]
    out += ["", f"{quiet} watched ticket(s) without new activity in the feed window."]

    new_state = dict(state)
    end_time = parse_time(end)
    if end_time:
        for key in [*watched, "*"]:
            if end_time > (parse_time(new_state.get(key)) or EPOCH):
                new_state[key] = end
    return WatchReport("\n".join(out) + "\n", new_state)


# ---------------------------------------------------------------- I/O


def expand(paths: list[str]) -> list[Path]:
    """Files, folders (their *.json) and glob patterns, in name order without duplicates."""
    found: list[Path] = []
    for raw in paths:
        path = Path(raw)
        if path.is_dir():
            found += sorted(path.glob("*.json"))
        elif any(ch in raw for ch in "*?[") and not path.exists():
            found += sorted(Path(p) for p in glob.glob(raw))
        else:
            found.append(path)
    return list(dict.fromkeys(found))


def load_feeds(paths: list[Path]) -> tuple[list[tuple[str, dict]], bool]:
    feeds, failed = [], False
    for path in paths:
        try:
            feeds.append((path.name, check_feed(json.loads(path.read_text(encoding="utf-8-sig")), path.name)))
        except (OSError, ValueError, NotAFeed) as err:
            print(f"{path}: {err}", file=sys.stderr)
            failed = True
    return feeds, failed


def string_list(config: dict, name: str) -> tuple[str, ...] | None:
    value = config.get(name)
    if value is None:
        return None
    if not isinstance(value, list) or not all(isinstance(v, str) for v in value):
        raise ValueError(f"{name} must be a list of strings")
    return tuple(value)


def write_atomic(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(path.name + ".tmp")
    temp.write_text(text, encoding="utf-8")
    os.replace(temp, path)


def load_config(path: Path | None) -> dict:
    candidate = path or (Path(os.environ["READ_JIRA_FEED_CONFIG"]) if os.environ.get("READ_JIRA_FEED_CONFIG")
                         else DEFAULT_LOCAL / "config.json")
    if not candidate.exists():
        if path:
            raise FileNotFoundError(f"config not found: {path}")
        return {}
    return json.loads(candidate.read_text(encoding="utf-8-sig"))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Merge, digest and watch Jira JSON feed files.")
    parser.add_argument("--config", type=Path, help="JSON with owner markers and noise fields "
                        "(default: $READ_JIRA_FEED_CONFIG, else ~/.agents/local/read-jira-feed/config.json)")
    sub = parser.add_subparsers(dest="command", required=True)
    merge = sub.add_parser("merge", help="merge feed files into one feed file")
    merge.add_argument("feeds", nargs="+")
    merge.add_argument("-o", "--out", type=Path, required=True)
    digest = sub.add_parser("digest", help="one Markdown file per ticket with activity, plus INDEX.md")
    digest.add_argument("feeds", nargs="+")
    digest.add_argument("--since", required=True, help="dd.mm.yyyy, yyyy-mm-dd or an ISO timestamp")
    digest.add_argument("-o", "--out-dir", type=Path, required=True)
    watch = sub.add_parser("watch", help="new activity on watched tickets and comments naming the owner")
    watch.add_argument("feeds", nargs="+")
    watch.add_argument("--watch", type=Path, required=True, help="lines `KEY DATE`, or records `## KEY ...` with `As of:`")
    watch.add_argument("--state", type=Path, default=DEFAULT_LOCAL / "watch-state.json")
    watch.add_argument("--advance", action="store_true", help="mark the feed window as processed in the state file")
    watch.add_argument("--since", help="ignore comments naming the owner before this date on unwatched tickets")
    args = parser.parse_args(argv)

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    try:
        config = load_config(args.config)
        owner = Owner(string_list(config, "owner") or ())
        noise = string_list(config, "noise_fields") or DEFAULT_NOISE_FIELDS
    except (OSError, ValueError) as err:
        print(f"config: {err}", file=sys.stderr)
        return 2

    paths = expand(args.feeds)
    feeds, failed = load_feeds(paths)
    if not feeds:
        print("no readable feed file", file=sys.stderr)
        return 1
    merged = merge_feeds(feeds, noise)

    if args.command == "merge":
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(merged, ensure_ascii=False, indent=1), encoding="utf-8")
        n_comments = sum(len(i["Comments"]) for i in merged["Issues"])
        n_changes = sum(len(i["Changes"]) for i in merged["Issues"])
        print(f"{args.out}: {len(feeds)} file(s), {len(merged['Issues'])} tickets, {n_comments} comments, "
              f"{n_changes} changes, window {merged['Window']['Start']} to {merged['Window']['End']}")
        for note in merged["Notes"]:
            print(f"note: {note}")
    elif args.command == "digest":
        result = build_digest(merged, parse_day(args.since), owner)
        args.out_dir.mkdir(parents=True, exist_ok=True)
        root = args.out_dir.resolve()
        for name, text in result.files.items():
            target = (args.out_dir / name).resolve()
            if target.parent != root:  # keys are checked in merge; this guards the write itself
                print(f"skipped {name!r}: outside the output folder", file=sys.stderr)
                failed = True
                continue
            target.write_text(text, encoding="utf-8")
        (args.out_dir / "INDEX.md").write_text(result.index, encoding="utf-8")
        print(f"{args.out_dir / 'INDEX.md'}: {len(result.files)} ticket file(s)")
    else:
        try:
            state = json.loads(args.state.read_text(encoding="utf-8")) if args.state.exists() else {}
            if not isinstance(state, dict):
                raise ValueError("not a JSON object")
        except (OSError, ValueError) as err:
            print(f"state {args.state}: {err}; fix or delete it", file=sys.stderr)
            return 2
        watched = parse_watch(args.watch.read_text(encoding="utf-8-sig"))
        report = build_watch(merged, watched, state, owner, parse_day(args.since) if args.since else None)
        print(report.text, end="")
        if args.advance:
            if failed or merged["Status"] == "Partial":
                print("state: not advanced, because a feed file was unreadable or partial; "
                      "advance once a complete file covers the window", file=sys.stderr)
                return 1
            write_atomic(args.state, json.dumps(report.state, indent=1, sort_keys=True))
            print(f"state: marked up to {merged['Window']['End']} as processed in {args.state}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
