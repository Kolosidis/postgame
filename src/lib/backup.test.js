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
const { makeBackup, restoreBackup } = await import('./backup.js');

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
  });
  const file = makeBackup();
  for (const k in kept) delete kept[k];
  Object.assign(kept, {
    cards: JSON.stringify({ a: card({ due: 20 }), b: card({ due: 1 }), c: card() }),
    lessons: '{"italian":5}',
  });
  await restoreBackup(file);
  const cards = JSON.parse(kept.cards);
  assert.deepEqual([cards.a.due, cards.b.due, Object.keys(cards).length], [20, 5, 3]);
  assert.deepEqual(
    [kept.username, JSON.parse(kept.settings).theme, kept.lessons, kept.trained],
    ['Ann', 'dark', '{"italian":5}', '{"fork":true}'],
  );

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
