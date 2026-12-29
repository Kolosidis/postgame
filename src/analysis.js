// Pure chess logic: scores, move classification and plain-English explanations. No React, no engine.
import { Chess, SQUARES } from 'chess.js';
import { isBook } from './book.js';

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const SIDE = { w: 'White', b: 'Black' };
const other = (c) => (c === 'w' ? 'b' : 'w');

export const CLASSES = {
  brilliant: { label: 'Brilliant', icon: '!!', phrase: 'is brilliant' },
  great: { label: 'Great', icon: '!', phrase: 'is a great move' },
  best: { label: 'Best', icon: '★', phrase: 'is the best move' },
  excellent: { label: 'Excellent', icon: '✓✓', phrase: 'is excellent' },
  good: { label: 'Good', icon: '✓', phrase: 'is good' },
  book: { label: 'Book', icon: '≡', phrase: 'is a book move' },
  forced: { label: 'Forced', icon: '→', phrase: 'is forced' },
  inaccuracy: { label: 'Inaccuracy', icon: '?!', phrase: 'is an inaccuracy' },
  mistake: { label: 'Mistake', icon: '?', phrase: 'is a mistake' },
  miss: { label: 'Miss', icon: '✕', phrase: 'is a missed chance' },
  blunder: { label: 'Blunder', icon: '??', phrase: 'is a blunder' },
};
export const isBad = (cls) => ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(cls);

// ---------- Scores (always from White's side) ----------

// Lichess's published centipawn -> winning-chances curve.
const winFromCp = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);

export function makeScore({ cp = null, mate = null }, turn) {
  const sign = turn === 'w' ? 1 : -1;
  if (mate !== null) {
    const m = mate * sign;
    return { cp: null, mate: m, win: m > 0 ? 100 : 0, text: `${m < 0 ? '-' : ''}M${Math.abs(m)}` };
  }
  const v = cp * sign;
  return { cp: v, mate: null, win: winFromCp(v), text: `${v > 0 ? '+' : ''}${(v / 100).toFixed(1)}` };
}

// Finished positions need no engine. Returns null when the game can go on.
export function terminalEval(chess) {
  if (chess.isCheckmate()) {
    const whiteWon = chess.turn() === 'b';
    return { score: { cp: null, mate: 0, win: whiteWon ? 100 : 0, text: whiteWon ? '1-0' : '0-1' }, lines: [] };
  }
  if (chess.isDraw()) return { score: { cp: 0, mate: null, win: 50, text: '½-½' }, lines: [] };
  return null;
}

// One UCI "info" line -> { multipv, cp | mate, pv }, or null if it holds no exact score.
export function parseInfo(line) {
  if (/ (lower|upper)bound /.test(line)) return null;
  const m = line.match(/^info .*?\bdepth \d+.*? multipv (\d+) .*?score (cp|mate) (-?\d+).*? pv (.+)$/);
  return m && { multipv: +m[1], [m[2]]: +m[3], pv: m[4].trim().split(' ') };
}

// ---------- Board helpers ----------

const toMove = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
const uciOf = (m) => m.from + m.to + (m.promotion ?? '');

function play(fen, uci) {
  const chess = new Chess(fen);
  return { move: chess.move(toMove(uci)), chess };
}

// Turns a list of UCI moves into numbered SAN steps with the position after each.
export function lineSteps(fen, pv, max = 8) {
  const chess = new Chess(fen);
  return pv.slice(0, max).map((uci, i) => {
    const n = chess.moveNumber();
    const white = chess.turn() === 'w';
    const m = chess.move(toMove(uci));
    return { label: (white ? `${n}. ` : i === 0 ? `${n}… ` : '') + m.san, fen: m.after, from: m.from, to: m.to };
  });
}

// Static exchange: what `side` nets by starting captures on `square`. Mutates `chess`.
// ponytail: ignores pins after the first capture; the engine line is what classifies the move.
function exchange(chess, square, side) {
  const target = chess.get(square);
  const rank = (s) => VALUE[chess.get(s).type] || 100;
  const from = chess.attackers(square, side).sort((a, b) => rank(a) - rank(b))[0];
  if (!target || !from) return 0;
  const piece = chess.get(from);
  if (piece.type === 'k' && chess.attackers(square, other(side)).length) return 0;
  chess.remove(from);
  chess.remove(square);
  chess.put(piece, square);
  return Math.max(0, VALUE[target.type] - exchange(chess, square, other(side)));
}

