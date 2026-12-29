import test from 'node:test';
import assert from 'node:assert/strict';

test('reviews round-trip, bad data is ignored, and the oldest is dropped when full', async () => {
  let room = Infinity;
  globalThis.localStorage = Object.defineProperties({}, {
    getItem: { value(k) { return this[k] ?? null; } },
    removeItem: { value(k) { delete this[k]; } },
    setItem: { value(k, v) { if (!(k in this) && Object.keys(this).length >= room) throw new Error('quota'); this[k] = v; } },
  });
  const { hasReview, loadReview, save, saveReview } = await import('./store.js');
  saveReview('a', [1, 2]);
  assert.deepEqual(loadReview('a', 2), [1, 2]);
  assert.equal(loadReview('a', 3), null);
  assert.equal(loadReview('none', 2), null);
  localStorage.setItem('review1:bad', '1234567890123{oops');
  assert.equal(loadReview('bad', 2), null);
  localStorage.setItem('username', 'me');
  room = 3;
  saveReview('b', [3]);
  assert.ok(hasReview('b') && !hasReview('bad') && localStorage.getItem('username') === 'me');
  assert.ok(save('settings', '{}') && !hasReview('a') && hasReview('b')); // anything else also gets room
  localStorage.removeItem('settings');
  room = 0;
  localStorage.removeItem('review1:a');
  localStorage.removeItem('review1:b');
  saveReview('c', [1]); // no room at all: must not throw
  assert.ok(!hasReview('c'));
});
