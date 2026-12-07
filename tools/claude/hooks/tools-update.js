#!/usr/bin/env node
// Claude Code SessionStart hook (matcher "startup") for the external-tools concept: starts
// `agents update-tools` detached in the background, at most once every 20 hours, so installed tools
// and plugins stay current without the owner running anything (decision 0011).
// - It returns at once and never fails the session: every error is swallowed.
// - It prints nothing, except one short line when the previous run's log has warnings, once per run.
// - State sits in the config dir, next to usage-pace.json: tools-update.stamp (when the last run
//   started), tools-update.log (that run's output) and tools-update.warned (the run already shown).
// - bin/agents is found from this file's real path (hooks are links into the checkout), else `agents`
//   on PATH. On Windows it runs under Git Bash: CLAUDE_CODE_GIT_BASH_PATH, else bin/bash.exe of the
//   Git for Windows that holds git.exe; never System32\bash.exe, which is WSL.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const childProcess = require('child_process');

const INTERVAL_MS = 20 * 3600 * 1000;

const configDirOf = env => env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');

// Git Bash on Windows, or null.
function windowsBash(env, exists = fs.existsSync) {
  const fromEnv = env.CLAUDE_CODE_GIT_BASH_PATH;
  if (fromEnv && exists(fromEnv)) return fromEnv;
  const dirs = String(env.PATH || env.Path || '').split(';').filter(Boolean);
  for (const dir of dirs) {
    if (!exists(path.win32.join(dir, 'git.exe'))) continue;
    // <root>\cmd\git.exe, <root>\bin\git.exe or <root>\mingw64\bin\git.exe: the root holds bin\bash.exe.
    let root = path.win32.dirname(dir);
    if (/^(mingw|clangarm)\d+$/i.test(path.win32.basename(root))) root = path.win32.dirname(root);
    const bash = path.win32.join(root, 'bin', 'bash.exe');
    if (exists(bash)) return bash;
  }
  return null;
}

// The command that runs `agents update-tools`: { command, args }, or null when no bash is found.
function commandFor({ platform, env, here, exists = fs.existsSync }) {
  const script = (platform === 'win32' ? path.win32 : path).join(here, '..', '..', '..', 'bin', 'agents');
  const haveScript = exists(script);
  const bash = platform === 'win32' ? windowsBash(env, exists) : 'bash';
  if (!bash) return null;
  const forBash = platform === 'win32' ? script.replace(/\\/g, '/') : script;
  return haveScript
    ? { command: bash, args: [forBash, 'update-tools'] }
    : { command: bash, args: ['-c', 'agents update-tools'] };
}

const readText = file => { try { return fs.readFileSync(file, 'utf8'); } catch { return ''; } };
const warningsIn = text => text.split(/\r?\n/).filter(l => /^warning:/.test(l)).length;

// deps (all optional, for the tests): now, env, platform, here, spawn, exists, write.
function run(deps = {}) {
  const now = deps.now === undefined ? Date.now() : deps.now;
  const env = deps.env || process.env;
  const platform = deps.platform || process.platform;
  const here = deps.here || path.dirname(fs.realpathSync(__filename));
  const spawn = deps.spawn || childProcess.spawn;
  const write = deps.write || (s => process.stdout.write(s));
  const exists = deps.exists || fs.existsSync;
  const dir = configDirOf(env);
  const stamp = path.join(dir, 'tools-update.stamp');
  const log = path.join(dir, 'tools-update.log');
  const warned = path.join(dir, 'tools-update.warned');
  const out = { message: null, spawned: false };

  // The previous run's warnings, once: its log is replaced below.
  const before = readText(log);
  const count = warningsIn(before);
  if (count > 0 && readText(warned).trim() !== readText(stamp).trim()) {
    out.message = `agents update-tools: ${count} warning${count > 1 ? 's' : ''} in the last run, see ${log}`;
    try { fs.writeFileSync(warned, readText(stamp)); } catch {}
  }

  const last = Number(readText(stamp).trim());
  if (Number.isFinite(last) && last > 0 && now - last < INTERVAL_MS && now >= last) {
    if (out.message) write(JSON.stringify({ systemMessage: out.message }));
    return out;
  }

  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(stamp, String(now));
    const cmd = commandFor({ platform, env, here, exists });
    if (!cmd) {
      fs.writeFileSync(log, 'warning: no bash found to run agents update-tools (set CLAUDE_CODE_GIT_BASH_PATH)\n');
    } else {
      const fd = fs.openSync(log, 'w');
      const child = spawn(cmd.command, cmd.args, { detached: true, stdio: ['ignore', fd, fd], windowsHide: true, env });
      if (child && typeof child.on === 'function') child.on('error', () => {});
      if (child && typeof child.unref === 'function') child.unref();
      try { fs.closeSync(fd); } catch {}
      out.spawned = true;
    }
  } catch {}
  if (out.message) write(JSON.stringify({ systemMessage: out.message }));
  return out;
}

if (require.main === module) {
  let data = '';
  process.stdin.on('data', c => (data += c));
  process.stdin.on('end', () => {
    try { run(); } catch {}
    process.exit(0);
  });
  process.stdin.on('error', () => process.exit(0));
}

module.exports = { run, windowsBash, commandFor, INTERVAL_MS };