const captureGain = (m) =>
  m.captured
    ? VALUE[m.captured] + (m.promotion ? VALUE[m.promotion] - 1 : 0) - exchange(new Chess(m.after), m.to, other(m.color))
    : 0;

// The most profitable immediate capture for the side to move, or null.
function bestCapture(fen) {
  let best = null;
  for (const move of new Chess(fen).moves({ verbose: true })) {
    if (!move.captured) continue;
    const gain = captureGain(move);
    if (gain > 0 && gain > (best?.gain ?? 0)) best = { move, gain };
  }
  return best;
}

// Same position with the other side to move ("what is the threat?"). Null if in check.
function passTurn(fen) {
  if (new Chess(fen).inCheck()) return null;
  const f = fen.split(' ');
  f[1] = other(f[1]);
  f[3] = '-';
  return f.join(' ');
}
const threatIn = (fen) => {
  const passed = passTurn(fen);
  return passed && bestCapture(passed);
};

// Net material for the first mover along a line, measured where no capture is hanging.
function materialSwing(fen, pv) {
  const chess = new Chess(fen);
  const me = chess.turn();
  let total = 0;
  const points = [];
  for (const uci of pv.slice(0, 8)) {
    const m = chess.move(toMove(uci));
    const gained = (m.captured ? VALUE[m.captured] : 0) + (m.promotion ? VALUE[m.promotion] - 1 : 0);
    total += m.color === me ? gained : -gained;
    points.push({ total, fen: m.after });
  }
  return points.reverse().find((p) => !bestCapture(p.fen))?.total ?? 0;
}

// Valuable enemy pieces hit at once by the piece that just landed on `square`.
function forkTargets(fen, square) {
  const chess = new Chess(fen);
  const piece = chess.get(square);
  const enemy = other(piece.color);
  const hits = chess.board().flat().filter((p) =>
    p && p.color === enemy && p.type !== 'p' &&
    chess.attackers(p.square, piece.color).includes(square) &&
    (p.type === 'k' || VALUE[p.type] > VALUE[piece.type] || !chess.attackers(p.square, enemy).length));
  return hits.length >= 2 && exchange(chess, square, enemy) === 0 ? hits : [];
}

const on = (type, square) => `${NAME[type]} on ${square}`;
const worth = (n) =>
  ({ 1: 'a pawn', 2: "two pawns' worth of material", 3: "a minor piece's worth of material", 5: "a rook's worth of material", 9: "a queen's worth of material" })[n] ??
  `${n} points of material`;
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

// ---------- Classification ----------

export function classify({ book, legalMoves, isBest, loss, winAfter, secondLoss, prevLoss, sacrifice, recapture }) {
  if (book) return 'book';
  if (legalMoves === 1) return 'forced';
  if (loss <= 2 && sacrifice && winAfter >= 50 && !(secondLoss !== null && winAfter - secondLoss > 95)) return 'brilliant';
  if (isBest) return secondLoss >= 10 && winAfter >= 40 && !recapture ? 'great' : 'best';
  if (loss <= 2) return 'excellent';
  if (loss <= 5) return 'good';
  if (loss > 10 && prevLoss > 10 && winAfter >= 40) return 'miss';
  if (loss <= 10) return 'inaccuracy';
  return loss <= 20 ? 'mistake' : 'blunder';
}

// Material offered: the opponent can win a piece (not a pawn) beyond what this move took.
function isSacrifice(move) {
  const c = bestCapture(move.after);
  return !!c && c.move.captured !== 'p' && c.gain - (move.captured ? VALUE[move.captured] : 0) >= 2;
}

// Lichess's curve shape, with the steepness (0.09) and the 75/25 mean below fitted to Chess.com's
// published accuracy for 44 players in 22 games: average gap about 6 points on held-out games.
const moveAccuracy = (loss) => Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.09 * loss) - 3.1669));

// Winning chances (in points of 100) that `color` gives up between two scores.
export const moveLoss = (color, before, after) => Math.max(0, color === 'w' ? before.win - after.win : after.win - before.win);

