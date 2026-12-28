// Tests for the Claude Code settings files this repo installs: the default one and each environment's.
// Run: node --test "tests/*.test.js"
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const environments = path.join(root, 'tools/environments');
const files = [
  'tools/claude/settings.json',
  ...fs.readdirSync(environments).map(name => `tools/environments/${name}/claude/settings.json`),
].filter(file => fs.existsSync(path.join(root, file)));

// The hook script a handler runs, named in its command or its args, or the whole call when it names none.
function script({ command, args = [] }) {
  const call = [command, ...args].join(' ');
  return call.match(/[\w.-]+\.(?:js|mjs|cjs|ps1|py|sh)\b/)?.[0] ?? call;
}

// The scripts registered more than once for the same event and tool, as "event tool script".
function duplicates(hooks) {
  const seen = new Set();
  const twice = new Set();
  for (const [event, groups] of Object.entries(hooks ?? {}))
    for (const { matcher, hooks: handlers } of groups)
      for (const tool of (matcher || '*').split('|'))
        for (const handler of handlers.filter(h => h.command)) {
          const key = `${event} ${tool} ${script(handler)}`;
          (seen.has(key) ? twice : seen).add(key);
        }
  return [...twice];
}

test('a script registered twice for one tool is found, also across matchers and arguments', () => {
  const handler = command => ({ type: 'command', command });
  assert.deepEqual(duplicates({ PreToolUse: [
    { matcher: 'Bash', hooks: [handler('node "x/nudge.js" python'), handler('node "x/nudge.js" node')] },
  ] }), ['PreToolUse Bash nudge.js']);
  assert.deepEqual(duplicates({ PreToolUse: [
    { matcher: 'Bash|Write', hooks: [handler('node a.js')] },
    { matcher: 'Write', hooks: [handler('node a.js')] },
  ] }), ['PreToolUse Write a.js']);
  assert.deepEqual(duplicates({ PreToolUse: [
    { matcher: 'Bash', hooks: [handler('node a.js'), handler('node b.js')] },
    { matcher: 'Write', hooks: [handler('node a.js')] },
  ] }), []);
  assert.deepEqual(duplicates({ UserPromptSubmit: [
    { hooks: [{ type: 'command', command: 'pwsh', args: ['-File', 'a.ps1'] }, { type: 'command', command: 'pwsh', args: ['-File', 'b.ps1'] }] },
  ] }), []);
});

for (const file of files)
  test(`${file} registers each hook script once per event and tool`, () => {
    const { hooks } = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
    assert.deepEqual(duplicates(hooks), []);
  });
