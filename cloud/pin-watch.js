// The weekly pin watch (.github/workflows/pin-watch.yml, decision 0011). No AI: it compares each
// pinned third-party item with its upstream's latest tag and, when upstream is ahead, opens one
// issue per item and version, unless an issue with that title exists already (open or closed, so a
// version the owner declined is not filed again). The issue is an agent recommendation in the
// development workflow's shape (docs/development-workflow.md): the "Needs from you" block, and the
// agent identity as author so the dispatcher labels it origin:agent. Merging a bump stays with the
// owner: it changes code that runs on the owner's machines (decision 0008).
//
// Pinned items:
//   Visualize: the "Pinned commit:" line of preset/concepts/external-tools/visualize.md
//   Excalidraw MCP: the "Pinned commit:" line of preset/concepts/external-tools/excalidraw-mcp.md
//     (its version label, e.g. v0.3.2, is the release the pin sits on or past)
//   not-just-x: the "Pinned commit:" line of preset/concepts/external-tools/not-just-x.md
//   TextFold:  extraKnownMarketplaces.textfold.source.ref in tools/claude/settings.json
// Usage: GITHUB_TOKEN=... GITHUB_REPOSITORY=owner/name node cloud/pin-watch.js [--dry-run]
// With AGENT_APP_ID and AGENT_APP_PRIVATE_KEY the issues are filed as the agent identity; without
// them as github-actions[bot] with the origin:agent label (the dispatcher ignores such issues, so
// the owner reads them but no agent picks them up).
'use strict';
const fs = require('fs');
const path = require('path');
const { createClient } = require('./dispatcher/github/client.js');
const { askBlock } = require('./dispatcher/decide/ask.js');

const root = path.join(__dirname, '..');
const MAX_FILES = 40;

const ITEMS = [
  {
    key: 'visualize',
    commitPinned: 'preset/concepts/external-tools/visualize.md',
    name: 'Visualize',
    upstream: 'Aaryan1524/Visualize',
    paths: ['SKILL.md', 'references/', 'scripts/', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml'],
    how: 'Follow "Bumping the pin" in `preset/concepts/external-tools/visualize.md`: read the diff, run `agents audit` on a partial clone of the candidate, check the `visualize` skill still matches, then change `Pinned commit:` and the audit date.',
  },
  {
    key: 'excalidraw',
    commitPinned: 'preset/concepts/external-tools/excalidraw-mcp.md',
    name: 'Excalidraw MCP',
    upstream: 'excalidraw/excalidraw-mcp',
    paths: ['src/', 'scripts/', 'package.json', 'pnpm-lock.yaml'],
    how: 'Follow the audit in `preset/concepts/external-tools/excalidraw-mcp.md`: read the diff (network calls, install scripts, the tool list), run `agents audit` on a checkout of the candidate, check the deny rule still names the upload tool, then change `Pinned commit:` and the audit date.',
  },
  {
    key: 'textfold',
    name: 'TextFold',
    upstream: 'chenxiachan/textfold',
    paths: ['.claude-plugin/', 'plugins/textfold/', 'pyproject.toml', 'requirements.txt'],
    how: 'Read the diff and the changelog, run `agents audit` on a checkout of the candidate tag, then change `ref` of `extraKnownMarketplaces.textfold` in `tools/claude/settings.json` and `tools/environments/work/claude/settings.json`. The Python tool itself updates through `uv tool upgrade` and needs no change.',
  },
  {
    key: 'notjustx',
    commitPinned: 'preset/concepts/external-tools/not-just-x.md',
    name: 'not-just-x',
    upstream: 'farrashaykar/not-just-x',
    paths: ['skills/not-just-x/'],
    how: 'Follow "Bumping the pin" in `preset/concepts/external-tools/not-just-x.md`: read the diff, run `agents audit` on a clone of the candidate, check the `not-just-x` skill still matches, then change `Pinned commit:` and the audit date. Upstream releases often, so skipping a version is fine.',
  },
];

// ---- Pure parts -------------------------------------------------------------------------------

const semver = (tag) => {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tag);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};
const newer = (a, b) => {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
};

