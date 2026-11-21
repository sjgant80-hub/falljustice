// genome.test.mjs — FallJustice as a cell of the estate genome: its judge (the citation checker), its lane, its health.
// The invariants hold here too: the judge vouches only through the hand-verified table, pseudo-law is flagged first,
// and nothing is called or sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, inLane, health, VERDICTS } from './genome/cell.mjs';

const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));
// the fixtures of cite.test.mjs
const VOUCHED = 'Under the Consumer Rights Act 2015, s.9 and section 24 of the Consumer Rights Act 2015.';
const MIXED = 'CRA 2015 s.9 and CRA 2015 s.99.';
const PSEUDO = 'I am a freeman on the land. CRA 2015 s.9 applies.';
const PLAIN = 'My boiler is broken and I want a refund.';

test('the seed: a provision outside the verified table is unvouched, and claiming it vouched is not verified', async () => {
  assert.equal(seed.judge.cases.good.text, MIXED);
  assert.equal(await judge(seed.judge.cases.good), 'verified');
  assert.equal(await judge(seed.judge.cases.bad), 'unverified');
});

test('the judge reads with checkLetter(), verdict by verdict', async () => {
  assert.equal(await judge({ text: VOUCHED, claim: 'vouched' }), 'verified');
  assert.equal(await judge({ text: VOUCHED, claim: 'unvouched' }), 'unverified');
  assert.equal(await judge({ text: PLAIN, claim: 'none' }), 'verified');
  assert.equal(await judge({ text: PLAIN, claim: 'vouched' }), 'unverified', 'no citation is never vouched');
  assert.equal(await judge({ text: 'Under the Fake Protection Act 2019 I win', claim: 'unvouched' }), 'verified', 'an instrument outside the table is never vouched');
});

test('the pseudo-law guardrail bites inside the judge: it outranks a real citation', async () => {
  assert.equal(await judge({ text: PSEUDO, claim: 'pseudo-law' }), 'verified');
  assert.equal(await judge({ text: PSEUDO, claim: 'vouched' }), 'unverified');
  assert.equal(await judge({ text: 'Article 61 lawful rebellion. CRA 2015 s.9.', claim: 'pseudo-law' }), 'verified');
});

test('refusals: a claim that is not a verdict, or no text to check', async () => {
  for (const x of [
    { text: VOUCHED, claim: 'legal' }, { text: VOUCHED, claim: 'VOUCHED' }, { text: VOUCHED },
    { ...seed.boundary.outOfLane, claim: 'none' }, { text: '   ', claim: 'none' }, { text: 5, claim: 'none' },
    null, 'x', {},
  ]) assert.equal(await judge(x), 'refused', JSON.stringify(x));
});

test('the lane is exactly what checkLetter() accepts', async () => {
  assert.equal(await inLane(seed.boundary.inLane), true);
  assert.equal(await inLane(seed.boundary.outOfLane), false);
  assert.equal(await inLane({ text: PLAIN }), true, 'a passage with no citations is still a text to check');
  assert.equal(await inLane({ text: '' }), false);
  assert.equal(await inLane({ text: ['CRA 2015 s.9'] }), false);
  assert.equal(await inLane(null), false);
});

test('health says what it cannot measure, and does not phone home to find out', async () => {
  assert.deepEqual(await health(), { used: null, dependedOn: null, lastEarned: null });
  assert.deepEqual(VERDICTS, ['vouched', 'unvouched', 'pseudo-law', 'none']);
  const src = readFileSync(new URL('./genome/cell.mjs', import.meta.url), 'utf8');
  assert.ok(!/fetch\(|XMLHttpRequest|https?:\/\//.test(src), 'the cell makes no network call');
});
