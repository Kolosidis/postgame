// Pure chess logic: scores, move classification and plain-English explanations. No React, no engine.
import { Chess, SQUARES } from 'chess.js';
import { isBook } from './book.js';

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const SIDE = { w: 'White', b: 'Black' };
const other = (c) => (c === 'w' ? 'b' : 'w');

export const CLASSES = {
  brilliant: { label: 'Brilliant', icon: '!!', phrase: 'is brilliant', about: 'A sacrifice that works' },
  great: { label: 'Great', icon: '!', phrase: 'is a great move', about: 'The only strong move here' },
  best: { label: 'Best', phrase: 'is the best move', about: 'The engine’s first choice' },
  excellent: { label: 'Excellent', phrase: 'is excellent', about: 'Almost as good as the best' },
  good: { label: 'Good', phrase: 'is good', about: 'Fine, but there was better' },
  book: { label: 'Book', phrase: 'is a book move', about: 'A well-known opening move' },
  forced: { label: 'Forced', phrase: 'is forced', about: 'The only legal move' },
  inaccuracy: { label: 'Inaccuracy', icon: '?!', phrase: 'is an inaccuracy', about: 'A small slip' },
  mistake: { label: 'Mistake', icon: '?', phrase: 'is a mistake', about: 'Clearly lowers your chances' },
  miss: { label: 'Miss', phrase: 'is a missed chance', about: 'Lets the opponent’s mistake go' },
  blunder: { label: 'Blunder', icon: '??', phrase: 'is a blunder', about: 'Throws away a lot, often the game' },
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
  return {
    cp: v,
    mate: null,
    win: winFromCp(v),
    text: Math.abs(v) < 5 ? '0.0' : `${v > 0 ? '+' : ''}${(v / 100).toFixed(1)}`,
  };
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

// Is the game over here? `known` is the engine result, if there is one. A draw can leave legal moves,
// but no move from there can be rated.
export const isOver = (fen, known) => (known ?? terminalEval(new Chess(fen)))?.lines.length === 0;

// One UCI "info" line -> { multipv, cp | mate, pv }, or null if it holds no exact score.
export function parseInfo(line) {
  if (/ (lower|upper)bound /.test(line)) return null;
  const m = line.match(/^info .*?\bdepth \d+.*? multipv (\d+) .*?score (cp|mate) (-?\d+).*? pv (.+)$/);
  return m && { multipv: +m[1], [m[2]]: +m[3], pv: m[4].trim().split(' ') };
}

// ---------- Board helpers ----------

// Moves travel through the app as UCI ("e2e4", "e7e8q").
export const toMove = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
// The move as chess.js describes it, or null if it is not legal there.
export function legalMove(fen, uci) {
  try {
    return new Chess(fen).move(toMove(uci));
  } catch {
    return null;
  }
}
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
    ? VALUE[m.captured] +
      (m.promotion ? VALUE[m.promotion] - 1 : 0) -
      exchange(new Chess(m.after), m.to, other(m.color))
    : 0;

// The most profitable immediate capture for the side to move, or null.
function bestCapture(fen) {
  const chess = new Chess(fen);
  const me = chess.turn();
  // Listing every legal move is slow, so only pieces that attack something are asked for theirs.
  const from = new Set(pieces(chess, other(me)).flatMap((p) => chess.attackers(p.square, me)));
  if (fen.split(' ')[3] !== '-') pieces(chess, me).forEach((p) => p.type === 'p' && from.add(p.square)); // en passant
  let best = null;
  for (const move of SQUARES.filter((s) => from.has(s)).flatMap((square) => chess.moves({ square, verbose: true }))) {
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
  const hits = chess
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color === enemy &&
        p.type !== 'p' &&
        chess.attackers(p.square, piece.color).includes(square) &&
        (p.type === 'k' || VALUE[p.type] > VALUE[piece.type] || !chess.attackers(p.square, enemy).length),
    );
  return hits.length >= 2 && exchange(chess, square, enemy) === 0 ? hits : [];
}

// Kings count as priceless when comparing targets.
const weight = (p) => (p.type === 'k' ? 100 : VALUE[p.type]);
const pieces = (chess, color) =>
  chess
    .board()
    .flat()
    .filter((p) => p?.color === color);
const DIRS = {
  b: [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  r: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
};
DIRS.q = [...DIRS.b, ...DIRS.r];

// The first two pieces met in each direction a bishop, rook or queen looks.
function sightLines(chess, square) {
  const piece = chess.get(square);
  return (DIRS[piece?.type] ?? []).map(([df, dr]) => {
    const met = [];
    for (
      let f = square.charCodeAt(0) + df, k = +square[1] + dr;
      f >= 97 && f <= 104 && k >= 1 && k <= 8 && met.length < 2;
      f += df, k += dr
    ) {
      const p = chess.get(String.fromCharCode(f) + k);
      if (p) met.push({ ...p, square: String.fromCharCode(f) + k });
    }
    return met;
  });
}

// A pin or skewer by the piece on `square`: { kind, front, back }, or null.
function lineTactic(chess, square) {
  const piece = chess.get(square);
  for (const [front, back] of sightLines(chess, square)) {
    if (!back || front.color === piece.color || back.color === piece.color || front.type === 'p') continue;
    if (weight(back) > weight(front) && weight(back) > weight(piece)) return { kind: 'pin', front, back };
    if (weight(front) > weight(back) && weight(front) > weight(piece) && VALUE[back.type] >= 3)
      return { kind: 'skewer', front, back };
  }
  return null;
}

// Tactics a move creates, as [phrase for "It …", phrase for "It allows X, …"].
function tactics(move) {
  const { color, to, from } = move;
  const enemy = other(color);
  const chess = new Chess(move.after);
  const old = new Chess(move.before);
  const out = [];
  const add = (does, doing) => out.push([does, doing]);
  if (exchange(new Chess(move.after), to, enemy) === 0) {
    const t = lineTactic(chess, to);
    const had = lineTactic(old, from);
    if (t && !(had && had.front.square === t.front.square && had.back.square === t.back.square)) {
      const [a, b] = [on(t.front.type, t.front.square), t.back.type === 'k' ? 'king' : on(t.back.type, t.back.square)];
      if (t.kind === 'pin') add(`pins the ${a} to the ${b}`, `pinning the ${a} to the ${b}`);
      else
        add(
          `skewers the ${t.front.type === 'k' ? 'king' : a}, with the ${b} behind it`,
          `skewering the ${t.front.type === 'k' ? 'king' : a} and the ${b}`,
        );
    }
    // Attacked, and every square it can go to loses material too.
    const passed = passTurn(move.after);
    const prey = passed && bestCapture(passed);
    if (prey && prey.gain >= 2 && prey.move.captured !== 'p') {
      const square = prey.move.to;
      const escapes = chess.moves({ square, verbose: true });
      if (escapes.every((m) => exchange(new Chess(m.after), m.to, color) - (m.captured ? VALUE[m.captured] : 0) >= 1)) {
        add(
          `traps the ${on(prey.move.captured, square)}, which is attacked and has no safe square`,
          `trapping the ${on(prey.move.captured, square)}`,
        );
      }
    }
  }
  for (const s of pieces(chess, color)) {
    if (!'brq'.includes(s.type) || s.square === to) continue;
    const hit = pieces(chess, enemy).find(
      (e) =>
        e.type !== 'p' &&
        chess.attackers(e.square, color).includes(s.square) &&
        !old.attackers(e.square, color).includes(s.square) &&
        e.square !== to &&
        (weight(e) > weight(s) || !chess.attackers(e.square, enemy).length),
    );
    if (hit)
      add(
        `uncovers an attack from the ${on(s.type, s.square)} on the ${on(hit.type, hit.square)}`,
        `uncovering an attack from the ${on(s.type, s.square)} on the ${on(hit.type, hit.square)}`,
      );
  }
  return out;
}

// Doubled files and isolated pawns for one side.
function pawnFaults(fen, color) {
  const files = pieces(new Chess(fen), color)
    .filter((p) => p.type === 'p')
    .map((p) => p.square[0]);
  const near = (f, d) => files.includes(String.fromCharCode(f.charCodeAt(0) + d));
  return {
    doubled: [...new Set(files.filter((f, i) => files.indexOf(f) !== i))],
    isolated: [...new Set(files.filter((f) => !near(f, -1) && !near(f, 1)))],
  };
}
// New weaknesses `color` gets from a move, as a phrase, or null.
function newPawnFault(move, color) {
  const [a, b] = [pawnFaults(move.before, color), pawnFaults(move.after, color)];
  const doubled = b.doubled.find((f) => !a.doubled.includes(f));
  const isolated = b.isolated.find((f) => !a.isolated.includes(f));
  return doubled
    ? `doubled pawns on the ${doubled}-file`
    : isolated
      ? `an isolated pawn on the ${isolated}-file`
      : null;
}

const on = (type, square) => `${NAME[type]} on ${square}`;
const worth = (n) =>
  ({
    1: 'a pawn',
    2: "two pawns' worth of material",
    3: "a minor piece's worth of material",
    5: "a rook's worth of material",
    9: "a queen's worth of material",
  })[n] ?? `${n} points of material`;
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

// ---------- Classification ----------

export function classify({ book, legalMoves, isBest, loss, winAfter, secondLoss, prevLoss, sacrifice, recapture }) {
  if (book) return 'book';
  if (legalMoves === 1) return 'forced';
  if (loss <= 2 && sacrifice && winAfter >= 50 && !(secondLoss !== null && winAfter - secondLoss > 95))
    return 'brilliant';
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

// How well someone of `rating` played in this game, as a rating, or null if it cannot be said.
// The average accuracy at each rating was fitted to 2,220 results of Chess.com games. Single games scatter by 12
// points around it, so accuracy alone says little: the estimate starts from the real rating and moves from there.
// ponytail: Chess.com's own formula is private. SWING is a choice, not a measurement; tune it to taste.
const SWING = 15; // rating points per point of accuracy
// Without a real rating the accuracy is all there is: it starts from a typical player, and has to say more.
const TYPICAL = 700;
const WIDE_SWING = 50;
export function gameRating(accuracy, rating, moves) {
  if (accuracy == null || moves < 10) return null;
  const from = rating > 0 ? rating : TYPICAL;
  const usual = 63.8 + 0.0092 * from;
  const swing = rating > 0 ? SWING : WIDE_SWING;
  return Math.min(3200, Math.max(100, Math.round((from + swing * (accuracy - usual)) / 50) * 50));
}

// Winning chances (in points of 100) that `color` gives up between two scores.
export const moveLoss = (color, before, after) =>
  Math.max(0, color === 'w' ? before.win - after.win : after.win - before.win);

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
    const pace =
      now < base * 0.1
        ? 'trouble'
        : spent <= Math.min(10, Math.max(2, base * 0.01)) && now >= base * 0.25
          ? 'rushed'
          : 'normal';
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
  if (fork.length)
    out.push(
      `The ${NAME[chess.get(to).type]} attacks the ${list(fork.map((p) => on(p.type, p.square)))} at the same time.`,
    );
  else if (chess.inCheck()) out.push('It comes with check, so the opponent has to respond to it.');

  for (const [does] of tactics(move)) out.push(`It ${does}.`);

  const danger = threatIn(fen);
  if (danger && !recapture && (bestCapture(move.after)?.gain ?? 0) < danger.gain) {
    const { captured, to: sq } = danger.move;
    out.push(
      sq === from
        ? `It moves the ${NAME[captured]} out of danger on ${sq}.`
        : `It deals with the threat to the ${on(captured, sq)}.`,
    );
  }
  if (avoided && avoided.to !== from && isStopped(move.after, avoided))
    out.push(`It stops ${avoided.san}, the strongest reply to the move played.`);

  // A piece that can be taken straight away does not threaten anything.
  const safe = exchange(new Chess(move.after), to, other(color)) === 0;
  const passed = passTurn(move.after);
  if (passed && safe) {
    const mate = new Chess(passed).moves().find((san) => san.endsWith('#'));
    const next = bestCapture(passed);
    if (mate) out.push(`It threatens ${mate}.`);
    else if (next && next.gain >= 1 && next.gain > (bestCapture(fen)?.gain ?? 0))
      out.push(`It threatens ${next.move.san}, winning the ${on(next.move.captured, next.move.to)}.`);
  }

  const moveNo = +fen.split(' ')[5];
  const home = color === 'w' ? '1' : '8';
  const pawnsOn = (file, side) =>
    chess
      .board()
      .flat()
      .some((p) => p?.type === 'p' && p.square[0] === file && (!side || p.color === side));
  if (move.san.startsWith('O-O')) out.push('It castles, tucking the king away and bringing a rook into play.');
  else if ('nb'.includes(piece) && from[1] === home && to[1] !== home && moveNo <= 15)
    out.push(`It develops the ${NAME[piece]} to an active square.`);
  else if (piece === 'p' && /^[de][45]$/.test(to) && moveNo <= 15) out.push('It claims space in the centre.');
  else if (piece === 'r' && from[0] !== to[0] && !pawnsOn(to[0], color))
    out.push(`It puts the rook on the ${pawnsOn(to[0]) ? 'half-open' : 'open'} ${to[0]}-file.`);
  else if (piece === 'p' && isPassed(chess, to, color)) out.push('It pushes a passed pawn closer to promotion.');

  // Quieter ideas, only when nothing concrete was found.
  if (!out.length) {
    const hits = chess
      .board()
      .flat()
      .filter((p) => p && p.color !== color && chess.attackers(p.square, color).includes(to));
    const pawn = hits.find((p) => p.type === 'p');
    const equal = hits.find((p) => p.type !== 'k' && p.type !== 'p' && VALUE[p.type] === VALUE[piece]);
    const centre = (s) => Math.max(Math.abs(s.charCodeAt(0) - 100.5), Math.abs(+s[1] - 4.5));
    if (piece === 'p' && pawn) out.push(`It challenges the ${on('p', pawn.square)}.`);
    if (piece !== 'p' && equal)
      out.push(`It offers to trade the ${NAME[piece]} for the ${on(equal.type, equal.square)}.`);
    if (piece === 'k' && !/q/i.test(fen.split(' ')[0]) && centre(to) < centre(from))
      out.push('It brings the king towards the centre, where it belongs in an endgame.');
    if ('nbrq'.includes(piece)) {
      const [was, now] = [scope(fen, from), scope(move.after, to)];
      if (now - was >= 3)
        out.push(`It makes the ${NAME[piece]} more active: it now covers ${now} squares instead of ${was}.`);
    }
    if (!out.length) out.push(...quietIdeas(move, pv));
  }
  return out.slice(0, 3);
}

// Small positional points, most telling first.
function quietIdeas(move, pv) {
  const { color, piece, from, to, before, after } = move;
  const enemy = other(color);
  const old = new Chess(before);
  const now = new Chess(after);
  const out = [];
  const home = color === 'w' ? '1' : '8';
  const queens = /q/.test(after) && /Q/.test(after);

  const guarded = pieces(now, color).find(
    (p) =>
      p.type !== 'k' &&
      p.square !== to &&
      now.attackers(p.square, color).includes(to) &&
      !old.attackers(p.square, color).includes(from) &&
      old.attackers(p.square, enemy).length >= Math.max(1, old.attackers(p.square, color).length),
  );
  if (guarded) out.push(`It adds protection to the ${on(guarded.type, guarded.square)}, which is under attack.`);

  const fault = move.captured && newPawnFault(move, enemy);
  if (fault) out.push(`It leaves ${SIDE[enemy]} with ${fault}.`);

  const rook =
    piece === 'r' &&
    pieces(now, color).find(
      (p) => p.type === 'r' && p.square !== to && p.square[0] === to[0] && now.attackers(p.square, color).includes(to),
    );
  if (rook) out.push(`It doubles the rooks on the ${to[0]}-file.`);
  const rooks = pieces(now, color)
    .filter((p) => p.type === 'r')
    .map((p) => p.square);
  if (
    rooks.length === 2 &&
    piece !== 'r' &&
    now.attackers(rooks[0], color).includes(rooks[1]) &&
    !old.attackers(rooks[0], color).includes(rooks[1])
  )
    out.push('It connects the rooks.');

  const rights = after.split(' ')[2];
  for (const [flag, files] of [
    [color === 'w' ? 'K' : 'k', 'fg'],
    [color === 'w' ? 'Q' : 'q', 'bcd'],
  ]) {
    if (
      from[1] === home &&
      files.includes(from[0]) &&
      rights.includes(flag) &&
      [...files].every((f) => !now.get(f + home))
    )
      out.push('It clears the way to castle.');
  }

  if (piece === 'p') {
    const freed = pieces(now, color)
      .filter((p) => 'bqr'.includes(p.type))
      .map((p) => ({ ...p, more: scope(after, p.square) - scope(before, p.square) }))
      .sort((a, b) => b.more - a.more)[0];
    if (freed?.more >= 2) out.push(`It opens a path for the ${on(freed.type, freed.square)}.`);
    // Squares in our own half that the pawn now takes away from an enemy piece.
    for (const e of pieces(now, enemy).filter((p) => 'nbqr'.includes(p.type))) {
      const square = SQUARES.find(
        (q) =>
          !now.get(q) &&
          (color === 'w' ? +q[1] <= 5 : +q[1] >= 4) &&
          now.attackers(q, color).includes(to) &&
          old.attackers(q, color).length === 0 &&
          old.attackers(q, enemy).includes(e.square),
      );
      if (square) {
        out.push(`It keeps the ${on(e.type, e.square)} out of ${square}.`);
        break;
      }
    }
  }
  if (
    piece === 'k' &&
    queens &&
    from[1] === home &&
    to[1] === home &&
    'abgh'.includes(to[0]) &&
    !/[kq]/i.test(rights.replace(color === 'w' ? /[kq]/g : /[KQ]/g, ''))
  )
    out.push('It moves the king to a safer square before the position opens up.');
  if ('nbrq'.includes(piece) && pv[2]?.startsWith(to))
    out.push(`The ${NAME[piece]} is on its way to ${pv[2].slice(2, 4)} in the engine's line.`);
  const middle = (q) => Math.abs(q.charCodeAt(0) - 100.5) + Math.abs(+q[1] - 4.5);
  if (piece === 'n' && middle(to) < middle(from)) out.push('It brings the knight closer to the centre.');
  const king = pieces(now, color).find((p) => p.type === 'k').square;
  if (
    piece === 'p' &&
    !out.length &&
    Math.abs(king.charCodeAt(0) - from.charCodeAt(0)) <= 1 &&
    Math.abs(+king[1] - +from[1]) <= 1
  )
    out.push('It gives the king more room.');
  return out.slice(0, 2);
}

function isPassed(chess, square, color) {
  const file = square.charCodeAt(0);
  const ahead = (r) => (color === 'w' ? r > +square[1] : r < +square[1]);
  return !chess
    .board()
    .flat()
    .some(
      (p) =>
        p?.type === 'p' && p.color !== color && Math.abs(p.square.charCodeAt(0) - file) <= 1 && ahead(+p.square[1]),
    );
}

// The kinds of mistake the patterns page groups by.
export const THEMES = {
  hanging: {
    lesson: 'hanging',
    label: 'Leaving pieces unprotected',
    tip: 'Before you let go of a piece, check that every one of your pieces is still protected.',
  },
  tactics: {
    lesson: 'fork',
    label: 'Allowing tactics',
    tip: 'Before each move, look at every check, capture and double attack your opponent would have next.',
  },
  missed: {
    lesson: 'hanging',
    label: 'Missing chances',
    tip: 'When your opponent moves, ask what it left unprotected. Look at your checks and captures first.',
  },
  mate: {
    lesson: 'back-rank',
    label: 'Allowing checkmate',
    tip: 'When enemy pieces come near your king, look for their checks before continuing your own plan.',
  },
  king: {
    label: 'Weakening your king',
    tip: 'Castle early and keep the pawns in front of your king where they are unless you must move them.',
  },
  opening: {
    label: 'Slow development',
    tip: 'In the first ten moves, bring out a new piece each time instead of moving the same one twice.',
  },
  structure: {
    label: 'Damaging your pawns',
    tip: 'Before a pawn trade, check whether it leaves you with doubled or isolated pawns.',
  },
  passive: {
    label: 'Passive pieces',
    tip: 'When nothing is urgent, find your least active piece and give it a better square.',
  },
  plan: {
    label: 'Positional slips',
    tip: 'Compare your move with the suggested one and look at which squares and pieces it improves.',
  },
};

// What goes wrong after a weak move: { out: sentences, theme: key of THEMES }.
function problems(move, before, after) {
  const { color } = move;
  const me = SIDE[color];
  const foe = SIDE[other(color)];
  const out = [];
  let theme = null;
  const add = (kind, text) => {
    theme ??= kind;
    out.push(text);
  };
  if (matesFor(before.score, color) && !matesFor(after.score, color))
    add('missed', `${me} had a forced checkmate in ${Math.abs(before.score.mate)} and this lets it go.`);
  if (!after.lines.length) {
    add('missed', after.score.mate === 0 ? 'It ends the game.' : 'It lets the game end in a draw.');
    return { out, theme };
  }
  const replyPv = after.lines[0].pv;
  const reply = play(move.after, replyPv[0]).move;
  if (matesFor(after.score, other(color))) {
    add('mate', `It allows a forced checkmate in ${Math.abs(after.score.mate)}, starting with ${reply.san}.`);
    return { out, theme };
  }

  const taken = move.captured ? VALUE[move.captured] : 0;
  const swing = materialSwing(move.before, [uciOf(move), ...replyPv]);
  const bestSwing = materialSwing(move.before, before.lines[0].pv);
  if (reply.captured && captureGain(reply) - taken >= 1 && swing < 0) {
    const target = on(reply.captured, reply.to);
    const wasThreat = threatIn(move.before);
    if (reply.to === move.to)
      add('hanging', `It puts the ${target} where it can be taken: ${reply.san} wins material.`);
    else if (wasThreat?.move.to === reply.to)
      add('hanging', `It ignores the threat to the ${target}, and ${foe} can play ${reply.san}.`);
    else add('hanging', `It leaves the ${target} without enough protection, and ${foe} can play ${reply.san}.`);
  }
  const fork = forkTargets(reply.after, reply.to);
  if (fork.length)
    add('tactics', `It allows ${reply.san}, hitting the ${list(fork.map((p) => on(p.type, p.square)))} at once.`);
  for (const [, doing] of tactics(reply)) add('tactics', `It allows ${reply.san}, ${doing}.`);
  if (swing < 0 && !out.length) add('tactics', `It loses ${worth(-swing)} by force, starting with ${reply.san}.`);
  if (bestSwing > 0 && bestSwing > swing)
    add('missed', `It passes up ${worth(bestSwing - swing)} compared with the better move.`);

  const rights = (fen) => [...fen.split(' ')[2]].some((c) => (color === 'w' ? 'KQ' : 'kq').includes(c));
  if (rights(move.before) && !rights(move.after) && !move.san.startsWith('O-O'))
    add('king', `${me} can no longer castle.`);

  if (!out.length) {
    const board = new Chess(move.after);
    const king = pieces(board, color).find((p) => p.type === 'k').square;
    const home = color === 'w' ? '1' : '8';
    const moveNo = +move.before.split(' ')[5];
    const atHome = pieces(board, color).filter((p) => 'nb'.includes(p.type) && p.square[1] === home).length;
    if (
      move.piece === 'p' &&
      /q/.test(move.after) &&
      /Q/.test(move.after) &&
      king[1] === home &&
      !'de'.includes(king[0]) &&
      Math.abs(king.charCodeAt(0) - move.from.charCodeAt(0)) <= 1
    )
      add('king', `It loosens the pawns in front of ${me}'s king.`);
    const fault = newPawnFault(move, color);
    if (fault) add('structure', `It leaves ${me} with ${fault}.`);
    if (moveNo <= 10 && atHome >= 2 && 'nb'.includes(move.piece) && move.from[1] !== home && !move.captured)
      add(
        'opening',
        `It moves the same ${NAME[move.piece]} again while other pieces are still waiting to be developed.`,
      );
    if (moveNo <= 8 && move.piece === 'q' && atHome >= 3 && !move.captured)
      add('opening', 'It brings the queen out early, where it can be chased around.');
    const pov = (win) => (color === 'w' ? win : 100 - win);
    const now = pov(after.score.win);
    out.push(
      `No material is lost at once, but ${
        now >= 60
          ? `it gives away part of ${me}'s advantage`
          : now >= 45
            ? pov(before.score.win) >= 55
              ? `it lets ${foe} back into the game`
              : `it gives up the chance for something better`
            : now >= 30
              ? `it hands ${foe} the better position`
              : 'it makes a difficult position harder'
      }.`,
    );
    if ('nbrq'.includes(move.piece) && !move.promotion) {
      const [was, is] = [scope(move.before, move.from), scope(move.after, move.to)];
      if (was - is >= 3)
        add('passive', `The ${NAME[move.piece]} becomes passive: it covers ${is} squares instead of ${was}.`);
    }
    const idea = merits(move.after, replyPv, after.score, move)[0];
    out.push(`The strongest reply is ${reply.san}.${idea ? ` ${idea}` : ''}`);
  }
  return { out: out.slice(0, 3), theme: theme ?? 'plan' };
}

// The basics lesson (see basics.js) that covers what a move does, or null.
function ideaOf(move) {
  if (forkTargets(move.after, move.to).length) return 'fork';
  const text = tactics(move)[0]?.[0] ?? '';
  if (text.startsWith('pins')) return 'pin';
  if (text.startsWith('skewers')) return 'skewer';
  if (text.startsWith('uncovers')) return 'discovery';
  return move.captured && captureGain(move) > 0 ? 'hanging' : null;
}
// The same for a line that ends in checkmate.
function mateIdea(fen, pv) {
  const chess = new Chess(fen);
  const last = pv.map((uci) => chess.move(toMove(uci))).at(-1);
  const row = last.color === 'w' ? '8' : '1';
  const king = pieces(chess, chess.turn()).find((p) => p.type === 'k').square;
  return chess.isCheckmate() && 'rq'.includes(last.piece) && king[1] === row && last.to[1] === row
    ? 'back-rank'
    : 'mate';
}

// The engine's first choice in a position and why. `prev` is the move that led there, if known,
// and `avoided` the reply that punished what was played instead.
export function suggest(fen, { score, lines }, prev, avoided) {
  const { pv } = lines[0];
  const steps = lineSteps(fen, pv);
  const reasons = merits(fen, pv, score, prev, avoided);
  if (!reasons.length) {
    const plan = steps[2]?.label.replace(/^\d+\. /, '');
    reasons.push(
      `It improves the position without an immediate threat.${plan ? ` The plan is to continue with ${plan}.` : ''}`,
    );
  }
  return { san: play(fen, pv[0]).move.san, reasons, steps };
}

export function explain(moves, evals, items, i) {
  const move = moves[i];
  const item = items[i];
  const prev = moves[i - 1];
  const before = evals[i];
  const after = evals[i + 1];
  const { pv } = before.lines[0];
  const bad = isBad(item.cls);
  const wrong = bad ? problems(move, before, after) : null;
  const played = wrong
    ? wrong.out
    : merits(move.before, [uciOf(move), ...(after.lines[0]?.pv ?? [])], after.score, prev);
  if (!bad && !played.length) {
    played.push(
      item.cls === 'book'
        ? 'It follows well-known opening theory.'
        : `It keeps the position steady.${after.lines[0]?.pv[1] ? ` A natural follow-up is ${lineSteps(move.after, after.lines[0].pv, 2)[1].label.replace(/^\d+\. /, '')}.` : ''}`,
    );
  }
  if (item.cls === 'forced') played.unshift('It was the only legal move.');
  if (item.cls === 'great') played.unshift('It was the only strong move here; every alternative is clearly worse.');
  if (item.cls === 'brilliant') played.unshift('It offers material, and the sacrifice works.');

  const result = { played, best: null, theme: wrong?.theme, idea: null };
  if (wrong?.theme === 'hanging') result.idea = 'hanging';
  else if (wrong?.theme === 'mate') result.idea = mateIdea(move.after, after.lines[0].pv);
  else if (wrong?.theme === 'tactics') result.idea = ideaOf(play(move.after, after.lines[0].pv[0]).move);
  else if (wrong?.theme === 'missed')
    result.idea = matesFor(before.score, move.color)
      ? mateIdea(move.before, pv)
      : ideaOf(play(move.before, pv[0]).move);
  if (!item.isBest) {
    result.best = suggest(
      move.before,
      before,
      prev,
      after.lines.length ? play(move.after, after.lines[0].pv[0]).move : null,
    );
  }
  if (after.lines.length) result.continuation = lineSteps(move.after, after.lines[0].pv, 6);
  return result;
}
