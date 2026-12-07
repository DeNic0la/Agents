#!/usr/bin/env node
// Plans the Claude plugin step of `agents update-tools` (bin/agents). It reads two JSON files and
// prints one tab-separated line per marketplace in the installed settings.json:
//   add<TAB>name<TAB>repo<TAB>ref<TAB>plugin@name plugin@name...   the pinned ref differs from the one Claude holds (- for none)
//   update<TAB>name                                                 the refs match
//   skip<TAB>name<TAB>reason                                        nothing to compare or nothing to do
// Usage: node claude-plugin-plan.js <claude config dir>
// It only reads; bin/agents runs the `claude plugin` commands. Any unreadable file prints nothing.
'use strict';
const fs = require('fs');
const path = require('path');

const readJson = file => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
};

function plan(settings, known) {
  const lines = [];
  const markets = (settings && settings.extraKnownMarketplaces) || {};
  const enabled = (settings && settings.enabledPlugins) || {};
  for (const [name, entry] of Object.entries(markets)) {
    const want = entry && entry.source;
    const have = known && known[name] && known[name].source;
    if (!have) { lines.push(['skip', name, 'not added to Claude yet']); continue; }
    if (!want || want.source !== 'github' || !want.repo) { lines.push(['update', name]); continue; }
    if (want.ref === have.ref && want.repo === have.repo) { lines.push(['update', name]); continue; }
    const plugins = Object.keys(enabled).filter(k => enabled[k] === true && k.endsWith('@' + name));
    lines.push(['add', name, want.repo, want.ref || '-', plugins.join(' ') || '-']);
  }
  return lines;
}

if (require.main === module) {
  const dir = process.argv[2];
  if (dir) {
    const settings = readJson(path.join(dir, 'settings.json'));
    const known = readJson(path.join(dir, 'plugins', 'known_marketplaces.json'));
    for (const l of plan(settings, known)) console.log(l.join('\t'));
  }
}

module.exports = { plan };
