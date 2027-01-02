import assert from 'node:assert/strict';
import test from 'node:test';
import { seenBy } from '../recap/recap.js';
import { hardestOf, limitOf, partsOf, strengthOf, turningOf } from './stats.js';

const QUIET = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5';
const WINS_QUEEN = '1. e4 e5 2. Nf3 Qg5 3. Nxg5 a6 4. Nf3 a5 5. Nc3 a4 6. Be2 a3';
const ITALIAN = '[ECOUrl "https://www.chess.com/openings/Italian-Game"]\n';
const SICILIAN = '[ECOUrl "https://www.chess.com/openings/Sicilian-Defense"]\n';

// Ann's games as White, the oldest first: [moves, Ann's result, the opponent's rating, headers]
const views = (list) =>
  seenBy(
    'ann',
    list
      .map(([moves, result, theirs, headers = ITALIAN], i) => ({
        url: `x/${i}`,
        end_time: new Date(2026, 4, 1, 12, i) / 1000,
        pgn: `${headers}\n${moves}`,
        white: { username: 'Ann', rating: 1500 + i, result },
        black: {
          username: 'Bob',
          rating: theirs,
          result: { win: 'resigned', agreed: 'agreed' }[result] ?? 'win',
        },
      }))
      .reverse(),
  );
const many = (n, game) => Array(n).fill(game);

test('strength compares the points with what the ratings predict', () => {
  const s = strengthOf(views([...many(10, [QUIET, 'win', 1300]), ...many(20, [QUIET, 'resigned', 1700])]));
  assert.deepEqual([s.now, s.change, s.best.foe.rating, s.points], [1529, 29, 1300, 10]);
  assert.ok(s.expected > 12 && s.expected < 14); // about 10 × 0.76 and 20 × 0.27
  assert.deepEqual(
    s.levels.map((l) => l.score),
    [1, 0, 0],
  );
  assert.equal(limitOf(s.levels), 1700);
  assert.equal(limitOf([{ rating: 1500, score: 0.5 }]), null);
});

test('games without ratings are left out, and few games have no levels', () => {
  assert.equal(strengthOf(views(many(3, [QUIET, 'win', '–']))), null);
  assert.equal(strengthOf(views(many(5, [QUIET, 'win', 1500]))).levels, null);
});

test('an opening has the name of what the player chose, or of what the opponent did', () => {
  const { openings } = strengthOf(
    views([...many(5, [QUIET, 'win', 1500]), ...many(6, ['1. e4 c5', 'resigned', 1500, SICILIAN])]),
  );
  assert.deepEqual(
    openings.map((o) => [o.name, o.games, o.score, o.gain > 0]),
    [
      ['Italian Game', 5, 1, true],
      ['Against the Sicilian Defense', 6, 0, false],
    ],
  );
});

test('games go from who was ahead after the opening to their result', () => {
  const TIME = '[Termination "Bob won on time"]\n';
  const t = turningOf(
    views([
      [WINS_QUEEN, 'win', 1500],
      [WINS_QUEEN, 'timeout', 1500, TIME],
      [QUIET, 'resigned', 1500],
      [QUIET, 'agreed', 1500],
    ]),
  );
  assert.deepEqual(t.flow, [
    [1, 0, 1],
    [0, 1, 1],
    [0, 0, 0],
  ]);
  assert.deepEqual(t.won, { total: 2, of: 1 });
  assert.deepEqual(t.saved, { total: 0, of: 0 });
  assert.deepEqual(t.time, { total: 2, of: 1, up: 1 });
  assert.deepEqual(t.clock, []);
});

test('an exchange that is half done at move 15 is no lead', () => {
  const waiting = Array.from({ length: 11 }, (_, i) => `${i + 4}. ${i % 2 ? 'Ra1 Ra8' : 'Rb1 Ra7'}`).join(' ');
  const moves = `1. e4 Nf6 2. Nc3 a6 3. Nd5 a5 ${waiting} 15. h3 Nxd5 16. exd5`;
  assert.deepEqual(turningOf(views([[moves, 'win', 1500]])).flow, [
    [0, 0, 0],
    [1, 0, 0],
    [0, 0, 0],
  ]);
});

test('the clock is a share of the starting time, as long as enough games go on', () => {
  const clk = (s) => `{[%clk 0:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}]}`;
  const pgn = Array.from({ length: 6 }, (_, i) => {
    const [w, b] = i % 2 ? ['Ng1', 'Ng8'] : ['Nf3', 'Nf6'];
    return `${i + 1}. ${w} ${clk(100 - (i + 1) * 10)} ${i + 1}... ${b} ${clk(100 - (i + 1) * 5)}`;
  }).join(' ');
  const { clock } = turningOf(views(many(5, [pgn, 'win', 1500, '[TimeControl "100"]\n'])));
  assert.deepEqual(clock, [{ me: 0.5, foe: 0.75 }]);
});

test('the hardest moves are the two parts with the most mistakes for each move played', () => {
  const moves = [1, 6, 11, 16].flatMap((move, part) =>
    [true, false].flatMap((mine) =>
      Array.from({ length: 10 }, (_, i) => ({ move, mine, accuracy: mine ? 80 : 90, serious: mine && i < part })),
    ),
  );
  const parts = partsOf(moves);
  assert.deepEqual(parts[3], { me: 80, foe: 90, serious: 0.3 });
  assert.equal(parts[4], null);
  assert.equal(hardestOf(parts), 2);
  assert.equal(hardestOf(partsOf([])), null);
});
