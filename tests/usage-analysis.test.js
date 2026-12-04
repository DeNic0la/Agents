'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const script = path.join(__dirname, '..', 'tools', 'claude', 'skills', 'usage-review', 'scripts', 'usage-analysis.js');

function fixture() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-analysis-'));
  const projects = path.join(base, 'projects', 'proj');
  const skills = path.join(base, 'skills');
  fs.mkdirSync(projects, { recursive: true });
  for (const n of ['foo', 'bar', 'baz', 'used']) fs.mkdirSync(path.join(skills, n), { recursive: true });
  const ts = n => new Date(Date.now() - n * 3600e3).toISOString();
  const assistant = (id, content) => ({
    type: 'assistant', uuid: id, timestamp: ts(2), requestId: id,
    message: { id, model: 'm', content, usage: { input_tokens: 10, output_tokens: 5 } },
  });
  const use = (id, name, input) => ({ type: 'tool_use', id, name, input });
  const lines1 = [
    assistant('a1', [use('t1', 'Skill', { skill: 'used' })]),
    assistant('a2', [use('t2', 'Read', { file_path: '/x/skills/bar/SKILL.md' })]),
    { type: 'user', uuid: 'u1', timestamp: ts(3), message: { content: '<command-name>/foo</command-name>\n<command-message>foo</command-message>' } },
    { type: 'user', uuid: 'u2', timestamp: ts(1), message: { content: [{ type: 'text', text: '<command-name>/used</command-name>' }] } },
  ];
  const lines2 = [
    assistant('a3', [use('t3', 'Skill', { skill: 'used' })]),
    { type: 'user', uuid: 'u3', timestamp: ts(1), message: { content: '<command-name>/plug:other</command-name>' } },
  ];
  fs.writeFileSync(path.join(projects, 's1.jsonl'), lines1.map(l => JSON.stringify(l)).join('\n'));
  fs.writeFileSync(path.join(projects, 's2.jsonl'), lines2.map(l => JSON.stringify(l)).join('\n'));
  return { base, dir: path.join(base, 'projects'), skills };
}

function run(extra) {
  const f = fixture();
  try {
    const r = spawnSync(process.execPath, [script, '--dir', f.dir, '--skills', f.skills, ...extra], { encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr);
    return r.stdout;
  } finally {
    fs.rmSync(f.base, { recursive: true, force: true });
  }
}

test('counts Skill tool calls and slash starts', () => {
  const out = run([]);
  assert.match(out, /SKILLS INVOKED: .*used 3 \(tool 2, slash 1\)/);
  assert.match(out, /foo 1 \(tool 0, slash 1\)/);
  assert.match(out, /plug:other 1 \(tool 0, slash 1\)/);
});

test('lists unused skills and read-only skills', () => {
  const out = run([]);
  assert.match(out, /UNUSED SKILLS \(2 of 4, \d+ days of transcripts found\): bar, baz/);
  assert.match(out, /read only .*: bar\b/);
  assert.doesNotMatch(out, /read only .*baz/);
});

test('--days sets the period and --private keeps the skill lines', () => {
  const out = run(['--days', '7', '--private']);
  assert.match(out, /UNUSED SKILLS \(2 of 4, last 7 days\): bar, baz/);
  assert.match(out, /SKILLS INVOKED: .*foo 1/);
});
