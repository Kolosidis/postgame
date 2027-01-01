import test from 'node:test';
import assert from 'node:assert/strict';
import { playedLike, usualLevel } from './level.js';
import { START } from './position.js';

const like = (accuracy, rating, each = 35, headers = { WhiteElo: `${rating}`, BlackElo: `${rating}` }) =>
  playedLike('w', { accuracy: { w: accuracy }, headers, moves: Array(each * 2).fill({ before: START }) });

test('a game is worth about the rating of the players, and more when the accuracy is unusual there', () => {
  assert.ok(Math.abs(like(66, 800) - 800) <= 50);
  assert.ok(like(95, 800) >= 1300 && like(95, 800) <= 1450);
  assert.deepEqual(
    [10, 20, 30].map((each) => like(90, 800, each)),
    [1000, 1150, 1250],
  ); // a short game says less
  assert.ok(like(40, 800, 10) > like(40, 800));
  assert.ok(like(40, 800) < 600);
  assert.equal(like(0, 200), 100);
  assert.deepEqual([like(99, 2800), like(99, 3300)], [3000, 3300]);
});

test('nothing is said about a short game, or without both ratings', () => {
  assert.equal(like(90, 1500, 9), null);
  assert.equal(like(90, 1500, 35, { WhiteElo: '1500' }), null);
  for (const BlackElo of ['?', '', '0', '9000']) assert.equal(like(90, 1500, 35, { WhiteElo: '1500', BlackElo }), null);
});

test('the average needs five games that have a rating', () => {
  const games = [1000, 1100, 1200, 1300].map((n) => ({ like: n }));
  assert.equal(usualLevel([...games, { like: null }, {}]), null);
  assert.deepEqual(usualLevel([...games, { like: 1400 }]), { games: 5, rating: 1200 });
});
