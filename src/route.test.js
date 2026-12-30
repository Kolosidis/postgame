import test from 'node:test';
import assert from 'node:assert/strict';
import { gameRoute, parseRoute, pgnRoute, positionRoute } from './route.js';
import { openingName } from './chesscom.js';
import { openingFamily, phaseOf, summarise } from './patterns.js';

test('links survive a round trip and bad ones are refused', () => {
  const g = gameRoute('Some_User-1', { month: '2024/01', url: 'https://www.chess.com/game/live/123' });
  assert.deepEqual(parseRoute(`${g}/31`), { user: 'Some_User-1', month: '2024/01', id: '123', ply: 31 });
  assert.equal(parseRoute(g).ply, 0);
  assert.deepEqual(parseRoute('#/openings'), { openings: '' });
  assert.deepEqual(parseRoute('#/openings/caro-kann'), { openings: 'caro-kann' });
  assert.deepEqual(parseRoute('#/train/end-queen'), { train: 'end-queen' });
  assert.deepEqual(parseRoute('#/play'), { play: true });
  const fen = '4k3/8/8/8/8/8/8/4K2R w K - 3 20';
  assert.deepEqual(parseRoute(positionRoute(fen)), { analysis: fen });
  assert.deepEqual(parseRoute('#/analysis'), { analysis: '' });
  const pgn = '[White "A / B"]\n\n1. e4 e5 1/2-1/2';
  assert.deepEqual(parseRoute(`${pgnRoute(pgn)}/2`), { pgn, side: 'white', ply: 2 });
  assert.deepEqual(parseRoute(`${pgnRoute(pgn, 'black')}/2`), { pgn, side: 'black', ply: 2 });
  assert.equal(parseRoute(pgnRoute(pgn, 'black')).side, 'black');
  for (const bad of ['', '#', '#/game/a/2024/1/5', '#/game/../../x/2024/01/5', '#/pgn/%E0%A4%A/1', '#/game/a/2024/01/x']) assert.equal(parseRoute(bad), null, bad);
});

test('phases and opening names', () => {
  assert.equal(phaseOf('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 0), 'opening');
  assert.equal(phaseOf('r1bqk2r/8/8/8/8/8/8/R1BQK2R w - - 0 1', 30), 'middlegame');
  assert.equal(phaseOf('4k2r/8/8/8/8/8/8/R3K3 w - - 0 1', 12), 'endgame');
  const name = openingName('[ECOUrl "https://www.chess.com/openings/Sicilian-Defense-Kan-Maroczy-Bind-6.Bd3"]');
  assert.equal(name, 'Sicilian Defense Kan Maroczy Bind');
  assert.equal(openingFamily(name), 'Sicilian Defense');
});

test('patterns rank by cost, with the catch-all theme last', () => {
  const m = (theme, loss, pace) => ({ i: 1, san: 'e4', theme, loss, phase: 'opening', pace });
  const report = (mistakes, result) => ({ game: {}, side: 'white', result, accuracy: 80, opening: 'Vienna Game', phases: { opening: { sum: 160, n: 2 } }, mistakes });
  const s = summarise([report([m('plan', 90), m('hanging', 20, 'rushed')], 'Won'), report([m('mate', 30, 'trouble')], 'Drew')]);
  assert.deepEqual(s.themes.map((t) => t.theme), ['mate', 'hanging', 'plan']);
  assert.deepEqual(s.clock, { total: 2, rushed: 1, trouble: 1 });
  assert.deepEqual([s.openings[0].points, s.openings[0].games], [1.5, 2]);
  assert.equal(s.phases[0].accuracy, 80);
});
