// Tests for the tools-update hook (tools/claude/hooks/tools-update.js): the 20-hour stamp, the
// detached spawn (mocked here), Git Bash resolution on Windows and silence on success.
// Run: node --test "tests/*.test.js"
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const hookFile = path.join(__dirname, '..', 'tools/claude/hooks/tools-update.js');
const { run, windowsBash, commandFor, INTERVAL_MS } = require(hookFile);

const HOUR = 3600 * 1000;
const NOW = Date.UTC(2026, 11, 7, 12);

// A config dir, a fake checkout and a recording spawn.
function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tools-update-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const config = path.join(dir, 'config');
  const here = path.join(dir, 'checkout', 'tools', 'claude', 'hooks');
  fs.mkdirSync(here, { recursive: true });
  fs.mkdirSync(path.join(dir, 'checkout', 'bin'));
  fs.writeFileSync(path.join(dir, 'checkout', 'bin', 'agents'), '#!/usr/bin/env bash\n');
  const calls = [];
  const spawn = (command, args, options) => { calls.push({ command, args, options }); return { on() {}, unref() {} }; };
  const written = [];
  const deps = { now: NOW, env: { CLAUDE_CONFIG_DIR: config }, platform: 'linux', here, spawn, write: s => written.push(s) };
  return { dir, config, here, calls, written, deps, stamp: path.join(config, 'tools-update.stamp'), log: path.join(config, 'tools-update.log') };
}

test('a fresh stamp skips the run and prints nothing', t => {
  const s = setup(t);
  fs.mkdirSync(s.config, { recursive: true });
  fs.writeFileSync(s.stamp, String(NOW - 5 * HOUR));
  run(s.deps);
  assert.equal(s.calls.length, 0);
  assert.deepEqual(s.written, []);
  assert.equal(fs.readFileSync(s.stamp, 'utf8'), String(NOW - 5 * HOUR));
});

test('a stale or missing stamp starts update-tools detached and writes the stamp', t => {
  for (const age of [null, INTERVAL_MS + HOUR]) {
    const s = setup(t);
    if (age !== null) { fs.mkdirSync(s.config, { recursive: true }); fs.writeFileSync(s.stamp, String(NOW - age)); }
    const out = run(s.deps);
    assert.equal(out.spawned, true);
    assert.equal(s.calls.length, 1);
    const { command, args, options } = s.calls[0];
    assert.equal(command, 'bash');
    assert.deepEqual(args, [path.join(s.here, '..', '..', '..', 'bin', 'agents'), 'update-tools']);
    assert.equal(options.detached, true);
    assert.equal(options.stdio[0], 'ignore');
    assert.equal(fs.readFileSync(s.stamp, 'utf8'), String(NOW));
    assert.deepEqual(s.written, []);
  }
});

test('without a bin/agents next to the hook it runs agents from PATH', t => {
  const s = setup(t);
  fs.rmSync(path.join(s.dir, 'checkout', 'bin'), { recursive: true });
  run(s.deps);
  assert.deepEqual(s.calls[0].args, ['-c', 'agents update-tools']);
});

test('a spawn that throws never fails the session', t => {
  const s = setup(t);
  s.deps.spawn = () => { throw new Error('no such file'); };
  assert.doesNotThrow(() => run(s.deps));
  assert.deepEqual(s.written, []);
});

// Windows paths from parts, so a drive letter never sits next to a backslash in this file.
const win = (...parts) => parts.join('\\');
const DRIVE = 'C:';

test('Windows uses CLAUDE_CODE_GIT_BASH_PATH when it exists', () => {
  const bash = win('D:', 'tools', 'Git', 'bin', 'bash.exe');
  const exists = p => p === bash;
  assert.equal(windowsBash({ CLAUDE_CODE_GIT_BASH_PATH: bash, PATH: win(DRIVE, 'Windows', 'System32') }, exists), bash);
});

test('Windows finds bash.exe next to git, never the WSL one in System32', () => {
  const git = win(DRIVE, 'Program Files', 'Git');
  const sys32 = win(DRIVE, 'Windows', 'System32');
  const exists = p => [win(git, 'cmd', 'git.exe'), win(git, 'bin', 'bash.exe'), win(sys32, 'bash.exe')].includes(p);
  assert.equal(windowsBash({ PATH: [sys32, win(git, 'cmd')].join(';') }, exists), win(git, 'bin', 'bash.exe'));
  // git on PATH through its bin folder
  const g = win(DRIVE, 'G');
  const viaBin = p => [win(g, 'bin', 'git.exe'), win(g, 'bin', 'bash.exe')].includes(p);
  assert.equal(windowsBash({ PATH: win(g, 'bin') }, viaBin), win(g, 'bin', 'bash.exe'));
  // only the WSL bash is there: no Git Bash
  assert.equal(windowsBash({ PATH: sys32 }, p => p === win(sys32, 'bash.exe')), null);
});

test('Windows hands bash a forward-slash path to bin/agents, and stops when there is no Git Bash', () => {
  const here = win(DRIVE, 'repo', 'tools', 'claude', 'hooks');
  const bash = win(DRIVE, 'Git', 'bin', 'bash.exe');
  const env = { CLAUDE_CODE_GIT_BASH_PATH: bash };
  const cmd = commandFor({ platform: 'win32', env, here, exists: () => true });
  assert.equal(cmd.command, bash);
  assert.ok(!cmd.args[0].includes('\\'), cmd.args[0]);
  assert.equal(cmd.args[1], 'update-tools');
  assert.equal(commandFor({ platform: 'win32', env: { PATH: '' }, here, exists: () => false }), null);
});

test('no bash on Windows is logged as a warning, not spawned', t => {
  const s = setup(t);
  s.deps.platform = 'win32';
  s.deps.exists = () => false;
  const out = run(s.deps);
  assert.equal(out.spawned, false);
  assert.match(fs.readFileSync(s.log, 'utf8'), /^warning: no bash found/);
});

test('a clean last run prints nothing, a run with warnings prints one line, once', t => {
  const s = setup(t);
  fs.mkdirSync(s.config, { recursive: true });
  fs.writeFileSync(s.stamp, String(NOW - 25 * HOUR));
  fs.writeFileSync(s.log, 'updated maigret\nskipped textfold: not installed\n');
  run(s.deps);
  assert.deepEqual(s.written, [], 'silent on success');

  fs.writeFileSync(s.stamp, String(NOW - 25 * HOUR));
  fs.writeFileSync(s.log, 'updated maigret\nwarning: textfold update failed (exit 1)\n  boom\n');
  s.deps.now = NOW + HOUR;
  run(s.deps);
  assert.equal(s.written.length, 1);
  const msg = JSON.parse(s.written[0]).systemMessage;
  assert.match(msg, /1 warning in the last run/);
  assert.ok(!msg.includes('\n'));

  // the next session within the interval does not repeat it
  s.written.length = 0;
  run({ ...s.deps, now: NOW + 2 * HOUR });
  assert.deepEqual(s.written, []);
});

test('run as a process it reads stdin, exits 0 and prints nothing on success', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tools-update-proc-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'tools-update.stamp'), String(Date.now()));
  const out = execFileSync(process.execPath, [hookFile], {
    input: JSON.stringify({ hook_event_name: 'SessionStart', source: 'startup' }),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir },
  });
  assert.equal(out, '');
});
