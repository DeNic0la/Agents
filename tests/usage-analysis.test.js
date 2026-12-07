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
  fs.mkdirSync(path.join(projects, 's1', 'subagents'), { recursive: true });
  for (const n of ['foo', 'bar', 'baz', 'used', 'oldy']) fs.mkdirSync(path.join(skills, n), { recursive: true });
  const ts = h => new Date(Date.now() - h * 3600e3).toISOString();
  const assistant = (id, content, when = 2) => ({
    type: 'assistant', uuid: id, timestamp: ts(when), requestId: id,
    message: { id, model: 'm', content, usage: { input_tokens: 10, output_tokens: 5 } },
  });
  const use = (id, name, input) => ({ type: 'tool_use', id, name, input });
  const user = (uuid, text, when = 1, extra = {}) => ({ type: 'user', uuid, timestamp: ts(when), message: { content: text }, ...extra });
  const winPath = path.join(skills, 'bar', 'SKILL.md').replace(/\//g, '\\');
  const u2 = user('u2', [{ type: 'text', text: '<command-name>/used</command-name>' }]);
  const lines1 = [
    assistant('a1', [use('t1', 'Skill', { skill: 'used' })]),
    // Windows-style path under an installed skills dir counts as read; a repo checkout's copy does not
    assistant('a2', [use('t2', 'Read', { file_path: winPath }), use('t2b', 'Read', { file_path: '/repo/preset/skills/baz/SKILL.md' })]),
    user('u1', '<command-name>/foo</command-name>\n<command-message>foo</command-message>', 3),
    u2,
    user('u4', '<command-message>clear</command-message>\n<command-name>/clear</command-name>'),
    user('u5', 'please explain <command-name>/baz</command-name> to me'),
    user('u6', '<command-name>/baz</command-name>', 1, { isMeta: true }),
    user('u7', '<command-name>/baz</command-name>', 1, { isCompactSummary: true }),
    user('u8', '<command-name>/oldy</command-name>', 24 * 30),
  ];
  const noUuid = user(undefined, '<command-name>/foo</command-name>');
  delete noUuid.uuid;
  const lines2 = [
    assistant('a3', [use('t3', 'Skill', { skill: 'used' })]),
    u2, // same uuid as in the other transcript: counted once
    user('u3', '<command-name>/plug:other</command-name>'),
    noUuid,
    assistant('a5', [use('t5', 'Skill', { skill: 'plugA:baz' })]),
  ];
  const lines3 = [assistant('a4', [use('t4', 'Skill', { skill: 'used' })])];
  const w = (file, lines) => fs.writeFileSync(file, lines.map(l => JSON.stringify(l)).join('\n'));
  w(path.join(projects, 's1.jsonl'), lines1);
  w(path.join(projects, 's2.jsonl'), lines2);
  w(path.join(projects, 's1', 'subagents', 'agent-x.jsonl'), lines3);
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

test('counts Skill tool calls (incl. subagents) and slash starts, deduplicated', () => {
  const out = run([]);
  assert.match(out, /SKILLS INVOKED: .*used 4 \(tool 3, slash 1\)/);
  assert.match(out, /foo 2 \(tool 0, slash 2\)/); // one with uuid, one without
  assert.match(out, /plug:other 1 \(tool 0, slash 1\)/);
  assert.match(out, /oldy 1 \(tool 0, slash 1\)/);
});

test('non-skill slash commands go to COMMANDS, not SKILLS INVOKED', () => {
  const out = run([]);
  assert.match(out, /COMMANDS \(.*\): clear 1/);
  assert.doesNotMatch(out.split('\n').find(l => l.startsWith('SKILLS INVOKED')), /clear/);
});

test('quoted, meta and compact-summary tags are not counted; plugin skill does not mark a local one', () => {
  const out = run([]);
  assert.doesNotMatch(out.split('\n').find(l => l.startsWith('SKILLS INVOKED')), /baz 1 \(tool 0, slash 1\)/);
  assert.match(out, /UNUSED SKILLS \(2 of 5, \d+ days of transcripts found\): bar, baz/);
});

test('read-only line lists a read-but-never-started skill under an installed dir only', () => {
  const out = run([]);
  assert.match(out, /read only .*: bar\b/);
  assert.doesNotMatch(out, /read only .*baz/);
});

test('--days excludes old lines; --private keeps the skill lines', () => {
  const out = run(['--days', '7', '--private']);
  assert.match(out, /UNUSED SKILLS \(3 of 5, last 7 days\): bar, baz, oldy/);
  assert.doesNotMatch(out, /oldy 1 \(/);
  assert.match(out, /SKILLS INVOKED: .*foo 2/);
});

test('without --skills, a repo checkout\'s .claude/skills read does not count, the config dir\'s does', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-analysis-home-'));
  try {
    const home = path.join(base, 'home');
    const cfg = path.join(home, '.claude');
    for (const n of ['foo', 'bar', 'baz', 'qux', 'brace', 'rel']) fs.mkdirSync(path.join(cfg, 'skills', n), { recursive: true });
    const proj = path.join(base, 'projects', 'p');
    fs.mkdirSync(proj, { recursive: true });
    const ts = new Date(Date.now() - 3600e3).toISOString();
    const read = (id, file) => ({
      type: 'assistant', uuid: id, timestamp: ts, requestId: id,
      message: { id, model: 'm', content: [{ type: 'tool_use', id: 't' + id, name: 'Read', input: { file_path: file } }], usage: { input_tokens: 1, output_tokens: 1 } },
    });
    const bash = (id, command) => ({
      type: 'assistant', uuid: id, timestamp: ts, requestId: id,
      message: { id, model: 'm', content: [{ type: 'tool_use', id: 't' + id, name: 'Bash', input: { command } }], usage: { input_tokens: 1, output_tokens: 1 } },
    });
    const lines = [read('a1', '/repo/.claude/skills/foo/SKILL.md'), read('a2', path.join(cfg, 'skills', 'bar', 'SKILL.md')),
      bash('a3', 'cat ~/.claude/skills/baz/SKILL.md'), bash('a4', 'head -5 $HOME/.claude/skills/qux/SKILL.md'),
      bash('a5', 'cat ${HOME}/.claude/skills/brace/SKILL.md'), bash('a6', 'cat .claude/skills/rel/SKILL.md')];
    fs.writeFileSync(path.join(proj, 's.jsonl'), lines.map(l => JSON.stringify(l)).join('\n'));
    const env = { ...process.env, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: cfg };
    const r = spawnSync(process.execPath, [script, '--dir', path.join(base, 'projects')], { encoding: 'utf8', env });
    assert.strictEqual(r.status, 0, r.stderr);
    const ro = (r.stdout.match(/read only [^\n]*/) || [''])[0];
    for (const n of ['bar', 'baz', 'qux', 'brace']) assert.match(ro, new RegExp('\\b' + n + '\\b'), n + ' in: ' + ro);
    for (const n of ['foo', 'rel']) assert.doesNotMatch(ro, new RegExp('\\b' + n + '\\b'), n);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
