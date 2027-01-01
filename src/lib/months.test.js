import assert from 'node:assert/strict';
import test from 'node:test';
import { isOver, keepMonths } from './months.js';

test('a month is over two days after its end, and later on Lichess', () => {
  assert.equal(isOver('chesscom', '2026/12', Date.UTC(2026, 11, 31)), false);
  assert.equal(isOver('chesscom', '2026/12', Date.UTC(2027, 0, 2)), false);
  assert.equal(isOver('chesscom', '2026/12', Date.UTC(2027, 0, 3)), true);
  assert.equal(isOver('chesscom', '2026/11', Date.UTC(2026, 11, 3)), true);
  assert.equal(isOver('lichess', '2026/11', Date.UTC(2026, 11, 3)), false); // a daily game can still join it
});

test('without a place to save, the site is asked', async () => {
  const fetchGames = keepMonths('chesscom', async (user, month) => [user, month]);
  assert.deepEqual(await fetchGames('Ann', '2020/01'), ['Ann', '2020/01']);
});

// Just enough of IndexedDB. With `full`, a write goes well and its transaction fails, as in browsers.
function fakeDatabase() {
  const db = { kept: new Map(), full: false };
  const transaction = () => {
    const tx = {};
    const run = (result, error) => {
      setTimeout(() => (error ? tx.onabort() : tx.oncomplete()));
      tx.error = error;
      return { result };
    };
    tx.objectStore = () => ({
      get: (key) => run(db.kept.get(key)),
      put: (value, key) => (db.full ? run(key, { name: 'QuotaExceededError' }) : run(void db.kept.set(key, value))),
      clear: () => run(db.kept.clear()),
    });
    return tx;
  };
  db.open = () => {
    const ask = { result: { transaction, close() {} } };
    setTimeout(() => ask.onsuccess());
    return ask;
  };
  return db;
}
const saving = () => new Promise((resolve) => setTimeout(resolve, 30));

test('a finished month is asked for once, and a full browser is cleared', async (t) => {
  const db = (globalThis.indexedDB = fakeDatabase());
  t.after(() => delete globalThis.indexedDB);
  let asked = 0;
  const count = async () => [++asked];
  const fetchGames = keepMonths('chesscom', count);
  await fetchGames('Ann', '2020/01');
  await saving();
  assert.deepEqual(await fetchGames('ann', '2020/01', undefined, 1000), [1]); // Chess.com has no limit
  await assert.rejects(fetchGames('Ann', '2020/01', AbortSignal.abort()), { name: 'AbortError' });

  const limited = keepMonths('lichess', count);
  await limited('Ann', '2020/01');
  await saving();
  assert.deepEqual(await limited('Ann', '2020/01', undefined, 1000), [3]); // a longer list than the one kept
  await saving();
  assert.equal(db.kept.size, 3);

  db.full = true;
  await fetchGames('Ann', '2020/02');
  await saving();
  assert.equal(db.kept.size, 0);
});