// The highest release-style tag (v1.2.3) of a tags list, or null.
function latestTag(tags) {
  let best = null;
  for (const t of tags) {
    const v = semver(t.name);
    if (v && (!best || newer(v, best.v))) best = { v, name: t.name };
  }
  return best ? best.name : null;
}

// The pinned commit and its version label from a tool file (visualize.md, excalidraw-mcp.md, not-just-x.md).
function visualizePin(markdown) {
  const m = /^Pinned commit: `([0-9a-f]{40})`(?: \((v[\w.]+))?/m.exec(markdown);
  return m ? { commit: m[1], label: m[2] || null } : null;
}

const textfoldRef = (settings) => {
  const ref = settings && settings.extraKnownMarketplaces && settings.extraKnownMarketplaces.textfold
    && settings.extraKnownMarketplaces.textfold.source && settings.extraKnownMarketplaces.textfold.source.ref;
  return ref || null;
};

// Changed files under the paths that matter, capped.
function relevantFiles(files, paths) {
  const hit = files.map((f) => f.filename).filter((n) => paths.some((p) => (p.endsWith('/') ? n.startsWith(p) : n === p)));
  // Upstream file names go into the issue body: show only plain paths (no backticks, links or
  // mentions), and count the rest.
  const plain = hit.filter((n) => /^[\w./-]+$/.test(n));
  const shown = plain.slice(0, MAX_FILES);
  return { shown, more: hit.length - shown.length, total: hit.length };
}

const issueTitle = (item, version) => `Bump the ${item.name} pin to ${version}`;

function issueBody({ item, current, candidate, version, compareUrl, files }) {
  const ask = askBlock({
    kind: 'approval',
    ask: `Approve bumping the ${item.name} pin to ${version}.`,
    how: 'add the `approved` label, or close this issue as not planned to skip this version',
  });
  const list = files.shown.length
    ? files.shown.map((f) => `- \`${f}\``).join('\n') + (files.more ? `\n- and ${files.more} more` : '')
    : 'No file changed under the paths that matter; the diff holds other files only.';
  return [
    'Filed by the weekly pin watch (a script, no AI); a recommendation, not the owner\'s request.',
    '',
    ask,
    '',
    `**What:** ${item.name}'s upstream has a newer release than the one this repo pins.`,
    '',
    `- **Current pin:** ${current}`,
    `- **Candidate:** ${candidate} (${version})`,
    `- **Compare:** ${compareUrl}`,
    '',
    `**Changed files under the paths that matter** (${item.paths.map((p) => `\`${p}\``).join(', ')}):`,
    '',
    list,
    '',
    `**To bump:** ${item.how}`,
    '',
    'Merging a bump is the owner\'s: it changes code that runs on the owner\'s machines (`docs/decisions/0008-cloud-development-on-github-issues.md`). Nothing moves until it is merged.',
  ].join('\n');
}

// ---- GitHub -----------------------------------------------------------------------------------

async function allTags(gh, repo) {
  return gh.paginate(`/repos/${repo}/tags`);
}

// { version, commit, compareUrl, files } when upstream's latest tag is a newer release than the pin,
// else null. `base` is the pinned commit or tag; `baseVersion` its release label (v1.2.3), when known.
// Newer means a higher version number: a pin that sits past its release tag on the same branch
// (the compare says diverged or behind) is not a reason to stay silent when the next release comes.
// Without a label, only a tag that is ahead of the pin counts.
async function candidateFor(gh, item, base, baseVersion) {
  const version = latestTag(await allTags(gh, item.upstream));
  if (!version) return null;
  const commit = (await gh.request('GET', `/repos/${item.upstream}/commits/${encodeURIComponent(version)}`)).sha;
  if (commit === base || version === base) return null;
  const known = baseVersion && semver(baseVersion);
  if (known && !newer(semver(version), known)) return null; // the same release (or an older tag): quiet
  const cmp = await gh.request('GET', `/repos/${item.upstream}/compare/${encodeURIComponent(base)}...${encodeURIComponent(commit)}`);
  if (!known && cmp.status !== 'ahead') return null;
  return { version, commit, compareUrl: cmp.html_url, files: relevantFiles(cmp.files || [], item.paths) };
}

function currentPins() {
  const viz = visualizePin(fs.readFileSync(path.join(root, 'preset/concepts/external-tools/visualize.md'), 'utf8'));
  const ref = textfoldRef(JSON.parse(fs.readFileSync(path.join(root, 'tools/claude/settings.json'), 'utf8')));
  const exc = visualizePin(fs.readFileSync(path.join(root, 'preset/concepts/external-tools/excalidraw-mcp.md'), 'utf8'));
  const njx = visualizePin(fs.readFileSync(path.join(root, 'preset/concepts/external-tools/not-just-x.md'), 'utf8'));
  return { visualize: viz, excalidraw: exc, textfold: ref, notjustx: njx };
}

// Runs the watch. `gh` reads upstream, `issuesGh` reads and writes this repository's issues.
async function watch({ gh, issuesGh, repository, pins, dryRun = false, label = null, log = console.log }) {
  const existing = new Set(
    (await issuesGh.paginate(`/repos/${repository}/issues?state=all`)).filter((i) => !i.pull_request).map((i) => i.title),
  );
  const result = { filed: [], skipped: [], errors: [] };
  for (const item of ITEMS) {
    try {
      const pin = pins[item.key];
      if (!pin) throw new Error(`no pin found for ${item.name}`);
      const base = item.commitPinned ? pin.commit : pin;
      const current = item.commitPinned ? `\`${pin.commit}\`${pin.label ? ` (${pin.label})` : ''}` : `\`${pin}\``;
      const c = await candidateFor(gh, item, base, item.commitPinned ? pin.label : pin);
      if (!c) { log(`${item.name}: up to date`); continue; }
      const title = issueTitle(item, c.version);
      if (existing.has(title)) { log(`${item.name}: issue "${title}" exists`); result.skipped.push(title); continue; }
      const body = issueBody({
        item, current, candidate: item.commitPinned ? `\`${c.commit}\`` : `\`${c.version}\``, version: c.version, compareUrl: c.compareUrl, files: c.files,
      });
      if (dryRun) { log(`would open: ${title}`); result.filed.push(title); continue; }
      await issuesGh.request('POST', `/repos/${repository}/issues`, { title, body, ...(label ? { labels: [label] } : {}) });
      log(`opened: ${title}`);
      result.filed.push(title);
    } catch (err) {
      log(`${item.name}: ${err.message}`);
      result.errors.push(`${item.name}: ${err.message}`);
    }
  }
  return result;
}

