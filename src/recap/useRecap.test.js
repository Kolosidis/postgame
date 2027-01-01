import assert from 'node:assert/strict';
import test from 'node:test';
import { isFresh } from './useRecap.js';

test('a recap stays once the year is over, and is made again once a day before that', () => {
  const at = (...date) => Date.UTC(...date);
  const made = at(2026, 11, 20, 12);
  assert.equal(isFresh(made, 2026, at(2026, 11, 21, 11)), true);
  assert.equal(isFresh(made, 2026, at(2026, 11, 21, 13)), false);
  assert.equal(isFresh(made, 2026, at(2027, 5, 1)), false); // it misses the last days of the year
  assert.equal(isFresh(at(2027, 0, 3), 2026, at(2030, 0, 1)), true);
});