// moves: chess.js verbose history. evals[i]: engine result for the position before moves[i].
export function reviewGame(moves, evals) {
  let inBook = true;
  let prevLoss = 0;
  const items = moves.map((move, i) => {
    const pov = (win) => (move.color === 'w' ? win : 100 - win);
    const { lines, score } = evals[i];
    const best = lines[0].pv[0];
    const isBest = best === uciOf(move);
    const winBefore = pov(score.win);
    const winAfter = pov(evals[i + 1].score.win);
    const loss = isBest ? 0 : moveLoss(move.color, score, evals[i + 1].score);
    inBook &&= isBook(move.after);
    const item = {
      best,
      isBest,
      winBefore,
      winAfter,
      loss,
      accuracy: moveAccuracy(loss),
      cls: classify({
        book: inBook,
        legalMoves: lines.length > 1 ? 2 : new Chess(move.before).moves().length,
        isBest,
        loss,
        winAfter,
        secondLoss: lines[1] ? winBefore - pov(lines[1].score.win) : null,
        prevLoss,
        sacrifice: loss <= 2 && isSacrifice(move),
        recapture: !!move.captured && moves[i - 1]?.to === move.to && !!moves[i - 1]?.captured,
      }),
    };
    prevLoss = loss;
    return item;
  });

  const accuracy = {};
  for (const color of ['w', 'b']) {
    const a = items.filter((_, i) => moves[i].color === color).map((x) => x.accuracy);
    // ponytail: Chess.com's formula is private, so this only approximates it. Refit on more games
    // (the public API includes their accuracy scores) if it needs to be closer.
    const mean = a.reduce((s, x) => s + x, 0) / a.length;
    const harmonic = a.length / a.reduce((s, x) => s + 1 / Math.max(x, 1), 0);
    accuracy[color] = a.length ? 0.75 * mean + 0.25 * harmonic : null;
  }
  return { items, accuracy };
}

// ---------- Clock ----------

// Seconds spent on and left after each move, from the PGN's %clk notes. Null when the game has
// no usable clock (daily games, pasted PGNs without times, or PGNs with side lines).
export function parseClocks(pgn, timeControl, moves) {
  const tc = /^(\d+)(?:\+(\d+))?$/.exec(timeControl ?? '');
  const left = [...pgn.matchAll(/\[%clk (\d+):(\d+):([\d.]+)\]/g)].map((m) => m[1] * 3600 + m[2] * 60 + +m[3]);
  if (!tc || left.length !== moves.length) return null;
  const base = +tc[1];
  const inc = +(tc[2] ?? 0);
  return left.map((now, i) => {
    const spent = Math.max(0, (i < 2 ? base : left[i - 2]) + inc - now);
    // Rushed: about 1% of the starting time or less (2 to 10 seconds) with plenty still left.
    const pace = now < base * 0.1 ? 'trouble' : spent <= Math.min(10, Math.max(2, base * 0.01)) && now >= base * 0.25 ? 'rushed' : 'normal';
    return { spent, left: now, pace };
  });
}

// ---------- Explanations ----------

const matesFor = (score, color) => score.mate !== null && score.mate !== 0 && score.mate > 0 === (color === 'w');

// Squares a piece controls: a simple, checkable measure of activity.
function scope(fen, square) {
  const chess = new Chess(fen);
  const { color } = chess.get(square);
  return SQUARES.filter((s) => chess.attackers(s, color).includes(square)).length;
}

// Is that reply impossible, or simply losing a piece, in this position?
function isStopped(fen, reply) {
  try {
    const m = new Chess(fen).move(toMove(uciOf(reply)));
    return exchange(new Chess(m.after), m.to, other(m.color)) - (m.captured ? VALUE[m.captured] : 0) >= 1;
  } catch {
    return true;
  }
}

