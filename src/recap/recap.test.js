import assert from 'node:assert/strict';
import test from 'node:test';
import { capturesIn, habitsOf, sansOf } from './habits.js';
import { closest, LEGENDS, likeOf, ownerOf } from './legends.js';
import { recapOf } from './recap.js';
import { typeOf } from './type.js';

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

test('White’s favourite is an opening White chooses, not a defence', async () => {
  const named = (name, n) =>
    played(Array(n).fill([QUIET, 'win', 'Bob', 1500, 1500])).map((g) => ({
      ...g,
      pgn: g.pgn.replace('Italian-Game', name),
    }));
  const games = [
    ...named('Sicilian-Defense-Najdorf-Variation', 9),
    ...named('Italian-Game', 4),
    ...named('Queens-Gambit-Declined', 3),
    ...named('Queens-Gambit-Accepted', 2),
  ];
  const favourites = async (list) => (await recapOf(list, 'Ann', 2026)).openings.map((o) => [o.name, o.games]);
  assert.deepEqual(await favourites(games), [['Queens Gambit', 5]]);
  assert.deepEqual(await favourites(games.slice(0, 9)), []);
  // Lichess writes the line after a colon.
  const lichess = (name, n) => named('', n).map((g) => ({ ...g, pgn: `[Opening "${name}"]\n\n${QUIET}` }));
  const spanish = [...lichess('Ruy Lopez: Berlin Defense', 3), ...lichess('Ruy Lopez: Exchange Variation', 2)];
  assert.deepEqual(await favourites([...lichess('Sicilian Defense: Smith-Morra Gambit', 9), ...spanish]), [
    ['Ruy Lopez', 5],
  ]);
});

test('legends about as close make a mix, and a legend’s own account is not compared with itself', () => {
  const ranked = (...far) => far.map((f, i) => ({ id: ['karpov', 'carlsen', 'tal', 'euwe'][i], far: f }));
  const ids = (recap) => likeOf(recap).map((l) => l.id);
  assert.deepEqual(ids({ legend: ranked(10, 11, 13, 14) }), ['karpov']);
  assert.deepEqual(ids({ legend: ranked(10, 11, 11.5, 14) }), ['karpov', 'carlsen', 'tal']);
  assert.deepEqual(ids({ legend: ranked(10, 11, 13, 14), self: 'karpov' }), ['carlsen']);
  assert.deepEqual(ids({ legend: null }), []);
  assert.equal(ownerOf('https://www.chess.com/game/live/1', 'MagnusCarlsen'), 'carlsen');
  assert.equal(ownerOf('https://lichess.org/abcdefgh', 'MagnusCarlsen'), undefined);
});

test('how games end, and this year against the year before', async () => {
  const ended = (n, moves, result, how) =>
    played(Array(n).fill([moves, result, 'Bob', 1500, 1500])).map((g) => ({
      ...g,
      pgn: `[Termination "${how}"]\n${g.pgn}`,
    }));
  const now = [
    ...ended(6, MATE, 'win', 'Ann won by checkmate'),
    ...ended(5, QUIET, 'timeout', 'Bob won on time'),
    ...ended(1, QUIET, 'win', 'TimeToAbandon won by resignation'),
  ];
  const before = ended(12, QUIET, 'resigned', 'Bob won by resignation');
  const recap = await recapOf(now, 'Ann', 2026, undefined, before);
  assert.deepEqual(recap.ends, [
    ['mate', 6, 6],
    ['time', 5, 0],
    ['resigned', 1, 1],
  ]);
  assert.deepEqual(recap.versus, [
    ['games', 12, 12],
    ['score', 0, 0.58],
    ['rating', 1500, 1500],
    ['time', 0, 0.42, true],
  ]);
  assert.equal((await recapOf(now, 'Ann', 2026)).versus, null);
});

test('a comeback is a win after being a rook behind for a while, not after an exchange', async () => {
  const lostQueen = '1. e4 e5 2. Qh5 Nf6 3. Qg4 Nxg4 4. Nf3 a6 5. Nc3 b6 6. d3 c6 7. Be2 d6 1-0';
  const traded = '1. e4 d5 2. exd5 Qxd5 3. Nc3 Qxg2 4. Bxg2 Nf6 5. Nf3 Nc6 6. d4 e6 7. Be3 Bd6 1-0';
  const comebacks = async (...games) =>
    (await recapOf(played(games.map((moves) => [moves, 'win', 'Bob', 1500, 1500])), 'Ann', 2026)).comebacks;
  const found = await comebacks(lostQueen, traded);
  assert.deepEqual([found.games, found.behind, found.name], [1, 9, 'Bob']);
  assert.equal(await comebacks(traded), null);
});

test('the chess type goes by the habits that stand out and the time of day', async () => {
  const { default: habits } = await import('./habits.json', { with: { type: 'json' } });
  const usual = Object.fromEntries(Object.entries(habits.usual).map(([habit, [mean]]) => [habit, mean]));
  const at = (hour) => Array.from({ length: 24 }, (_, h) => (h === hour ? 30 : 0));
  const wild = { ...usual, checks: usual.checks * 2, captures: usual.captures * 1.2 };
  assert.equal(typeOf(wild, at(23)).name, 'The night attacker');
  assert.equal(typeOf({ ...usual, length: 3.7 }, at(8)).name, 'The morning marathoner');
  assert.equal(typeOf(usual, Array(24).fill(0)), null);
});
