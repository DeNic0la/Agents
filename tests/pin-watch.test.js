// Tests for the weekly pin watch (cloud/pin-watch.js) and its workflow: tag choice, the pins it reads,
// the issue shape and the "one issue per item and version" rule, with fake GitHub clients.
// Run: node --test "tests/*.test.js"
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const w = require(path.join(root, 'cloud/pin-watch.js'));

const PIN = 'a'.repeat(40);
const NEW = 'b'.repeat(40);

test('latestTag picks the highest release tag by number, not by order', () => {
  assert.equal(w.latestTag([{ name: 'v0.9.0' }, { name: 'v0.10.2' }, { name: 'nightly' }, { name: 'v0.10.10' }, { name: 'v0.10.9-rc1' }]), 'v0.10.10');
  assert.equal(w.latestTag([{ name: 'latest' }]), null);
});

test('the current pins are read from visualize.md and the Claude settings', () => {
  const viz = w.visualizePin(fs.readFileSync(path.join(root, 'preset/concepts/external-tools/visualize.md'), 'utf8'));
  assert.match(viz.commit, /^[0-9a-f]{40}$/);
  assert.match(viz.label, /^v\d/);
  const exc = w.visualizePin(fs.readFileSync(path.join(root, 'preset/concepts/external-tools/excalidraw-mcp.md'), 'utf8'));
  assert.match(exc.commit, /^[0-9a-f]{40}$/);
  assert.match(exc.label, /^v\d/);
  const njx = w.visualizePin(fs.readFileSync(path.join(root, 'preset/concepts/external-tools/not-just-x.md'), 'utf8'));
  assert.match(njx.commit, /^[0-9a-f]{40}$/);
  assert.match(njx.label, /^v\d/);
  const settings = JSON.parse(fs.readFileSync(path.join(root, 'tools/claude/settings.json'), 'utf8'));
  assert.match(w.textfoldRef(settings), /^v\d+\.\d+\.\d+$/);
  // the work environment pins the same ref
  const work = JSON.parse(fs.readFileSync(path.join(root, 'tools/environments/work/claude/settings.json'), 'utf8'));
  assert.equal(w.textfoldRef(work), w.textfoldRef(settings));
});

test('relevantFiles keeps files under the listed paths, folders by prefix, and caps the list', () => {
  const files = ['SKILL.md', 'docs/SKILL.md', 'scripts/a.mjs', 'package.json', 'src/x.ts', 'references/y.md'].map((filename) => ({ filename }));
  const r = w.relevantFiles(files, w.ITEMS[0].paths);
  assert.deepEqual(r.shown, ['SKILL.md', 'scripts/a.mjs', 'package.json', 'references/y.md']);
  const many = Array.from({ length: 45 }, (_, i) => ({ filename: `scripts/f${i}.js` }));
  const c = w.relevantFiles(many, ['scripts/']);
  assert.equal(c.shown.length, 40);
  assert.equal(c.more, 5);
});

test('relevantFiles shows only plain paths and counts names with markdown or mentions', () => {
  const files = ['scripts/ok-1.mjs', 'scripts/`x`.js', 'references/@someone.md', 'references/[a](b).md'].map((filename) => ({ filename }));
  const r = w.relevantFiles(files, ['scripts/', 'references/']);
  assert.deepEqual(r.shown, ['scripts/ok-1.mjs']);
  assert.equal(r.more, 3);
  assert.equal(r.total, 4);
});

// A fake client: `routes` maps "METHOD path" to a value or a function.
function fake(routes) {
  const calls = [];
  const get = (method, p) => {
    calls.push(`${method} ${p}`);
    const hit = Object.keys(routes).find((k) => `${method} ${p}`.startsWith(k));
    if (!hit) throw new Error(`unexpected ${method} ${p}`);
    const v = routes[hit];
    return typeof v === 'function' ? v(p) : v;
  };
  return { calls, request: async (m, p, b) => (b ? get(m, p, b) : get(m, p)), paginate: async (p) => get('GET', p) };
}

