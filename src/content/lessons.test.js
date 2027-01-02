import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { parseRoute } from '../lib/route.js';
import { ALL, lessonFor, lessonSteps } from './lessons.js';

const game = (line) => {
  const c = new Chess();
  line.split(' ').forEach((s) => c.move(s));
  return c.history({ verbose: true });
};

test('every lesson and trap is legal, and every main-line move is explained', () => {
  assert.equal(new Set(ALL.map((l) => l.id)).size, ALL.length);
  for (const l of ALL) {
    assert.equal(parseRoute(`#/openings/${l.id}`)?.openings, l.id);
    assert.deepEqual([...new Set(l.traps.map((t) => t.kind))], ['Use it', 'Avoid it'], l.id);
    assert.ok(l.plans.white && l.plans.black && l.suits && l.level, l.id);
    assert.equal(lessonSteps(l.moves).length, l.moves.length);
    assert.ok(
      l.moves.every(([, text]) => text),
      l.id,
    );
    assert.equal(lessonFor(game(l.moves.map(([san]) => san).join(' ')), l.side).lesson.id, l.id);
    for (const t of l.traps) {
      const steps = lessonSteps(t.moves);
      const end = new Chess(steps.at(-1).fen);
      assert.equal(end.isCheckmate(), steps.at(-1).san.endsWith('#'));
    }
    for (const [san, , arrows = []] of [...l.moves, ...l.traps.flatMap((t) => t.moves)])
      assert.ok(
        arrows.every((a) => /^([a-h][1-8]){2}$/.test(a)),
        san,
      );
  }
});

test('finds the lesson for a game and where the player left it', () => {
  const x = lessonFor(game('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 Nf6'), 'black');
  assert.deepEqual([x.lesson.id, x.ply, x.played, x.instead], ['caro-kann', 12, 'Nf6', 'h6']);
  // The closest variation wins, not the main line.
  assert.equal(lessonFor(game('e4 c6 d4 d5 e5 c5'), 'black').lesson.id, 'caro-advance-c5');
  assert.equal(lessonFor(game('e4 c6 d4 d5 e5 a6'), 'black').lesson.id, 'caro-advance');
  assert.equal(lessonFor(game('e4 c6 d4 d5 e5 a6'), 'black').instead, 'Bf5');
  assert.equal(lessonFor(game('e4 c6 d4 d5 e5 Bf5 a3'), 'black').ply, undefined); // White left the line first
  assert.equal(lessonFor(game('d4 Nf6 c4 g6'), 'white'), null); // not a London
  assert.equal(lessonFor(game('e4 c6'), 'white').lesson.id, 'against-the-caro-kann');
  assert.equal(lessonFor(game('a3 e5'), 'white'), null);
  assert.equal(lessonFor(game('d4 Nf6 Nf3 d5 Bf4'), 'white').lesson.id, 'london-system'); // transposition
});
