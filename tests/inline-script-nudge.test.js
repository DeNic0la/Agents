// Tests for the inline-script hook (tools/claude/hooks/inline-script-nudge.js), run the way Claude Code runs it.
// Run: node --test "tests/*.test.js"
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { execFileSync } = require('child_process');

const hook = path.join(__dirname, '..', 'tools/claude/hooks/inline-script-nudge.js');

// The hook's stdout for one Bash call; it must always exit 0.
const run = (command, tool_name = 'Bash') =>
  execFileSync(process.execPath, [hook], {
    input: JSON.stringify({ hook_event_name: 'PreToolUse', tool_name, tool_input: { command } }),
    encoding: 'utf8',
  });

const nudge = command => {
  const out = run(command);
  return out ? JSON.parse(out).hookSpecificOutput : null;
};

const lines = n => Array.from({ length: n }, (_, i) => `print(${i})`).join('\n');

test('a long python heredoc gets a nudge that leaves the call alone', () => {
  const h = nudge(`python3 - <<'PY'\n${lines(8)}\nPY`);
  assert.ok(h, 'expected a nudge');
  assert.equal(h.hookEventName, 'PreToolUse');
  assert.match(h.additionalContext, /scratchpad/);
  assert.equal(h.permissionDecision, undefined);
});

test('a long python -c body gets a nudge', () => {
  const h = nudge(`python -c "\n${lines(8)}\n" | tail -3`);
  assert.ok(h, 'expected a nudge');
  assert.match(h.additionalContext, /inline python body of 8 lines/);
});

test('long bodies in the usual shapes get a nudge', () => {
  for (const command of [
    `python3 -u - "$dir" <<'PY'\n${lines(8)}\nPY`,
    `uv run python - << EOF\n${lines(8)}\nEOF`,
    `py -3 - <<'PY'\n${lines(8)}\nPY`,
    `node --input-type=module <<'EOF'\n${lines(8)}\nEOF`,
    `python3 -u -c "\n${lines(8)}\n"`,
    `python -c "print(\\"start\\")\n${lines(8)}\n"`,
  ]) assert.ok(nudge(command), command);
});

test('a single-quoted body is measured across escaped apostrophes', () => {
  const h = nudge(`python -c 'print('\\''start'\\'')\n${lines(8)}\n'`);
  assert.ok(h, 'expected a nudge');
  assert.match(h.additionalContext, /inline python body of 9 lines and 86 characters/);
});

test('a long one-line node -e body gets a nudge', () => {
  const body = Array.from({ length: 40 }, (_, i) => `const v${i} = ${i}`).join('; ');
  const h = nudge(`node -e '${body}'`);
  assert.ok(h, 'expected a nudge');
  assert.match(h.additionalContext, /inline node body/);
});

test('a body is long above 5 lines or 400 characters', () => {
  assert.ok(nudge(`python3 - <<'PY'\n${lines(6)}\nPY`), '6 lines');
  const chars = n => `python -c "${'x'.repeat(n)}"`;
  assert.ok(nudge(chars(401)), '401 characters');
  assert.equal(run(chars(400)), '', '400 characters');
});

test('short bodies and heredocs for other programs stay silent', () => {
  for (const command of [
    `python3 - <<'PY' | tail -3\n${lines(5)}\nPY`,
    `python -c "import sys; print(sys.version)"`,
    `git commit -m "$(cat <<'EOF'\n${lines(8)}\nEOF\n)"`,
    `git status && ls -la`,
  ]) assert.equal(run(command), '', command);
});

test('other tools and unreadable input stay silent and exit 0', () => {
  assert.equal(run(`python3 - <<'PY'\n${lines(8)}\nPY`, 'PowerShell'), '');
  assert.equal(execFileSync(process.execPath, [hook], { input: 'not json', encoding: 'utf8' }), '');
});

test('a heredoc that feeds data to a script file stays silent', () => {
  assert.equal(run(`uv run tools/x.py <<'EOF'\n${lines(8)}\nEOF`), '');
  assert.equal(run(`uv run tools/x.py -c "\n${lines(8)}\n"`), '');
});