async function main(env = process.env) {
  const dryRun = process.argv.includes('--dry-run');
  const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repository, GITHUB_API_URL: apiUrl } = env;
  if (!token || !repository) throw new Error('GITHUB_TOKEN and GITHUB_REPOSITORY are required');
  const opts = apiUrl ? { apiUrl } : {};
  const gh = createClient({ token, repository, ...opts });
  let issuesGh = gh;
  let label = 'origin:agent';
  if (env.AGENT_APP_ID && env.AGENT_APP_PRIVATE_KEY && !dryRun) {
    // As the agent identity, the dispatcher sets origin:agent by author; a label from the agent would be reverted.
    const { installationToken } = require('./dispatcher/platform/app-token.js');
    const { token: agentToken } = await installationToken({
      appId: env.AGENT_APP_ID, privateKeyPem: env.AGENT_APP_PRIVATE_KEY, repository, permissions: { metadata: 'read', issues: 'write' }, ...opts,
    });
    issuesGh = createClient({ token: agentToken, repository, ...opts });
    label = null;
  }
  const result = await watch({ gh, issuesGh, repository, pins: currentPins(), dryRun, label });
  if (result.errors.length) throw new Error(`pin watch failed: ${result.errors.join('; ')}`);
}

module.exports = { latestTag, visualizePin, textfoldRef, relevantFiles, issueTitle, issueBody, candidateFor, watch, ITEMS };

if (require.main === module) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
