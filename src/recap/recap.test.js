import assert from 'node:assert/strict';
import test from 'node:test';
import { capturesIn, habitsOf, sansOf } from './habits.js';
import { closest, LEGENDS } from './legends.js';
import { recapOf } from './recap.js';

const MATE = '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0';
const QUIET = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1-0';
const OPENING = '[ECOUrl "https://www.chess.com/openings/Italian-Game"]\n\n';

// Ann's games, the oldest first: [moves, Ann's result, opponent, Ann's rating, the opponent's rating]
const played = (list) =>
  list
    .map(([moves, result, foe, mine, theirs], i) => ({
      url: `x/${i}`,
      time_class: 'blitz',
      end_time: new Date(2026, 4, i + 1, 12) / 1000,
      pgn: OPENING + moves,
      white: { username: 'Ann', rating: mine, result },
      black: { username: foe, rating: theirs, result: result === 'win' ? 'resigned' : 'win' },
    }))
    .reverse();
const GAMES = played([
  [QUIET, 'resigned', 'Bob', 1500, 1500],
  [MATE, 'win', 'Bob', 1510, 1700],
  [QUIET, 'win', 'Cleo', 1530, 1400],
  [QUIET, 'win', 'Bob', 1520, 1500],
]);

test('a year of games becomes its facts', async () => {
  const recap = await recapOf(GAMES, 'ann', 2026, () => 1480);
  assert.deepEqual([recap.total, recap.won, recap.drawn, recap.lost], [4, 3, 0, 1]);
  assert.deepEqual([recap.square.name, recap.square.visits, recap.square.piece], ['e4', 4, 'P']);
  assert.deepEqual([recap.taken.total, recap.taken.lost], [1, 0]);
  assert.deepEqual([recap.rival.name, recap.rival.points, recap.rival.theirs], ['Bob', 2, 1]);
  assert.deepEqual([recap.rating.from, recap.rating.to, recap.rating.peak], [1480, 1520, 1530]);
  assert.deepEqual([recap.upset.gap, recap.upset.name], [190, 'Bob']);
  assert.equal(recap.streak.games, 3);
  assert.equal(recap.slump, null);
  assert.deepEqual(recap.mates.pieces, [['Q', 1]]);
  assert.deepEqual(
    recap.openings.map((o) => [o.name, o.side, o.games]),
    [['Italian Game', 'white', 4]],
  );
  assert.equal(recap.legend, null); // too few games to say
});

test('a new account has no earlier rating, and a year without games no recap', async () => {
  assert.equal((await recapOf(GAMES, 'Ann', 2026)).rating.from, null);
  assert.equal(await recapOf([], 'Ann', 2026), null);
});

test('a game from a set-up position does not break the recap', async () => {
  const pgn = '[SetUp "1"]\n[FEN "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1"]\n\n1. Ra8# 1-0';
  const [game] = played([['', 'win', 'Bob', 1500, 1600]]);
  const recap = await recapOf([{ ...game, pgn }], 'Ann', 2026);
  assert.match(recap.mates.board.fen, /^R5k1\//);
  assert.equal(recap.upset.board.hot, 'a8');
});

test('openings without a name are nothing to work on', async () => {
  const lost = played(Array(8).fill([QUIET, 'resigned', 'Bob', 1500, 1500]));
  const nameless = lost.map((g) => ({ ...g, pgn: g.pgn.replace('Italian-Game', 'Undefined') }));
  assert.notEqual((await recapOf(nameless, 'Ann', 2026)).focus.kind, 'opening');
});

test('captures are read from the moves alone', () => {
  assert.equal(capturesIn(sansOf(MATE)).filter(Boolean).length, 1);
  assert.equal(habitsOf(sansOf(MATE), 'white', 'Won'), null); // too short to show a style
});

test('each legend plays most like themselves', async () => {
  const { default: habits } = await import('./habits.json', { with: { type: 'json' } });
  for (const { id } of LEGENDS) {
    const mine = Object.fromEntries(
      Object.entries(habits.usual).map(([h, [mean, spread]]) => [h, mean + spread * habits.legends[id][h]]),
    );
    assert.equal(closest(mine, 100)[0].id, id);
  }
});

test('a computer or anonymous opponent is nobody you keep meeting', async () => {
  const recap = await recapOf(played(Array(3).fill([QUIET, 'win', 'Anonymous', 1500, '–'])), 'Ann', 2026);
  assert.equal(recap.rival, null);
});

test('a game that cannot be read still leaves a board to draw', async () => {
  const recap = await recapOf(played([['1. e4 e5 2. Qh8# 1-0', 'win', 'Bob', 1500, 1600]]), 'Ann', 2026);
  assert.ok(recap.upset.board.fen);
});

test('only the own moves count for the favourite square, and castling for the king', async () => {
  const game = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. O-O Nxe4 1-0';
  const { square, taken } = await recapOf(played([[game, 'win', 'Bob', 1500, 1500]]), 'Bob', 2026); // Bob is Black
  assert.deepEqual(square.counts, { e5: 1, c6: 1, f6: 1, e4: 1 });
  assert.deepEqual([taken.total, taken.pieces.at(-1)], [1, ['P', 1]]);
  const white = await recapOf(played([[game, 'win', 'Bob', 1500, 1500]]), 'Ann', 2026);
  assert.equal(white.square.counts.g1, 1);
  assert.equal(white.taken, null);
});
