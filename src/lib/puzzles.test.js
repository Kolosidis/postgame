import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { ENDGAMES } from '../content/basics.js';
import { makeScore } from '../chess/analysis.js';
import { choose } from '../chess/opponent.js';

const kept = {};
globalThis.localStorage = {
  getItem: (k) => kept[k] ?? null,
  setItem: (k, v) => {
    kept[k] = v;
  },
  removeItem: (k) => {
    delete kept[k];
  },
};
const { finish, solution, tick, today, todaysPlan } = await import('./train.js');
const {
  answerDaily,
  answerPuzzle,
  bests,
  dailyPuzzle,
  dailyResult,
  levels,
  listOf,
  nextPuzzle,
  rushPuzzle,
  saveBest,
  solvedOf,
  TOPICS,
  weakSpot,
} = await import('./puzzles.js');
const load = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url)));
const all = load('../content/puzzles.json');

test('every puzzle and every drill move is legal, and the player moves last', () => {
  assert.deepEqual(
    Object.keys(all).toSorted(),
    Object.keys(TOPICS)
      .filter((t) => t !== 'mix')
      .toSorted(),
  );
  const list = listOf(all, 'mix');
  assert.equal(new Set(list.map(([id]) => id)).size, list.length);
  for (const [id, , fen, line] of list) assert.equal(solution({ fen, line }).moves.length % 2, 1, id);
  for (const [, , fen, line] of [...all.mate, ...all.mate2])
    assert.match(solution({ fen, line }).moves.at(-1).san, /#$/);
  for (const [fen, move, line] of load('../content/safe.json')) {
    const c = new Chess(fen);
    for (const u of [move, ...line.split(' ')]) c.move(u);
  }
});

test('puzzles follow the player, and a missed one comes back another day', () => {
  const list = [
    ['a', 700, '', ''],
    ['b', 720, '', ''],
    ['c', 1500, '', ''],
  ];
  assert.equal(nextPuzzle(list, () => 0)[0], 'a');
  answerPuzzle('a', true);
  answerPuzzle('b', false);
  assert.equal(solvedOf(list), 1);
  assert.equal(nextPuzzle(list, () => 0)[0], 'c'); // b waits for tomorrow
  const p = JSON.parse(kept.puzzles);
  assert.equal(p._level, 700);
  assert.deepEqual(levels(), [[today(), 700]]); // one entry a day
  kept.puzzles = JSON.stringify({ ...p, b: today() - 1 });
  assert.equal(nextPuzzle(list)[0], 'b');
  kept.puzzles = JSON.stringify({ a: 0, b: 0, c: 0 });
  assert.equal(nextPuzzle(list), null);
});

test('the plan counts up, and the streak forgives one missed day', () => {
  const run = () => {
    for (let i = 0; i < 5; i++) {
      tick('puzzles');
      tick('safe');
    }
    finish(ENDGAMES[0].id);
  };
  delete kept.plan;
  assert.deepEqual(
    todaysPlan().steps.map((s) => s.kind),
    ['puzzles', 'safe', 'endgame'],
  ); // no mistakes saved yet
  tick('puzzles');
  assert.deepEqual([todaysPlan().steps[0].done, todaysPlan().next.kind, todaysPlan().streak], [1, 'puzzles', 0]);
  run();
  run(); // more on the same day changes nothing
  assert.deepEqual([todaysPlan().next, todaysPlan().streak], [undefined, 1]);
  assert.deepEqual([todaysPlan().steps[0].extra, todaysPlan().steps[0].done], [true, 5]);
  for (const [ago, streak] of [
    [1, 5],
    [2, 5],
    [3, 1],
  ]) {
    kept.plan = JSON.stringify({ day: today() - ago, puzzles: 9, streak: 4, last: today() - ago });
    assert.equal(todaysPlan().steps[0].done, 0);
    run();
    assert.equal(todaysPlan().steps[0].extra, false); // exactly the goal
    assert.equal(todaysPlan().streak, streak, `${ago} days`);
  }
  // Every eighth day in a row brings a queen, and she stays when the streak ends.
  for (const [ago, before, after] of [
    [1, { streak: 7 }, 1],
    [1, { streak: 15, queens: 1 }, 2],
    [1, { streak: 14 }, 1], // from before the queens were counted
    [5, { streak: 12, queens: 3 }, 3],
  ]) {
    kept.plan = JSON.stringify({ day: today() - ago, last: today() - ago, ...before });
    run();
    run();
    assert.equal(todaysPlan().queens, after, JSON.stringify(before));
  }
});

test('weak opponents err more, and full strength never does', () => {
  const lines = [50, 45, 10].map((win, i) => ({ score: { ...makeScore({ cp: 0 }, 'w'), win }, pv: [`m${i}`] }));
  const share = (spread) => {
    let n = 0;
    for (let i = 0; i < 200; i++) n += choose(lines, 'w', spread, () => i / 200) === 'm0';
    return n / 200;
  };
  assert.equal(choose(lines, 'w', 0), 'm0');
  assert.ok(share(1) > 0.95 && share(30) < 0.6, `${share(1)} ${share(30)}`);
  assert.equal(
    choose(lines.toReversed(), 'b', 0.1, () => 0.5),
    'm2',
  ); // for Black, low is good
});

test('puzzle sprint gets harder and never repeats, and only a better score is kept', () => {
  const list = [
    ['a', 600],
    ['b', 700],
    ['c', 1200],
  ];
  assert.equal(rushPuzzle(list, 0, new Set(), () => 0)[0], 'a');
  assert.equal(rushPuzzle(list, 24, new Set(), () => 0)[0], 'c');
  assert.equal(rushPuzzle(list, 0, new Set(['a']), () => 0)[0], 'b');
  assert.deepEqual(
    [saveBest('rush', 5), saveBest('rush', 5), saveBest('rush', 4), bests().rush],
    [true, false, false, 5],
  );
});

test('the weak spot is the topic of most saved mistakes', () => {
  const cards = (...list) => {
    kept.cards = JSON.stringify(Object.fromEntries(list.map((c, i) => [i, { user: '', ...c }])));
  };
  cards({ idea: 'fork' }, { idea: 'pin' });
  assert.equal(weakSpot(), null); // one of each says nothing
  cards({ idea: 'fork' }, { idea: 'pin' }, { theme: 'tactics' }, { idea: 'pin', learned: true }, { theme: 'plan' });
  assert.equal(weakSpot(), 'fork');
  delete kept.cards;
});

test('the puzzle of the day changes daily, comes back late, and counts once', () => {
  const ids = [...Array(1000).keys()].map((n) => dailyPuzzle(all, today() + n)[0]);
  assert.equal(new Set(ids).size, 1000);
  assert.equal(dailyPuzzle(all)[0], ids[0]);
  delete kept.puzzles;
  assert.equal(dailyResult(), null);
  answerDaily(ids[0], today(), false);
  answerDaily(ids[0], today(), true); // a second try
  assert.equal(dailyResult(), false);
  assert.equal(JSON.parse(kept.puzzles)[ids[0]], today());
  kept.puzzles = JSON.stringify({ ...JSON.parse(kept.puzzles), _daily: today() - 1 });
  assert.equal(dailyResult(), null);
});
