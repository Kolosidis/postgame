// A year of games as the facts the recap shows. What the games cannot tell is null, and its screen is left out.
import { Chess } from 'chess.js';
import { openingFamily } from '../chess/patterns.js';
import { lastPosition } from '../chess/position.js';
import { openingName, viewFrom } from '../lib/chesscom.js';
import { endDay } from '../lib/periods.js';
import { averageOf, capturesIn, habitsOf, pieceOf, sansOf } from './habits.js';
import { closest } from './legends.js';

const POINTS = { Won: 1, Drew: 0.5, Lost: 0 };
const score = (list) => list.reduce((sum, g) => sum + POINTS[g.result], 0) / list.length;
const largest = (groups) => Object.values(groups).sort((a, b) => b.length - a.length)[0];

// `games` of the year, newest first. `earlier(speed)` finds the rating the year started with, or null.
export async function recapOf(games, user, year, earlier = () => null) {
  const all = games
    .map((game) => {
      const { side, foe, result } = viewFrom(game, user);
      return { game, side, foe, result, me: game[side], sans: sansOf(game.pgn), day: endDay(game) };
    })
    .filter((g) => g.sans.length)
    .reverse(); // oldest first from here on
  if (!all.length) return null;
  const by = (result) => all.filter((g) => g.result === result);
  const busiest = largest(Object.groupBy(all, (g) => g.day));
  const people = all.filter((g) => Number.isFinite(g.foe.rating)); // not Lichess's computer and anonymous opponents
  return {
    user,
    year,
    total: all.length,
    won: by('Won').length,
    drawn: by('Drew').length,
    lost: by('Lost').length,
    moves: all.reduce((sum, g) => sum + Math.ceil(g.sans.length / 2), 0),
    busiest: { day: busiest[0].day, games: busiest.length },
    square: squareIn(all),
    taken: takenIn(all),
    rival: rivalIn(people),
    rating: await ratingIn(all, earlier),
    openings: ['white', 'black'].map((side) => openingIn(all.filter((g) => g.side === side))).filter(Boolean),
    upset: upsetIn(all),
    streak: runIn(all, 'Won'),
    slump: runIn(all, 'Lost'),
    hours: hoursIn(all),
    mates: matesIn(all),
    legend: closest(averageOf(all.map((g) => habitsOf(g.sans, g.side, g.result))), all.length),
    focus: focusIn(all),
  };
}

const isMine = (i, side) => i % 2 === (side === 'white' ? 0 : 1);

// Where a move lands, and with what. Castling counts for the king.
function landing(san, side) {
  if (!san.startsWith('O-O')) return { to: san.match(/[a-h][1-8]/g).at(-1), piece: pieceOf(san) };
  return { to: (san.startsWith('O-O-O') ? 'c' : 'g') + (side === 'white' ? 1 : 8), piece: 'K' };
}

// How often the player's own pieces landed on each square, and the favourite with its most frequent guest.
function squareIn(all) {
  const landings = all.flatMap(({ sans, side }) =>
    sans.filter((_, i) => isMine(i, side)).map((san) => landing(san, side)),
  );
  const squares = Object.groupBy(landings, (l) => l.to);
  const favourite = largest(squares);
  if (!favourite) return null;
  return {
    name: favourite[0].to,
    visits: favourite.length,
    piece: largest(Object.groupBy(favourite, (l) => l.piece))[0].piece,
    counts: Object.fromEntries(Object.entries(squares).map(([square, list]) => [square, list.length])),
  };
}

// The pieces captured, by the player and by the opponents: { total, lost, pieces: [['Q', 12], …] }.
function takenIn(all) {
  const captures = all
    .flatMap(({ sans, side }) => capturesIn(sans).map((piece, i) => ({ piece, mine: isMine(i, side) })))
    .filter((c) => c.piece);
  const mine = captures.filter((c) => c.mine);
  if (!mine.length) return null;
  return {
    total: mine.length,
    lost: captures.length - mine.length,
    pieces: [...'QRBNP'].map((piece) => [piece, mine.filter((c) => c.piece === piece).length]),
  };
}

function rivalIn(all) {
  const games = largest(Object.groupBy(all, (g) => g.foe.username));
  if (!games || games.length < 2) return null;
  const points = score(games) * games.length;
  return {
    name: games[0].foe.username,
    games: games.length,
    points,
    theirs: games.length - points,
    first: games[0].day,
    last: games.at(-1).day,
  };
}

// In the speed played most.
async function ratingIn(all, earlier) {
  const games = largest(
    Object.groupBy(
      all.filter((g) => Number.isFinite(g.me.rating)),
      (g) => g.game.time_class,
    ),
  );
  if (!games || games.length < 2) return null;
  const line = games.map((g) => g.me.rating);
  const peak = games.reduce((best, g) => (g.me.rating > best.me.rating ? g : best));
  const speed = games[0].game.time_class;
  return { speed, from: await earlier(speed), to: line.at(-1), peak: peak.me.rating, day: peak.day, line };
}

