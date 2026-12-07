// The "Needs from you" block: the first lines of every comment that waits on the owner, so
// the owner sees at a glance what is required. Pure: a description in, Markdown out.
'use strict';

const { neutralizeMarkers } = require('./markers');

const KINDS = {
  approval: 'Only your approval',
  decision: 'A decision',
  answers: 'Your answers',
  action: 'An action only you can do',
};

// Text in the block can come from an agent or an issue: one line, no mention that notifies
// someone, no `<!--` that opens a hidden comment.
const one = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/<!--/g, '<\\!--').replace(/@(?=\w)/g, '@\u200b').trim();

// Untrusted text inside the block's own wording (a record path, an agent's explanation):
// also no backtick, so it cannot close or open a code span.
const untrusted = (s) => one(s).replace(/`/g, "'");

// The approval of a spec: shared by the agent's outcome and a spec that changed after approval.
const SPEC_ASK = { kind: 'approval', ask: 'Approve the spec in the marked section of this issue.', how: 'add the `approved` label, or comment to have the spec revised' };

// `ask`: { kind: 'approval' | 'decision' | 'answers' | 'action', ask, options?: [{ name, effect }],
// recommended?, how }. Options are left out for an approval only.
function askBlock(ask) {
  if (!ask || !KINDS[ask.kind]) throw new Error(`unknown kind of ask: ${ask && ask.kind}`);
  if (!one(ask.ask)) throw new Error('an ask needs its sentence');
  if (!one(ask.how)) throw new Error('an ask needs the exact action in `how`');
  const lines = [`> **Needs from you:** ${KINDS[ask.kind]} - ${one(ask.ask)}`];
  const options = ask.kind === 'approval' ? [] : ask.options || [];
  if (options.length) lines.push(`> **Options:** ${options.map((o) => (o.effect ? `${one(o.name)} (${one(o.effect)})` : one(o.name))).join(' · ')}`);
  if (one(ask.recommended)) lines.push(`> **Recommended:** ${one(ask.recommended)}`);
  lines.push(`> **How to answer:** ${one(ask.how)}`);
  return lines.join('\n');
}

// The block above `text`, as one comment body.
const withAsk = (ask, text) => (ask ? `${neutralizeMarkers(askBlock(ask))}\n\n${text}` : text);

// What a waiting issue needs, from its labels alone (the status issue has nothing else).
function kindOfWaiting(labels, state) {
  const has = (l) => labels.includes(l);
  if (state === 'needs-approval') return KINDS.approval;
  if (state === 'needs-answer') return has('objection') ? KINDS.decision : KINDS.answers;
  if (has('paused')) return KINDS.decision;
  if (state === 'in-review' && has('merge:human')) return KINDS.decision;
  return null;
}

module.exports = { KINDS, SPEC_ASK, untrusted, askBlock, withAsk, kindOfWaiting };
