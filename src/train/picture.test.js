import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ATTACKS, BASICS, ENDGAMES, HABITS, MOVES } from '../content/basics.js';
import { pictureOf } from './picture.js';

const inside = (square, { from, to }) =>
  square[0] >= from[0] && square[0] <= to[0] && square[1] <= from[1] && square[1] >= to[1];

test('every lesson has a square picture that shows its idea', () => {
  for (const lesson of [...MOVES, ...BASICS, ...HABITS, ...ATTACKS, ...ENDGAMES]) {
    const picture = pictureOf(lesson);
    const { from, to, hot, arrows } = picture;
    const wide = to.charCodeAt(0) - from.charCodeAt(0);
    assert.equal(wide, from[1] - to[1], lesson.id);
    assert.ok(wide >= 3 && /^[a-h][1-8]$/.test(from) && /^[a-h][1-8]$/.test(to), lesson.id);
    if (hot) assert.ok(inside(hot, picture) && inside(arrows[0].slice(0, 2), picture), lesson.id);
  }
  const liver = pictureOf(ATTACKS.find((x) => x.id === 'a-liver'));
  assert.deepEqual([liver.from, liver.to, liver.hot], ['d8', 'g5', 'f7']);
});
