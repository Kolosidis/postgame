import test from 'node:test';
import assert from 'node:assert/strict';
import { gameRoute, parseRoute, pgnRoute, playRoute, positionRoute } from './route.js';
import { openingName } from './chesscom.js';
import { fetchGames, fetchMonths, toGame } from './lichess.js';
import { openingFamily, openingParts, phaseOf, summarise } from './patterns.js';

test('links survive a round trip and bad ones are refused', () => {
  const g = gameRoute('Some_User-1', { month: '2024/01', url: 'https://www.chess.com/game/live/123' });
  assert.deepEqual(parseRoute(`${g}/31`), { user: 'Some_User-1', month: '2024/01', id: '123', ply: 31 });
  assert.equal(parseRoute(g).ply, 0);
  assert.deepEqual(parseRoute('#/openings'), { openings: '' });
  assert.deepEqual(parseRoute('#/openings/caro-kann'), { openings: 'caro-kann' });
  assert.deepEqual(parseRoute('#/train/end-queen'), { train: 'end-queen' });
  assert.deepEqual(parseRoute('#/play'), { play: '' });
  assert.deepEqual(parseRoute(playRoute('8/8/8/4k3/8/8/4P3/4K3 w - - 0 1')), {
    play: '8/8/8/4k3/8/8/4P3/4K3 w - - 0 1',
  });
  assert.equal(
    parseRoute(playRoute('8/8/8/4k3/8/8/4P3/4K3 w - - 0 1', 'black', 1437))
      .play.split(' ')
      .at(-1),
    '1437',
  );
  const fen = '4k3/8/8/8/8/8/8/4K2R w K - 3 20';
  assert.deepEqual(parseRoute(positionRoute(fen)), { analysis: fen });
  assert.deepEqual(parseRoute('#/analysis'), { analysis: '' });
  const pgn = '[White "A / B"]\n\n1. e4 e5 1/2-1/2';
  assert.deepEqual(parseRoute(`${pgnRoute(pgn)}/2`), { pgn, side: 'white', ply: 2 });
  assert.deepEqual(parseRoute(`${pgnRoute(pgn, 'black')}/2`), { pgn, side: 'black', ply: 2 });
  assert.equal(parseRoute(pgnRoute(pgn, 'black')).side, 'black');
  for (const bad of [
    '',
    '#',
    '#/game/a/2024/1/5',
    '#/game/../../x/2024/01/5',
    '#/pgn/%E0%A4%A/1',
    '#/game/a/2024/01/x',
  ])
    assert.equal(parseRoute(bad), null, bad);
});

test('phases and opening names', () => {
  assert.equal(phaseOf('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 0), 'opening');
  assert.equal(phaseOf('r1bqk2r/8/8/8/8/8/8/R1BQK2R w - - 0 1', 30), 'middlegame');
  assert.equal(phaseOf('4k2r/8/8/8/8/8/8/R3K3 w - - 0 1', 12), 'endgame');
  const name = openingName('[ECOUrl "https://www.chess.com/openings/Sicilian-Defense-Kan-Maroczy-Bind-6.Bd3"]');
  assert.equal(name, 'Sicilian Defense Kan Maroczy Bind');
  assert.deepEqual(openingParts(name, 'white', ['e4', 'c5']), { mine: '1. e4', reply: 'Sicilian Defense' });
  assert.deepEqual(openingParts('Sicilian Defense Alapin Variation', 'black', ['e4', 'c5']), {
    mine: '1… c5 against 1. e4',
    reply: 'Sicilian Defense, Alapin Variation',
  });
  assert.equal(openingParts('Italian Game Two Knights Defense', 'white', ['e4', 'e5']).reply, '1… e5, Italian Game');
  assert.equal(openingParts('', 'black', ['a4', 'e5']).reply, 'Other moves');
});

test('patterns rank by cost, with the catch-all theme last', () => {
  const m = (theme, loss, pace) => ({ i: 1, san: 'e4', theme, loss, phase: 'opening', pace });
  const report = (mistakes, result, reply) => ({
    game: {},
    side: 'white',
    result,
    accuracy: 80,
    opening: { mine: '1. e4', reply },
    phases: { opening: { sum: 160, n: 2 } },
    mistakes,
  });
  const s = summarise([
    report([m('plan', 90), m('hanging', 20, 'rushed')], 'Won', 'Sicilian Defense'),
    report([m('mate', 30, 'trouble')], 'Drew', 'French Defense'),
  ]);
  assert.deepEqual(
    s.themes.map((t) => t.theme),
    ['mate', 'hanging', 'plan'],
  );
  assert.deepEqual(s.clock, { total: 2, rushed: 1, trouble: 1 });
  assert.deepEqual([s.openings[0].points, s.openings[0].games], [1.5, 2]);
  assert.deepEqual(
    s.openings[0].replies.map((x) => [x.name, x.points, x.games, x.improve.theme]),
    [
      ['Sicilian Defense', 1, 1, 'hanging'],
      ['French Defense', 0.5, 1, 'mate'],
    ],
  );
  assert.equal(s.phases[0].accuracy, 80);
  // Against one reply, what happens most often comes before what cost the most once.
  const [often] = summarise([report([m('mate', 90), m('hanging', 20), m('hanging', 20)], 'Lost', 'x')]).openings;
  assert.equal(often.replies[0].improve.theme, 'hanging');
});

test('Lichess games come in the same shape, and their links work', async () => {
  const line = {
    id: 'm3iItiUk',
    variant: 'standard',
    speed: 'correspondence',
    lastMoveAt: 1798555799593,
    winner: 'black',
    moves: 'e4 c5',
    players: { white: { aiLevel: 3 }, black: { user: { name: 'Ann' }, rating: 1500 } },
    pgn: '[Opening "Sicilian Defense: Closed"]\n\n1. e4 c5 0-1',
  };
  const g = toGame(line, '2026/12');
  assert.deepEqual(
    [g.white.username, g.black.result, g.white.result, g.time_class],
    ['Computer level 3', 'win', 'lose', 'daily'],
  );
  assert.equal(openingFamily(openingName(g.pgn)), 'Sicilian Defense');
  assert.equal(openingName('[Opening "?"]'), '');
  assert.deepEqual(parseRoute(`${gameRoute('Ann', g)}/7`), {
    site: 'lichess',
    user: 'Ann',
    month: '2026/12',
    id: 'm3iItiUk',
    ply: 7,
  });

  const { fetch } = globalThis;
  const answer = (status, body) => {
    globalThis.fetch = async (url) => {
      answer.url = url;
      return new Response(body, { status });
    };
  };
  answer(200, JSON.stringify({ createdAt: Date.UTC(2025, 10, 30), seenAt: Date.UTC(2026, 1, 1), count: { all: 5 } }));
  assert.deepEqual(await fetchMonths('Ann'), ['2026/02', '2026/01', '2025/12', '2025/11']);
  answer(
    200,
    `${JSON.stringify(line)}\n${JSON.stringify({ ...line, variant: 'fromPosition' })}\n${JSON.stringify({ ...line, moves: '' })}\n`,
  );
  assert.equal((await fetchGames('Ann', '2026/12')).length, 1);
  assert.match(answer.url, new RegExp(`since=${Date.UTC(2026, 11)}&until=${Date.UTC(2027, 0) - 1}`));
  answer(404, '');
  await assert.rejects(fetchMonths('nobody'), /no player/);
  globalThis.fetch = fetch;
});