function upstream({ viz = 'ahead', tf = 'ahead' } = {}) {
  return fake({
    'GET /repos/Aaryan1524/Visualize/tags': [{ name: 'v3.2.0' }, { name: 'v3.3.0' }],
    'GET /repos/Aaryan1524/Visualize/commits/': { sha: NEW },
    'GET /repos/Aaryan1524/Visualize/compare/': { status: viz, html_url: 'https://github.com/Aaryan1524/Visualize/compare/x...y', files: [{ filename: 'SKILL.md' }, { filename: 'gallery/a.png' }] },
    'GET /repos/excalidraw/excalidraw-mcp/tags': [{ name: 'v0.3.2' }, { name: 'v0.4.0' }],
    'GET /repos/excalidraw/excalidraw-mcp/commits/': { sha: NEW },
    'GET /repos/excalidraw/excalidraw-mcp/compare/': { status: viz, html_url: 'https://github.com/excalidraw/excalidraw-mcp/compare/x...y', files: [{ filename: 'src/server.ts' }] },
    'GET /repos/chenxiachan/textfold/tags': [{ name: 'v0.10.58' }, { name: 'v0.10.59' }],
    'GET /repos/chenxiachan/textfold/commits/': { sha: NEW },
    'GET /repos/chenxiachan/textfold/compare/': { status: tf, html_url: 'https://github.com/chenxiachan/textfold/compare/x...y', files: [{ filename: '.claude-plugin/marketplace.json' }, { filename: 'tests/t.py' }] },
    'GET /repos/farrashaykar/not-just-x/tags': [{ name: 'v0.40.0' }, { name: 'v0.41.0' }],
    'GET /repos/farrashaykar/not-just-x/commits/': { sha: NEW },
    'GET /repos/farrashaykar/not-just-x/compare/': { status: viz, html_url: 'https://github.com/farrashaykar/not-just-x/compare/x...y', files: [{ filename: 'skills/not-just-x/SKILL.md' }, { filename: 'evals/a.md' }] },
  });
}

const pins = { visualize: { commit: PIN, label: 'v3.2.0' }, excalidraw: { commit: PIN, label: 'v0.3.2' }, textfold: 'v0.10.58', notjustx: { commit: PIN, label: 'v0.40.0' } };

test('newer upstream opens one recommendation issue per item, shaped for the dispatcher', async () => {
  const issues = fake({ 'GET /repos/o/r/issues': [], 'POST /repos/o/r/issues': {} });
  const posted = [];
  issues.request = async (m, p, b) => { posted.push(b); return {}; };
  const result = await w.watch({ gh: upstream(), issuesGh: issues, repository: 'o/r', pins, label: 'origin:agent', log: () => {} });
  assert.deepEqual(result.filed, ['Bump the Visualize pin to v3.3.0', 'Bump the Excalidraw MCP pin to v0.4.0', 'Bump the TextFold pin to v0.10.59', 'Bump the not-just-x pin to v0.41.0']);
  assert.equal(posted.length, 4);
  const [viz, , tf, njx] = posted;
  assert.deepEqual(viz.labels, ['origin:agent']);
  const lines = viz.body.split('\n');
  assert.match(lines[0], /^Filed by the weekly pin watch/);
  assert.match(viz.body, /> \*\*Needs from you:\*\* Only your approval - /);
  assert.match(viz.body, /> \*\*How to answer:\*\*/);
  assert.ok(viz.body.includes(PIN) && viz.body.includes(NEW), 'current pin and candidate');
  assert.ok(viz.body.includes('compare/x...y'));
  assert.ok(viz.body.includes('`SKILL.md`') && !viz.body.includes('gallery/a.png'), 'only the paths that matter');
  assert.match(viz.body, /Bumping the pin/);
  assert.ok(tf.body.includes('`.claude-plugin/marketplace.json`') && !tf.body.includes('tests/t.py'));
  assert.ok(njx.body.includes('`skills/not-just-x/SKILL.md`') && !njx.body.includes('evals/a.md'));
  assert.ok(tf.body.includes('v0.10.58') && tf.body.includes('v0.10.59'));
});

test('an existing issue with the same title, open or closed, files nothing; a pull request does not count', async () => {
  const titles = [{ title: 'Bump the Visualize pin to v3.3.0', state: 'closed' }, { title: 'Bump the TextFold pin to v0.10.59', pull_request: {} }];
  const issues = fake({ 'GET /repos/o/r/issues': titles });
  const posted = [];
  issues.request = async (m, p, b) => { posted.push(b.title); return {}; };
  const result = await w.watch({ gh: upstream(), issuesGh: issues, repository: 'o/r', pins, log: () => {} });
  assert.deepEqual(posted, ['Bump the Excalidraw MCP pin to v0.4.0', 'Bump the TextFold pin to v0.10.59', 'Bump the not-just-x pin to v0.41.0']);
  assert.deepEqual(result.skipped, ['Bump the Visualize pin to v3.3.0']);
});

