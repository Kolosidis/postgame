import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THEMES } from '../chess/analysis.js';
import { PICTURES } from './kinds.js';

test('every kind of mistake has a picture', () => {
  assert.deepEqual(Object.keys(PICTURES).sort(), Object.keys(THEMES).sort());
});
