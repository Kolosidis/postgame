import test from 'node:test';
import assert from 'node:assert/strict';
import { makeScore, suggest } from './analysis.js';
import { castlingFor, EMPTY, place, readFen, standing, START, typedMove, withField } from './position.js';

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

test('a typed move is understood in small letters too', () => {
  const typed = (fen, text) => typedMove(fen, text)?.san;
  for (const text of ['Nf3', 'nf3', ' NF3 ', 'g1f3', 'G1F3']) assert.equal(typed(START, text), 'Nf3');
  assert.equal(typed(START, 'nf4'), undefined);
  assert.equal(typed(START, ''), undefined);
  assert.equal(typed(START, '--'), undefined);
  const castle = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  for (const text of ['O-O', 'o-o', '0-0']) assert.equal(typed(castle, text), 'O-O');
  assert.equal(typed(castle, '0-0-0'), 'O-O-O');
  const promote = '7k/P7/8/8/8/8/8/K7 w - - 0 1';
  for (const text of ['a8=q', 'a8q', 'A7A8Q']) assert.equal(typed(promote, text), 'a8=Q+');
  for (const text of ['a8', 'a7a8']) assert.equal(typed(promote, text), undefined); // which piece?
  const knights = '4k3/8/8/3p4/8/2N1N3/8/4K3 w - - 0 1'; // both can take on d5
  for (const text of ['nxd5', 'Nd5']) assert.equal(typed(knights, text), undefined);
  for (const text of ['ncxd5', 'ncd5', 'C3D5']) assert.equal(typed(knights, text), 'Ncxd5');
  const both = '4k3/8/8/8/8/2p5/1P1B4/4K3 w - - 0 1'; // a pawn and a bishop can take on c3
  assert.equal(typed(both, 'bxc3'), 'bxc3');
  assert.equal(typed(both, 'Bxc3'), 'Bxc3');
  assert.equal(typed(both, 'bc3'), undefined);
  assert.equal(typed('4k3/8/8/8/8/2p5/3B4/4K3 w - - 0 1', 'bxc3'), 'Bxc3'); // only the bishop can
});
