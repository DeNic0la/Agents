'use strict';
// The retro skill's evidence script: damaged transcripts lose only the damaged part, reported as gaps.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const script = path.join(__dirname, '..', 'preset', 'skills', 'retro', 'scripts', 'session-evidence.mjs');

function line(cwd, role, text) {
  return JSON.stringify({ type: role, cwd, message: { role, content: [{ type: 'text', text }] } });
}

test('session-evidence.mjs: NUL padding, cut-off lines, empty subagents and workflow journals become gaps', () => {
  const config = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-evidence-'));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-workspace-'));
  const project = path.join(config, 'projects', 'workspace');
  const id = '11111111-2222-3333-4444-555555555555';
  const subagents = path.join(project, id, 'subagents');
  fs.mkdirSync(path.join(subagents, 'workflows', 'wf_test'), { recursive: true });

  fs.writeFileSync(path.join(project, `${id}.jsonl`), [
    line(cwd, 'user', 'do the thing'),
    '\u0000\u0000' + line(cwd, 'assistant', 'done after padding'),
    '\u0000'.repeat(32), // a line lost to padding
    '{"type":"assistant","cwd":', // cut off by a crash
  ].join('\n'));
  fs.writeFileSync(path.join(subagents, 'agent-good.jsonl'), line(cwd, 'assistant', 'child work'));
  fs.writeFileSync(path.join(subagents, 'agent-empty.jsonl'), '\u0000'.repeat(64));
  // Readable on purpose: only the file name keeps it out of the evidence.
  fs.writeFileSync(path.join(subagents, 'workflows', 'wf_test', 'journal.jsonl'), line(cwd, 'assistant', 'workflow step'));

  const out = JSON.parse(execFileSync(process.execPath, [script, '--host', 'claude', '--cwd', cwd, '--session', id],
    { env: { ...process.env, CLAUDE_CONFIG_DIR: config }, encoding: 'utf8' }));

  assert.deepEqual(out.sessions.map((s) => path.basename(s.path)), [`${id}.jsonl`, 'agent-good.jsonl']);
  assert.deepEqual(out.sessions[0].records.map((r) => r.text), ['do the thing', 'done after padding']);
  assert.equal(out.gaps.length, 4, out.gaps.join('\n'));
  assert.match(out.gaps[0], /^NUL-only JSONL line skipped at .*:3$/);
  assert.match(out.gaps[1], /^malformed JSONL line skipped at .*:4$/);
  assert.match(out.gaps[2], /^NUL-only JSONL line skipped at .*agent-empty\.jsonl:1$/);
  assert.match(out.gaps[3], /^subagent transcript without a recorded workspace skipped: .*agent-empty\.jsonl$/);
});

test('session-evidence.mjs: a subagent transcript from another workspace still aborts the run', () => {
  const config = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-evidence-'));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-workspace-'));
  const other = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-other-'));
  const project = path.join(config, 'projects', 'workspace');
  const id = '66666666-7777-8888-9999-000000000000';
  fs.mkdirSync(path.join(project, id, 'subagents'), { recursive: true });
  fs.writeFileSync(path.join(project, `${id}.jsonl`), line(cwd, 'user', 'hello'));
  fs.writeFileSync(path.join(project, id, 'subagents', 'agent-x.jsonl'), line(other, 'assistant', 'elsewhere'));

  assert.throws(() => execFileSync(process.execPath, [script, '--host', 'claude', '--cwd', cwd, '--session', id],
    { env: { ...process.env, CLAUDE_CONFIG_DIR: config }, encoding: 'utf8', stdio: 'pipe' }), /mismatched/);
});
