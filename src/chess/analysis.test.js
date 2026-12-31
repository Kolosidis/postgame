import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import {
  classify,
  explain,
  isOver,
  makeScore,
  moveLoss,
  parseClocks,
  parseInfo,
  reviewGame,
  suggest,
  terminalEval,
} from './analysis.js';
import { isBook } from '../content/book.js';
import { choose, ratingOf, strength, toBotRating } from './opponent.js';
import { takeaways } from './patterns.js';

const game = (sans) => {
  const c = new Chess();
  sans.split(' ').forEach((s) => c.move(s));
  return c;
};
const ev = (turn, ...lines) => {
  const l = lines.map(([s, pv]) => ({ score: makeScore(s, turn), pv: pv.split(' ') }));
  return { score: l[0].score, lines: l };
};

test('scores are from White’s side', () => {
  assert.equal(makeScore({ cp: 100 }, 'b').text, '-1.0');
  assert.equal(makeScore({ mate: -2 }, 'b').win, 100);
  assert.equal(makeScore({ cp: 0 }, 'w').win, 50);
});

test('parses engine output', () => {
  assert.deepEqual(parseInfo('info depth 12 seldepth 18 multipv 2 score cp -31 nodes 5 nps 9 time 1 pv e7e5 g1f3'), {
    multipv: 2,
    cp: -31,
    pv: ['e7e5', 'g1f3'],
  });
  assert.equal(parseInfo('info depth 12 multipv 1 score mate 3 nodes 5 pv e7e5').mate, 3);
  assert.equal(parseInfo('info depth 12 multipv 1 score cp 3 upperbound nodes 5 pv e7e5'), null);
  assert.equal(parseInfo('info string hello'), null);
});

test('every book line is legal and is matched by position', () => {
  assert.ok(isBook(game('Nf3 Nc6 e4 e5').fen())); // transposition
  assert.ok(!isBook(game('a4 h5').fen()));
});

test('classification thresholds', () => {
  const base = {
    book: false,
    legalMoves: 2,
    isBest: false,
    loss: 0,
    winAfter: 50,
    secondLoss: 1,
    prevLoss: 0,
    sacrifice: false,
    recapture: false,
  };
  const is = (o) => classify({ ...base, ...o });
  assert.equal(is({ loss: 4 }), 'good');
  assert.equal(is({ loss: 8 }), 'inaccuracy');
  assert.equal(is({ loss: 15 }), 'mistake');
  assert.equal(is({ loss: 30 }), 'blunder');
  assert.equal(is({ loss: 30, prevLoss: 25 }), 'miss');
  assert.equal(is({ isBest: true, secondLoss: 20 }), 'great');
  assert.equal(is({ isBest: true, secondLoss: 20, recapture: true }), 'best');
  assert.equal(is({ isBest: true, secondLoss: null }), 'best');
  assert.equal(is({ isBest: true, sacrifice: true, winAfter: 70 }), 'brilliant');
});

test('a drawn position is over, even with legal moves left', () => {
  const repeated = game('Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8');
  assert.ok(isOver(repeated.fen(), terminalEval(repeated)));
  assert.ok(isOver('4k3/8/8/8/8/8/8/4K3 w - - 0 1')); // not enough pieces
  assert.ok(isOver('4k3/8/8/8/8/8/8/R3K3 w - - 100 90')); // 50-move rule
  assert.ok(!isOver(game('e4').fen()));
});