// '' when it has no name. Chess.com calls some of those "Undefined".
const familyOf = (g) => openingFamily(openingName(g.game.pgn)).replace(/^Undefined$/, '');
function openingIn(all) {
  const named = all.filter((g) => familyOf(g) && !g.game.pgn.includes('[FEN ')); // from the usual start
  const games = largest(Object.groupBy(named, familyOf));
  if (!games || games.length < 3) return null; // not a favourite yet
  // The position most of these games reached after three moves each.
  const [usual] = largest(Object.groupBy(games, (g) => g.sans.slice(0, 6).join(' ')));
  return {
    name: familyOf(usual),
    side: usual.side,
    games: games.length,
    score: score(games),
    board: boardAfter(usual.sans.slice(0, 6), usual.side),
  };
}

// Positions as the props of <Mini>: after these moves, and at the end of a game.
function boardAfter(sans, side) {
  const chess = new Chess();
  const moves = sans.map((san) => chess.move(san));
  return { fen: chess.fen(), hot: moves.at(-1).to, flip: side === 'black' };
}
function endOf({ game, side }) {
  const { fen, last } = lastPosition(game);
  return { fen, hot: last?.to, flip: side === 'black' };
}

function upsetIn(all) {
  const gap = (g) => g.foe.rating - g.me.rating;
  const [best] = all.filter((g) => g.result === 'Won' && gap(g) > 0).sort((a, b) => gap(b) - gap(a));
  return best
    ? { gap: gap(best), me: best.me.rating, foe: best.foe.rating, name: best.foe.username, board: endOf(best) }
    : null;
}

// The longest run of one result.
function runIn(all, result) {
  let best = [];
  let run = [];
  for (const g of all) {
    run = g.result === result ? [...run, g] : [];
    if (run.length > best.length) best = run;
  }
  return best.length < 3 ? null : { games: best.length, day: best.at(-1).day };
}

function hoursIn(all) {
  if (all.length < 20) return null;
  const hours = [...Array(24).keys()].map((h) => all.filter((g) => new Date(g.game.end_time * 1000).getHours() === h));
  const enough = Math.max(8, all.length / 20);
  const ranked = [...hours.keys()]
    .filter((h) => hours[h].length >= enough)
    .sort((a, b) => score(hours[b]) - score(hours[a]));
  if (ranked.length < 2) return null;
  const at = (h) => ({ hour: h, score: score(hours[h]) });
  return { counts: hours.map((g) => g.length), best: at(ranked[0]), worst: at(ranked.at(-1)) };
}

// Checkmates by piece, the most deadly first. Castling counts for the rook.
function matesIn(all) {
  const mates = all.filter((g) => g.result === 'Won' && g.sans.at(-1).endsWith('#'));
  const mateBy = ({ sans }) => {
    const san = sans.at(-1);
    return san.startsWith('O') ? 'R' : (/=([QRBN])/.exec(san)?.[1] ?? pieceOf(san));
  };
  const pieces = Object.entries(Object.groupBy(mates, mateBy)).sort(([, a], [, b]) => b.length - a.length);
  return pieces.length
    ? { pieces: pieces.map(([piece, list]) => [piece, list.length]), board: endOf(pieces[0][1].at(-1)) }
    : null;
}

// The one thing to work on: what costs the most games compared with what is normal.
function focusIn(all) {
  const lost = all.filter((g) => g.result === 'Lost');
  const count = (test) => lost.filter(test).length;
  const onTime = (g) => g.me.result === 'timeout';
  const clock = count(onTime);
  const early = count((g) => g.sans.length < 40 && !onTime(g) && g.me.result !== 'abandoned');
  const late = count((g) => g.sans.length > 90 && !onTime(g));
  const worst = Object.values(Object.groupBy(all, (g) => `${g.side} ${familyOf(g)}`))
    .filter((list) => list.length >= 8 && familyOf(list[0]))
    .sort((a, b) => score(a) - score(b))[0];
  const found = [
    { kind: 'clock', games: clock, weight: clock / lost.length / 0.25 },
    { kind: 'early', games: early, weight: early / lost.length / 0.3 },
    { kind: 'late', games: late, weight: late / lost.length / 0.3 },
    worst && {
      kind: 'opening',
      games: worst.length,
      weight: (0.5 - score(worst)) / 0.15,
      name: familyOf(worst[0]),
      side: worst[0].side,
      score: score(worst),
    },
  ].filter((f) => f && f.games >= 3 && f.weight >= 1);
  return found.sort((a, b) => b.weight - a.weight)[0] ?? { kind: 'tactics' };
}
