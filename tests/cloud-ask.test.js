// Tests for the "Needs from you" block (cloud/dispatcher/decide/ask.js).
// Run: node --test "tests/*.test.js"
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const { askBlock, withAsk, kindOfWaiting, KINDS } = require(path.join(__dirname, '..', 'cloud/dispatcher/decide/ask.js'));

test('ask: an approval is two lines of need and answer, with no options', () => {
  const block = askBlock({ kind: 'approval', ask: 'Approve the spec.', options: [{ name: 'x' }], how: 'add the `approved` label' });
  assert.equal(block, '> **Needs from you:** Only your approval - Approve the spec.\n> **How to answer:** add the `approved` label');
});

test('ask: a decision lists its options and what each does, then the recommendation', () => {
  const block = askBlock({
    kind: 'decision',
    ask: 'Pick a scope.',
    options: [{ name: 'add `budget:extend`', effect: 'one more cap' }, { name: 'a smaller scope' }],
    recommended: 'smaller scope, it is cheaper',
    how: 'comment',
  });
  assert.deepEqual(block.split('\n'), [
    '> **Needs from you:** A decision - Pick a scope.',
    '> **Options:** add `budget:extend` (one more cap) · a smaller scope',
    '> **Recommended:** smaller scope, it is cheaper',
    '> **How to answer:** comment',
  ]);
});

test('ask: every kind has its wording, and whitespace in a field is one space', () => {
  assert.deepEqual(Object.values(KINDS), ['Only your approval', 'A decision', 'Your answers', 'An action only you can do']);
  assert.match(askBlock({ kind: 'answers', ask: 'Two\nlines  here', how: 'comment' }), /Your answers - Two lines here\n/);
  assert.match(askBlock({ kind: 'action', ask: 'Stop it.', how: 'open the link' }), /An action only you can do - Stop it\./);
});

test('ask: a block without a known kind, a sentence or an action is an error', () => {
  assert.throws(() => askBlock({ kind: 'maybe', ask: 'x', how: 'y' }), /unknown kind/);
  assert.throws(() => askBlock({ kind: 'answers', ask: ' ', how: 'y' }), /sentence/);
  assert.throws(() => askBlock({ kind: 'answers', ask: 'x' }), /`how`/);
  assert.throws(() => askBlock(null), /unknown kind/);
});

test('ask: the block sits above the text, and no ask leaves the text alone', () => {
  assert.equal(withAsk(null, 'text'), 'text');
  assert.equal(withAsk({ kind: 'answers', ask: 'a', how: 'b' }, 'text'), '> **Needs from you:** Your answers - a\n> **How to answer:** b\n\ntext');
});

test('ask: the status issue derives the kind from the labels', () => {
  assert.equal(kindOfWaiting(['needs-approval'], 'needs-approval'), 'Only your approval');
  assert.equal(kindOfWaiting(['needs-answer'], 'needs-answer'), 'Your answers');
  assert.equal(kindOfWaiting(['needs-answer', 'objection'], 'needs-answer'), 'A decision');
  assert.equal(kindOfWaiting(['in-progress', 'paused'], 'in-progress'), 'A decision');
  assert.equal(kindOfWaiting(['in-review', 'merge:human'], 'in-review'), 'A decision');
  assert.equal(kindOfWaiting(['in-progress'], 'in-progress'), null);
});

test('ask: text from an agent or an issue cannot mention, hide a comment or break a code span', () => {
  const { untrusted } = require(path.join(__dirname, '..', 'cloud/dispatcher/decide/ask.js'));
  const block = askBlock({ kind: 'decision', ask: 'Pick, @owner <!-- spec:end --> now.', options: [{ name: '@x', effect: 'a <!-- y' }], recommended: 'ok @them', how: 'comment' });
  assert.doesNotMatch(block, /<!--/);
  assert.doesNotMatch(block, /@(?=\w)/);
  assert.equal(block.split('\n').length, 4, 'a newline in a field cannot start a line outside the quote');
  assert.equal(untrusted('a`b`@c <!-- d\n> e'), "a'b'@\u200bc <\\!-- d > e");
});