test('a pin at the latest release files nothing, whatever the commits say', async () => {
  const issues = fake({ 'GET /repos/o/r/issues': [] });
  issues.request = async () => { throw new Error('must not post'); };
  const current = { visualize: { commit: PIN, label: 'v3.3.0' }, excalidraw: { commit: PIN, label: 'v0.4.0' }, textfold: 'v0.10.59', notjustx: { commit: PIN, label: 'v0.41.0' } };
  for (const status of ['identical', 'behind', 'diverged', 'ahead']) {
    const r = await w.watch({ gh: upstream({ viz: status, tf: status }), issuesGh: issues, repository: 'o/r', pins: current, log: () => {} });
    assert.deepEqual(r.filed, [], status);
    assert.deepEqual(r.errors, [], status);
  }
});

test('a newer release is found even when the pin sits past its own release tag (diverged)', async () => {
  const issues = fake({ 'GET /repos/o/r/issues': [] });
  issues.request = async () => ({});
  const r = await w.watch({ gh: upstream({ viz: 'diverged', tf: 'diverged' }), issuesGh: issues, repository: 'o/r', pins, log: () => {} });
  assert.deepEqual(r.filed, ['Bump the Visualize pin to v3.3.0', 'Bump the Excalidraw MCP pin to v0.4.0', 'Bump the TextFold pin to v0.10.59', 'Bump the not-just-x pin to v0.41.0']);
});

test('without a version label on the pin, only a tag that is ahead of it counts', async () => {
  const issues = fake({ 'GET /repos/o/r/issues': [] });
  issues.request = async () => ({});
  const bare = { visualize: { commit: PIN, label: null }, excalidraw: { commit: PIN, label: 'v0.3.2' }, textfold: 'v0.10.58', notjustx: { commit: PIN, label: 'v0.40.0' } };
  const behind = await w.watch({ gh: upstream({ viz: 'behind' }), issuesGh: issues, repository: 'o/r', pins: bare, log: () => {} });
  assert.deepEqual(behind.filed, ['Bump the Excalidraw MCP pin to v0.4.0', 'Bump the TextFold pin to v0.10.59', 'Bump the not-just-x pin to v0.41.0']);
  const ahead = await w.watch({ gh: upstream({ viz: 'ahead' }), issuesGh: issues, repository: 'o/r', pins: bare, log: () => {} });
  assert.equal(ahead.filed.length, 4);
});

test('a dry run posts nothing, and one failing item does not stop the other', async () => {
  const issues = fake({ 'GET /repos/o/r/issues': [] });
  issues.request = async () => { throw new Error('must not post'); };
  const dry = await w.watch({ gh: upstream(), issuesGh: issues, repository: 'o/r', pins, dryRun: true, log: () => {} });
  assert.equal(dry.filed.length, 4);

  const broken = upstream();
  const real = broken.paginate;
  broken.paginate = async (p) => { if (p.includes('Visualize')) throw new Error('rate limited'); return real(p); };
  const posted = [];
  issues.request = async (m, p, b) => { posted.push(b.title); return {}; };
  const r = await w.watch({ gh: broken, issuesGh: issues, repository: 'o/r', pins, log: () => {} });
  assert.deepEqual(posted, ['Bump the Excalidraw MCP pin to v0.4.0', 'Bump the TextFold pin to v0.10.59', 'Bump the not-just-x pin to v0.41.0']);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /Visualize: rate limited/);
});

test('the workflow runs weekly and on demand, for the schedule or the owner, with narrow permissions', () => {
  const yml = fs.readFileSync(path.join(root, '.github/workflows/pin-watch.yml'), 'utf8');
  assert.match(yml, /^\s+- cron: '/m);
  assert.match(yml, /^\s+workflow_dispatch:/m);
  assert.match(yml, /github\.actor == github\.repository_owner/);
  assert.match(yml, /^permissions:\n  contents: read\n  issues: write\n/m);
  assert.match(yml, /node cloud\/pin-watch\.js/);
});
