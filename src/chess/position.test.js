import test from 'node:test';
import assert from 'node:assert/strict';
import { makeScore, suggest } from './analysis.js';
import { castlingFor, EMPTY, place, readFen, standing, START, withField } from './position.js';

test('positions are checked, completed and edited', () => {
  assert.equal(readFen(START), START);
  assert.equal(readFen(' 4k3/8/8/8/8/8/4P3/4K3 '), '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');
  assert.equal(readFen('4k3/8/8/8/8/8/8/4K2R w KQkq - 3 20'), '4k3/8/8/8/8/8/8/4K2R w K - 3 20'); // impossible castling goes
  const bad = {
    hello: /not a position/,
    [EMPTY]: /one king/,
    '4k3/8/8/8/8/8/8/P3K3 w - - 0 1': /Pawns/,
    'P3k3/8/8/8/8/8/8/4K3 w - - 0 1': /Pawns/,
    '4k3/8/8/8/8/8/4R3/4K3 w - - 0 1': /Black is in check/,
    '4k3/9/8/8/8/8/8/4K3 w': /not a position/,
    '4k3/8/8/8/8/8/8/4K3 x': /not complete/,
    '4k3/44p/8/8/8/8/8/4K3 w': /not complete/,
    'qqqqkqqq/qqqqqqqq/q7/8/8/8/8/4K3 b - - 0 1': /too many/,
  };
  for (const [fen, error] of Object.entries(bad)) assert.throws(() => readFen(fen), error, fen);
  let fen = place(place(EMPTY, 'e1', { type: 'k', color: 'w' }), 'g1', { type: 'k', color: 'w' });
  assert.equal(fen.split(' ')[0], '8/8/8/8/8/8/8/6K1'); // one king only
  fen = place(fen, 'g1', null);
  assert.equal(fen, EMPTY);
  assert.deepEqual(castlingFor(START), ['K', 'Q', 'k', 'q']);
  assert.deepEqual(castlingFor(place(START, 'h1', null)), ['Q', 'k', 'q']);
  assert.equal(withField(START, 1, 'b').split(' ')[1], 'b');
});

test('the best move comes with a reason', () => {
  const score = makeScore({ mate: 1 }, 'w');
  const s = suggest('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', { score, lines: [{ score, pv: ['a1a8'] }] });
  assert.deepEqual([s.san, s.reasons], ['Ra8#', ['It is checkmate.']]);
  assert.equal(standing(score), 'White can force checkmate in 1.');
  assert.equal(standing(makeScore({ cp: 300 }, 'b')), 'Black is clearly better.');
  assert.equal(standing(makeScore({ cp: 10 }, 'w')), 'The position is about equal.');
});