// What a move achieves. `pv` starts with the move itself; `avoided` is the reply that
// punishes the move actually played, when explaining the better one.
function merits(fen, pv, score, prev, avoided) {
  const { move, chess } = play(fen, pv[0]);
  const { color, piece, from, to } = move;
  if (chess.isCheckmate()) return ['It is checkmate.'];
  if (matesFor(score, color)) return [`It forces checkmate in ${Math.abs(score.mate)}.`];

  const out = [];
  const recapture = !!move.captured && !!prev?.captured && prev.to === to;
  const swing = materialSwing(fen, pv);
  const net = swing - (prev?.captured ? VALUE[prev.captured] : 0); // regaining what was just taken is not a win
  if (recapture) out.push(`It recaptures the ${on(move.captured, to)}.`);
  else if (move.captured && captureGain(move) > 0 && swing > 0) out.push(`It wins the ${on(move.captured, to)}.`);
  else if (net > 0) out.push(`It wins ${worth(net)} by force in the line shown.`);
  else if (move.captured) out.push(`It exchanges on ${to}.`);
  if (move.promotion) out.push(`It promotes to a ${NAME[move.promotion]}.`);

  const fork = forkTargets(move.after, to);
  if (fork.length) out.push(`The ${NAME[chess.get(to).type]} attacks the ${list(fork.map((p) => on(p.type, p.square)))} at the same time.`);
  else if (chess.inCheck()) out.push('It comes with check, so the opponent has to respond to it.');

  const danger = threatIn(fen);
  if (danger && !recapture && (bestCapture(move.after)?.gain ?? 0) < danger.gain) {
    const { captured, to: sq } = danger.move;
    out.push(sq === from ? `It moves the ${NAME[captured]} out of danger on ${sq}.` : `It deals with the threat to the ${on(captured, sq)}.`);
  }
  if (avoided && avoided.to !== from && isStopped(move.after, avoided)) out.push(`It stops ${avoided.san}, the strongest reply to the move played.`);

  // A piece that can be taken straight away does not threaten anything.
  const safe = exchange(new Chess(move.after), to, other(color)) === 0;
  const passed = passTurn(move.after);
  if (passed && safe) {
    const mate = new Chess(passed).moves().find((san) => san.endsWith('#'));
    const next = bestCapture(passed);
    if (mate) out.push(`It threatens ${mate}.`);
    else if (next && next.gain >= 1 && next.gain > (bestCapture(fen)?.gain ?? 0)) out.push(`It threatens ${next.move.san}, winning the ${on(next.move.captured, next.move.to)}.`);
  }

  const moveNo = +fen.split(' ')[5];
  const home = color === 'w' ? '1' : '8';
  const pawnsOn = (file, side) => chess.board().flat().some((p) => p?.type === 'p' && p.square[0] === file && (!side || p.color === side));
  if (move.san.startsWith('O-O')) out.push('It castles, tucking the king away and bringing a rook into play.');
  else if ('nb'.includes(piece) && from[1] === home && to[1] !== home && moveNo <= 15) out.push(`It develops the ${NAME[piece]} to an active square.`);
  else if (piece === 'p' && /^[de][45]$/.test(to) && moveNo <= 15) out.push('It claims space in the centre.');
  else if (piece === 'r' && from[0] !== to[0] && !pawnsOn(to[0], color)) out.push(`It puts the rook on the ${pawnsOn(to[0]) ? 'half-open' : 'open'} ${to[0]}-file.`);
  else if (piece === 'p' && isPassed(chess, to, color)) out.push('It pushes a passed pawn closer to promotion.');

  // Quieter ideas, only when nothing concrete was found.
  if (!out.length) {
    const hits = chess.board().flat().filter((p) => p && p.color !== color && chess.attackers(p.square, color).includes(to));
    const pawn = hits.find((p) => p.type === 'p');
    const equal = hits.find((p) => p.type !== 'k' && p.type !== 'p' && VALUE[p.type] === VALUE[piece]);
    const centre = (s) => Math.max(Math.abs(s.charCodeAt(0) - 100.5), Math.abs(+s[1] - 4.5));
    if (piece === 'p' && pawn) out.push(`It challenges the ${on('p', pawn.square)}.`);
    if (piece !== 'p' && equal) out.push(`It offers to trade the ${NAME[piece]} for the ${on(equal.type, equal.square)}.`);
    if (piece === 'k' && !/q/i.test(fen.split(' ')[0]) && centre(to) < centre(from)) out.push('It brings the king towards the centre, where it belongs in an endgame.');
    if ('nbrq'.includes(piece)) {
      const [was, now] = [scope(fen, from), scope(move.after, to)];
      if (now - was >= 3) out.push(`It makes the ${NAME[piece]} more active: it now covers ${now} squares instead of ${was}.`);
    }
  }
  return out.slice(0, 3);
}

function isPassed(chess, square, color) {
  const file = square.charCodeAt(0);
  const ahead = (r) => (color === 'w' ? r > +square[1] : r < +square[1]);
  return !chess.board().flat().some((p) => p?.type === 'p' && p.color !== color && Math.abs(p.square.charCodeAt(0) - file) <= 1 && ahead(+p.square[1]));
}

