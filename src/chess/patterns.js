// Turns finished reviews into habits: what keeps going wrong, when, and in which openings.
import { Chess, SQUARES } from 'chess.js';
import { openingName } from '../lib/chesscom.js';
import { lessonFor } from '../content/lessons.js';
import { explain, isBad, parseClocks, reviewGame, THEMES } from './analysis.js';

const WORTH = { n: 3, b: 3, r: 5, q: 9 };

// Endgame: both sides are down to about a queen and a minor piece, or less.
export function phaseOf(fen, ply) {
  const count = (re) => [...fen.split(' ')[0].matchAll(re)].reduce((t, m) => t + WORTH[m[0].toLowerCase()], 0);
  if (count(/[NBRQ]/g) <= 13 && count(/[nbrq]/g) <= 13) return 'endgame';
  return ply < 20 ? 'opening' : 'middlegame';
}

// "Sicilian Defense Kan Maroczy Bind" -> "Sicilian Defense", so variations count together.
export const openingFamily = (name) =>
  /^.*?\b(Defense|Gambit|Game|Opening|Attack|System)\b( Declined| Accepted)?/.exec(name)?.[0] ?? name;

// An opening is made by both players. `mine` is the player's part of it and `reply` what the opponent chose.
export function openingParts(name, side, [first, second]) {
  const family = openingFamily(name);
  const isDefence = /Defense$/.test(family); // the name comes from Black's choice
  if (side === 'white')
    return { mine: `1. ${first}`, reply: isDefence ? family : [`1… ${second}`, family].filter(Boolean).join(', ') };
  const rest = name
    .slice(family.length)
    .replace(/^[: ]+/, '')
    .split(',')[0];
  const line = isDefence && (/^.*?\b(Variation|Attack|Gambit|System|Defense)\b/.exec(rest)?.[0] ?? rest.split(' ')[0]);
  return {
    mine: `1… ${second} against 1. ${first}`,
    reply: [family, line].filter(Boolean).join(', ') || 'Other moves',
  };
}

// One reviewed game, from the point of view of `side` ("white" or "black").
export function gameReport({ game, pgn, headers, moves, evals, side, result }) {
  const color = side[0];
  const { items, accuracy } = reviewGame(moves, evals);
  const clocks = parseClocks(pgn, headers.TimeControl, moves);
  const phases = {};
  const mistakes = [];
  items.forEach((item, i) => {
    if (moves[i].color !== color) return;
    const phase = phaseOf(moves[i].before, i);
    const p = (phases[phase] ??= { sum: 0, n: 0 });
    p.sum += item.accuracy;
    p.n += 1;
    if (isBad(item.cls))
      mistakes.push({
        i,
        san: moves[i].san,
        cls: item.cls,
        loss: item.loss,
        phase,
        pace: clocks?.[i].pace,
        theme: explain(moves, evals, items, i).theme,
      });
  });
  return {
    game,
    side,
    result,
    accuracy: accuracy[color],
    opening: openingParts(openingName(pgn), side, [moves[0].san, moves[1].san]),
    lesson: lessonFor(moves, side),
    timed: !!clocks,
    phases,
    mistakes,
  };
}

// The first well-known attack in a game: { i: the move, id: its lesson in basics.js }, or null.
export function attackIn(moves) {
  const line = moves.map((m) => m.san).join(' ');
  for (const [i, m] of moves.entries()) {
    const id = attackAt(moves, i, line);
    if (id) return { i, id, color: m.color };
  }
  return null;
}
const FREE_PAWN = 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5';
const LIVER = 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5'; // Black walks into it, whether White sees it or not
function attackAt(moves, i, line) {
  if (i === 6 && line.startsWith(FREE_PAWN)) return 'a-shilling';
  if (i === 9 && line.startsWith(LIVER)) return 'a-liver';
  const { color, piece, to, san, captured, after } = moves[i];
  if (!'nbq'.includes(piece)) return null;
  // The same square seen from the attacker's side: f7 is f2 for Black.
  const flip = (square) => (color === 'w' ? square : square[0] + (9 - square[1]));
  const mate = san.endsWith('#');
  const chess = new Chess(after);
  const enemy = chess.turn();
  const has = (square, type, side) => {
    const p = chess.get(flip(square));
    return p?.type === type && p.color === side;
  };
  const helped = (type) => chess.attackers(to, color).some((s) => chess.get(s).type === type);
  if (piece === 'n') {
    if (mate) {
      const king = chess.findPiece({ type: 'k', color: enemy })[0];
      const near = (s) => Math.max(Math.abs(s.charCodeAt(0) - king.charCodeAt(0)), Math.abs(s[1] - king[1])) === 1;
      if (SQUARES.filter(near).every((s) => chess.get(s)?.color === enemy)) return 'a-smother';
    }
    if (to === flip('f7') && captured === 'p' && has('e8', 'k', enemy) && helped('b')) return 'a-liver';
    if (to === flip('c7') && has('e8', 'k', enemy) && has('a8', 'r', enemy)) return 'a-c7';
  }
  if (mate && piece !== 'q' && moves[i - 3]?.captured === 'q') return 'a-legal';
  if (mate && piece === 'q' && helped('b')) {
    if (to === flip('f7') && i < 20) return 'h-scholar';
    if (to === flip('h7')) return 'a-h7';
  }
  const next = moves[i + 2];
  if (piece === 'b' && to === flip('h7') && captured === 'p' && moves[i + 1]?.captured === 'b')
    return next?.piece === 'n' && next.to === flip('g5') && next.san.endsWith('+') ? 'a-gift' : null;
  return null;
}