test('explains a hung mate and the better move', () => {
  const c = game('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#');
  const moves = c.history({ verbose: true });
  const evals = moves.map((m) => ev(m.color, [{ cp: 0 }, m.from + m.to], [{ cp: 0 }, m.from + m.to]));
  evals[5] = ev('b', [{ cp: 0 }, 'g7g6 h5f3'], [{ cp: -20 }, 'd8e7']);
  evals[6] = ev('w', [{ mate: 1 }, 'h5f7'], [{ cp: 0 }, 'h5f3']);
  evals.push(terminalEval(c));
  const { items } = reviewGame(moves, evals);
  assert.equal(items[5].cls, 'blunder');
  const x = explain(moves, evals, items, 5);
  assert.match(x.played[0], /forced checkmate in 1, starting with Qxf7#/);
  assert.equal(x.best.san, 'g6');
  assert.deepEqual(explain(moves, evals, items, 6).played.at(-1), 'It is checkmate.');
});

test('explains a piece left hanging', () => {
  const c = game('e4 e5 Nf3 Nc6 Nxe5 a6');
  const moves = c.history({ verbose: true });
  const evals = moves.map((m) => ev(m.color, [{ cp: 0 }, m.from + m.to]));
  evals[4] = ev('w', [{ cp: 30 }, 'f1b5 a7a6'], [{ cp: 20 }, 'f1c4']);
  evals[5] = ev('b', [{ cp: 350 }, 'c6e5 d2d4 e5g6'], [{ cp: 0 }, 'a7a6']);
  evals.push(ev('w', [{ cp: 100 }, 'e5c6']));
  const { items } = reviewGame(moves, evals);
  assert.equal(items[4].cls, 'blunder');
  assert.match(explain(moves, evals, items, 4).played[0], /knight on e5 where it can be taken: Nxe5/);
});

test('the better move gets reasons of its own', () => {
  const why = (fen, best, avoided) => {
    const reply = avoided && new Chess(fen);
    const last = avoided
      ?.split(' ')
      .map((san) => reply.move(san))
      .at(-1);
    return suggest(fen, ev(fen.split(' ')[1], [{ cp: 0 }, best]), undefined, last).reasons;
  };
  // The king leaves a pin. "Stops Rxd2" would be about a rook that never went there.
  const pinned = 'r1bq4/pp4p1/2p1k2p/3nP1b1/2B1Q3/2N5/PPP2rPP/1K1R3R b - - 1 15';
  assert.deepEqual(why(pinned, 'e6e7', 'Rd2 Rxd2'), ['It frees the knight on d5, which was pinned to the king.']);
  // A check delays the reply, it does not stop it.
  const check = 'r1bq1r2/pp2b1p1/2p1k2p/3np3/2BPQ3/2N5/PPP2PPP/2KR3R b - - 1 13';
  assert.ok(!why(check, 'e7g5', 'Rxf2 Rdf1').some((r) => r.startsWith('It stops')));
  assert.deepEqual(why('Q6k/8/8/8/8/8/8/K7 b - - 0 1', 'h8g7'), ['It moves the king out of check.']);
});

test('a recapture is not described as winning a piece', () => {
  const c = game('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6');
  const moves = c.history({ verbose: true });
  const evals = moves.map((m) => ev(m.color, [{ cp: 0 }, m.from + m.to]));
  evals.push(ev('w', [{ cp: 0 }, 'e1g1']));
  const { items } = reviewGame(moves, evals);
  assert.equal(explain(moves, evals, items, 7).played[0], 'It recaptures the bishop on c6.');
  assert.equal(explain(moves, evals, items, 6).played[0], 'It exchanges on c6.');
});

test('move loss is from the mover’s side and never negative', () => {
  assert.equal(moveLoss('w', { win: 60 }, { win: 40 }), 20);
  assert.equal(moveLoss('b', { win: 40 }, { win: 60 }), 20);
  assert.equal(moveLoss('b', { win: 60 }, { win: 40 }), 0);
});

test('clock: time spent, increment, rushed and time trouble', () => {
  const moves = [1, 2, 3, 4];
  const pgn = '1. e4 {[%clk 0:03:01]} e5 {[%clk 0:02:32]} 2. Nf3 {[%clk 0:03:01.5]} Nc6 {[%clk 0:00:09.9]}';
  const c = parseClocks(pgn, '180+2', moves);
  assert.deepEqual(
    c.map((x) => +x.spent.toFixed(1)),
    [1, 30, 1.5, 144.1],
  );
  assert.deepEqual(
    c.map((x) => x.pace),
    ['rushed', 'normal', 'rushed', 'trouble'],
  );
  assert.equal(parseClocks(pgn, '1/86400', moves), null);
  assert.equal(parseClocks('1. e4 e5', '180', moves), null);
});

// Explains one move played from a position, judged by the scores given.
const single = (fen, san, beforeCp, bestPv, afterCp, replyPv) => {
  const c = new Chess(fen);
  c.move(san);
  const moves = c.history({ verbose: true });
  const evals = [ev(moves[0].color, [{ cp: beforeCp }, bestPv]), ev(c.turn(), [{ cp: afterCp }, replyPv])];
  const { items } = reviewGame(moves, evals);
  return explain(moves, evals, items, 0);
};

test('names pins, skewers, discovered attacks and trapped pieces', () => {
  const pin = single('4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1', 'Bb5', 300, 'f1b5 e8d7', -300, 'e8d7');
  assert.ok(pin.played.includes('It pins the knight on c6 to the king.'), pin.played.join());
  const skewer = single('4q3/8/8/4k3/8/8/8/K6R w - - 0 1', 'Re1+', 500, 'h1e1 e5d5', -500, 'e5d5');
  assert.ok(
    skewer.played.some((t) => t.startsWith('It skewers the king, with the queen on e8')),
    skewer.played.join(),
  );
  const open = single('4q2k/8/8/8/4N3/8/8/K3R3 w - - 0 1', 'Nc5', 500, 'e4c5 e8e1', -500, 'e8f8');
  assert.ok(open.played.includes('It uncovers an attack from the rook on e1 on the queen on e8.'), open.played.join());
  const trap = single('4k3/p7/1p6/8/8/8/5PPP/b1N1K2R w K - 0 1', 'O-O', 300, 'e1g1 a1f6', -300, 'a1f6');
  assert.ok(!trap.played.join().includes('traps'), 'a bishop with safe squares is not trapped');
});

test('weak moves carry a theme for the patterns page', () => {
  const x = single('4k3/8/8/3p4/8/2N5/8/4K3 w - - 0 1', 'Ne4', 300, 'c3d5 e8d7', 300, 'd5e4');
  assert.equal(x.theme, 'hanging');
});

test('a game teaches at most three things, grouped, with a lesson', () => {
  const moves = game('e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#').history({ verbose: true });
  const even = (i) => ev(moves[i].color, [{ cp: 0 }, moves[i].lan]);
  const evals = [0, 1, 2, 3, 4]
    .map(even)
    .concat(
      ev('b', [{ cp: 0 }, 'g7g6']),
      ev('w', [{ mate: 1 }, 'h5f7']),
      terminalEval(game('e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#')),
    );
  const { items } = reviewGame(moves, evals);
  assert.deepEqual(
    takeaways(moves, evals, items, [5]).map((t) => [t.theme, !!t.lesson, t.at]),
    [['mate', true, [5]]],
  );
  assert.deepEqual(takeaways(moves, evals, items, []), []);
});

test('a stronger bot gives away less', () => {
  const spreads = [200, 400, 1000, 1600].map((x) => strength(x).spread);
  assert.deepEqual(
    spreads.toSorted((a, b) => b - a),
    spreads,
  );
  assert.ok(strength(1601).elo < strength(2200).elo);
  assert.deepEqual(strength(3000), {});
  const line = (win, uci) => ({ score: { win }, pv: [uci] });
  assert.equal(
    choose([line(60, 'a'), line(20, 'b')], 'w', spreads[3], () => 0.99),
    'a',
  );
  assert.deepEqual([ratingOf('medium'), ratingOf(1437), ratingOf('x')], [1300, 1437, null]); // old saved games
  assert.deepEqual([90, 778, 1737, 3400].map(toBotRating), [200, 800, 1700, 3000]);
});