// What goes wrong after a weak move.
function problems(move, before, after) {
  const { color } = move;
  const me = SIDE[color];
  const foe = SIDE[other(color)];
  const out = [];
  if (matesFor(before.score, color) && !matesFor(after.score, color)) out.push(`${me} had a forced checkmate in ${Math.abs(before.score.mate)} and this lets it go.`);
  if (!after.lines.length) {
    out.push(after.score.mate === 0 ? 'It ends the game.' : 'It lets the game end in a draw.');
    return out;
  }
  const replyPv = after.lines[0].pv;
  const reply = play(move.after, replyPv[0]).move;
  if (matesFor(after.score, other(color))) {
    out.push(`It allows a forced checkmate in ${Math.abs(after.score.mate)}, starting with ${reply.san}.`);
    return out;
  }

  const taken = move.captured ? VALUE[move.captured] : 0;
  const swing = materialSwing(move.before, [uciOf(move), ...replyPv]);
  const bestSwing = materialSwing(move.before, before.lines[0].pv);
  if (reply.captured && captureGain(reply) - taken >= 1 && swing < 0) {
    const target = on(reply.captured, reply.to);
    const wasThreat = threatIn(move.before);
    if (reply.to === move.to) out.push(`It puts the ${target} where it can be taken: ${reply.san} wins material.`);
    else if (wasThreat?.move.to === reply.to) out.push(`It ignores the threat to the ${target}, and ${foe} can play ${reply.san}.`);
    else out.push(`It leaves the ${target} without enough protection, and ${foe} can play ${reply.san}.`);
  }
  const fork = forkTargets(reply.after, reply.to);
  if (fork.length) out.push(`It allows ${reply.san}, hitting the ${list(fork.map((p) => on(p.type, p.square)))} at once.`);
  if (swing < 0 && !out.length) out.push(`It loses ${worth(-swing)} by force, starting with ${reply.san}.`);
  if (bestSwing > 0 && bestSwing > swing) out.push(`It passes up ${worth(bestSwing - swing)} compared with the better move.`);

  const rights = (fen) => [...fen.split(' ')[2]].some((c) => (color === 'w' ? 'KQ' : 'kq').includes(c));
  if (rights(move.before) && !rights(move.after) && !move.san.startsWith('O-O')) out.push(`${me} can no longer castle.`);

  if (!out.length) {
    const pov = (win) => (color === 'w' ? win : 100 - win);
    const now = pov(after.score.win);
    out.push(`No material is lost at once, but ${
      now >= 60 ? `it gives away part of ${me}'s advantage`
        : now >= 45 ? (pov(before.score.win) >= 55 ? `it lets ${foe} back into the game` : `it gives up the chance for something better`)
          : now >= 30 ? `it hands ${foe} the better position` : 'it makes a difficult position harder'}.`);
    if ('nbrq'.includes(move.piece) && !move.promotion) {
      const [was, is] = [scope(move.before, move.from), scope(move.after, move.to)];
      if (was - is >= 3) out.push(`The ${NAME[move.piece]} becomes passive: it covers ${is} squares instead of ${was}.`);
    }
    const idea = merits(move.after, replyPv, after.score, move)[0];
    out.push(`The strongest reply is ${reply.san}.${idea ? ` ${idea}` : ''}`);
  }
  return out.slice(0, 3);
}

export function explain(moves, evals, items, i) {
  const move = moves[i];
  const item = items[i];
  const prev = moves[i - 1];
  const before = evals[i];
  const after = evals[i + 1];
  const { pv } = before.lines[0];
  const bad = isBad(item.cls);
  const played = bad ? problems(move, before, after) : merits(move.before, [uciOf(move), ...(after.lines[0]?.pv ?? [])], after.score, prev);
  if (!bad && !played.length) {
    played.push(item.cls === 'book' ? 'It follows well-known opening theory.' : 'It keeps the position steady without giving anything away.');
  }
  if (item.cls === 'forced') played.unshift('It was the only legal move.');
  if (item.cls === 'great') played.unshift('It was the only strong move here; every alternative is clearly worse.');
  if (item.cls === 'brilliant') played.unshift('It offers material, and the sacrifice works.');

  const result = { played, best: null };
  if (!item.isBest) {
    const san = play(move.before, item.best).move.san;
    const steps = lineSteps(move.before, pv);
    const reply = after.lines.length ? play(move.after, after.lines[0].pv[0]).move : null;
    const reasons = merits(move.before, pv, before.score, prev, reply);
    if (!reasons.length) {
      const plan = steps[2]?.label.replace(/^\d+\. /, '');
      reasons.push(`It is a preparatory move with no immediate threat.${plan ? ` The plan is to continue with ${plan}.` : ''}`);
    }
    result.best = { san, reasons, steps };
  }
  if (after.lines.length) result.continuation = lineSteps(move.after, after.lines[0].pv, 6);
  return result;
}