// What one game teaches: the three costliest of the mistakes at `at`, grouped by what went wrong.
export function takeaways(moves, evals, items, at) {
  const worst = at
    .toSorted((a, b) => items[b].loss - items[a].loss)
    .slice(0, 3)
    .map((i) => {
      const { theme, idea } = explain(moves, evals, items, i);
      return { i, theme, lesson: idea ?? THEMES[theme].lesson };
    });
  return Object.values(Object.groupBy(worst, (m) => m.theme)).map((list) => ({
    theme: list[0].theme,
    lesson: list.find((m) => m.lesson)?.lesson,
    at: list.map((m) => m.i).sort((a, b) => a - b),
  }));
}

// The most common number, if it came up at least twice.
function usual(numbers) {
  const top = commonest(numbers, (n) => n);
  return top?.length > 1 ? top[0] : null;
}
// The biggest group of a list.
function commonest(list, key) {
  return Object.values(Object.groupBy(list, key)).sort((a, b) => b.length - a.length)[0];
}

// Mistakes grouped by what went wrong, the costliest first.
const byTheme = (mistakes) =>
  Object.values(Object.groupBy(mistakes, (m) => m.theme))
    .map((list) => ({
      theme: list[0].theme,
      count: list.length,
      games: new Set(list.map((m) => m.report)).size,
      cost: list.reduce((t, m) => t + m.loss, 0),
      worst: list.toSorted((a, b) => b.loss - a.loss).slice(0, 3),
    }))
    // "plan" is the catch-all, so it never outranks something specific.
    .sort((a, b) => (a.theme === 'plan') - (b.theme === 'plan') || b.cost - a.cost);

const results = (list) => ({
  side: list[0].side,
  games: list.length,
  points: list.reduce((t, r) => t + { Won: 1, Drew: 0.5, Lost: 0 }[r.result], 0),
  accuracy: list.reduce((t, r) => t + r.accuracy, 0) / list.length,
});
// Groups of reports by a name, the most played first.
const grouped = (reports, key) =>
  Object.entries(Object.groupBy(reports, key)).sort((a, b) => b[1].length - a[1].length);

// The player's openings, each split by what the opponent answered, with what to work on there.
const openingsOf = (reports, mistakes) =>
  grouped(reports, (r) => `${r.side}|${r.opening.mine}`).map(([key, list]) => ({
    name: key.split('|')[1],
    ...results(list),
    replies: grouped(list, (r) => r.opening.reply).map(([name, games]) => {
      const lesson = commonest(
        games.filter((r) => r.lesson),
        (r) => r.lesson.lesson.id,
      )?.[0].lesson.lesson;
      return {
        name,
        ...results(games),
        lesson,
        left: usual(
          games.flatMap((r) => (r.lesson?.ply && r.lesson.lesson === lesson ? [Math.ceil(r.lesson.ply / 2)] : [])),
        ),
        // The most common kind; the costlier of two equals, and the catch-all only when there is nothing else.
        improve: byTheme(mistakes.filter((m) => m.phase === 'opening' && games.includes(m.report))).toSorted(
          (a, b) => (a.theme === 'plan') - (b.theme === 'plan') || b.count - a.count,
        )[0],
      };
    }),
  }));

export function summarise(reports) {
  const all = reports.flatMap((r) => r.mistakes.map((m) => ({ ...m, report: r })));
  const phases = ['opening', 'middlegame', 'endgame'].flatMap((name) => {
    const n = reports.reduce((t, r) => t + (r.phases[name]?.n ?? 0), 0);
    return n
      ? [
          {
            name,
            moves: n,
            accuracy: reports.reduce((t, r) => t + (r.phases[name]?.sum ?? 0), 0) / n,
            mistakes: all.filter((m) => m.phase === name).length,
          },
        ]
      : [];
  });

  const timed = all.filter((m) => m.pace);
  return {
    games: reports.length,
    accuracy: reports.reduce((t, r) => t + r.accuracy, 0) / reports.length,
    mistakes: all.length,
    themes: byTheme(all),
    phases,
    openings: openingsOf(reports, all),
    clock: timed.length
      ? {
          total: timed.length,
          rushed: timed.filter((m) => m.pace === 'rushed').length,
          trouble: timed.filter((m) => m.pace === 'trouble').length,
        }
      : null,
  };
}
