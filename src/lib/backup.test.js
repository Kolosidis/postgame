import test from 'node:test';
import assert from 'node:assert/strict';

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
const { backupDue, makeBackup, putOffBackup, restoreBackup } = await import('./backup.js');
const { today } = await import('./train.js');

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const card = (change) => ({
  user: 'ann',
  loss: 20,
  theme: 'plan',
  idea: null,
  route: '#/game/1',
  best: { san: 'e4', reasons: ['It claims space.'] },
  move: { before: START, color: 'w', san: 'a3' },
  before: { score: { win: 52 }, lines: [{ pv: ['e2e4'] }] },
  streak: 1,
  due: 10,
  ...change,
});

test('a backup comes back, merges with newer work, and damaged entries stay out', async () => {
  Object.assign(kept, {
    username: 'Ann',
    settings: '{"theme":"dark"}',
    cards: JSON.stringify({ a: card(), b: card({ due: 5 }) }),
    lessons: '{"italian":3}',
    trained: '{"fork":true}',
    plan: '{"streak":4,"last":9,"queens":1}',
  });
  const file = makeBackup();
  for (const k in kept) delete kept[k];
  Object.assign(kept, {
    cards: JSON.stringify({ a: card({ due: 20 }), b: card({ due: 1 }), c: card() }),
    lessons: '{"italian":5}',
    plan: '{"streak":2,"last":8,"queens":3}',
  });
  await restoreBackup(file);
  const cards = JSON.parse(kept.cards);
  assert.deepEqual([cards.a.due, cards.b.due, Object.keys(cards).length], [20, 5, 3]);
  assert.deepEqual(
    [kept.username, JSON.parse(kept.settings).theme, kept.lessons, kept.trained],
    ['Ann', 'dark', '{"italian":5}', '{"fork":true}'],
  );

  assert.deepEqual(JSON.parse(kept.plan), { streak: 4, last: 9, queens: 3 }); // queens are never lost
  for (const [mine, theirs, after] of [
    [
      { streak: 8, last: 9, queens: 1 },
      { streak: 7, last: 8, queens: 0 },
      { streak: 8, last: 9, queens: 1 },
    ],
    [
      { streak: 1, last: 9, queens: 0 },
      { streak: 20, last: 8 },
      { streak: 20, last: 8, queens: 2 },
    ], // an old backup
    [
      { streak: 16, last: 5 },
      { streak: 3, last: 9, queens: 0 },
      { streak: 3, last: 9, queens: 2 },
    ],
  ]) {
    kept.plan = JSON.stringify(mine);
    await restoreBackup(JSON.stringify({ app: 'postgame', username: 'Ann', plan: theirs }));
    assert.deepEqual(JSON.parse(kept.plan), after);
  }

  const before = kept.cards;
  await restoreBackup(
    JSON.stringify({
      app: 'postgame',
      username: '<b>',
      settings: { theme: 1, other: 'x' },
      log: { x: { route: 'https://bad' } },
      cards: {
        d: card({ route: 'https://bad' }),
        e: card({ idea: 'nothing' }),
        f: {},
        g: null,
        h: card({ move: { before: 'x', color: 'w', san: 'a3' } }),
      },
    }),
  );
  assert.deepEqual(
    [kept.cards, kept.log, kept.username, JSON.parse(kept.settings).theme, JSON.parse(kept.settings).other],
    [before, '{}', 'Ann', 'dark', undefined],
  );
  for (const bad of ['', '[]', '{}', 'null']) await assert.rejects(restoreBackup(bad), /not a Postgame backup/);
});

test('a backup is due once there is enough to lose, and again a month after the last one', () => {
  for (const k in kept) delete kept[k];
  const entries = (n) => JSON.stringify(Object.fromEntries([...Array(n).keys()].map((i) => [`id${i}`, 0])));
  assert.equal(backupDue(), false); // nothing saved yet
  Object.assign(kept, { cards: entries(4), log: entries(3), puzzles: entries(2) });
  assert.equal(backupDue(), false);
  kept.puzzles = entries(3);
  assert.equal(backupDue(), true);
  putOffBackup();
  assert.equal(backupDue(), false);
  kept.backup = String(today() - 29);
  assert.equal(backupDue(), false);
  kept.backup = String(today() - 30);
  assert.equal(backupDue(), true);
});

test('an older backup leaves the ratings of reviewed games alone', async () => {
  const game = { user: 'ann', date: '', foe: 'Bob', result: 'Won', route: '#/game/1', accuracy: 80, serious: 1 };
  kept.log = JSON.stringify({ a: { ...game, like: 1200 }, b: game });
  const log = { a: game, b: { ...game, like: 1300 }, c: { ...game, like: '1500' } };
  await restoreBackup(JSON.stringify({ app: 'postgame', log }));
  const after = Object.entries(JSON.parse(kept.log)).map(([id, g]) => [id, g.like]);
  assert.deepEqual(after, [
    ['a', 1200],
    ['b', 1300],
  ]);
});
