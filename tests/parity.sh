#!/usr/bin/env bash
# Installer parity, the Linux and WSL half: installs a copy of this repo plus the fixture
# in tests/fixtures/parity/ into a temporary home with install.sh, and writes what it
# installed as sorted "kind<TAB>source<TAB>target" lines (tests/parity_list.py).
# tests/parity.ps1 does the same with install.ps1; the lists must be identical, and CI
# diffs them.
#
#   bash tests/parity.sh [OUTPUT_FILE]     (default: standard output)
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

mkdir "$TMP/repo"
tar -C "$REPO_DIR" --exclude=./.git -cf - . | tar -C "$TMP/repo" -xf -
cp -R "$REPO_DIR/tests/fixtures/parity/." "$TMP/repo/"

export HOME="$TMP/home" AGENTS_BIN_DIR="$TMP/bin"
unset CLAUDE_CONFIG_DIR CODEX_HOME COPILOT_HOME
mkdir -p "$HOME/.agents/local"
printf 'parity\n' > "$HOME/.agents/local/environment"

bash "$TMP/repo/install.sh" > "$TMP/install.log" 2>&1 || { cat "$TMP/install.log" >&2; exit 1; }
if grep -qE '^(backup|warning)' "$TMP/install.log"; then cat "$TMP/install.log" >&2; exit 1; fi

list="$(python3 -I "$REPO_DIR/tests/parity_list.py" "$TMP/repo" "$HOME")"
built="$(printf 'skill-built\tpreset/skills/parity-adapter\t.claude/skills/parity-adapter')"
printf '%s\n' "$list" | grep -qxF "$built" || { echo "parity.sh: the list lacks the built fixture skill parity-adapter" >&2; exit 1; }
if [ -n "$OUT" ]; then printf '%s\n' "$list" > "$OUT"; else printf '%s\n' "$list"; fi
