// Turns finished reviews into habits: what keeps going wrong, when, and in which openings.
import { explain, isBad, parseClocks, reviewGame } from './analysis.js';

const WORTH = { n: 3, b: 3, r: 5, q: 9 };

// Endgame: both sides are down to about a queen and a minor piece, or less.
export function phaseOf(fen, ply) {
  const count = (re) => [...fen.split(' ')[0].matchAll(re)].reduce((t, m) => t + WORTH[m[0].toLowerCase()], 0);
  if (count(/[NBRQ]/g) <= 13 && count(/[nbrq]/g) <= 13) return 'endgame';
  return ply < 20 ? 'opening' : 'middlegame';
}

export const openingName = (pgn) =>
  (/\[ECOUrl ".*\/openings\/([^"]+)"/.exec(pgn)?.[1] ?? '').replace(/(-with)?-?(\d|\.\.\.).*$/, '').replaceAll('-', ' ');
// "Sicilian Defense Kan Maroczy Bind" -> "Sicilian Defense", so variations count together.
export const openingFamily = (name) => /^.*?\b(Defense|Gambit|Game|Opening|Attack|System)\b/.exec(name)?.[0] ?? name;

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
    if (isBad(item.cls)) mistakes.push({ i, san: moves[i].san, cls: item.cls, loss: item.loss, phase, pace: clocks?.[i].pace, theme: explain(moves, evals, items, i).theme });
  });
  return { game, side, result, accuracy: accuracy[color], opening: openingFamily(openingName(pgn)), timed: !!clocks, phases, mistakes };
}

export function summarise(reports) {
  const all = reports.flatMap((r) => r.mistakes.map((m) => ({ ...m, report: r })));
  const themes = Object.values(Object.groupBy(all, (m) => m.theme))
    .map((list) => ({
      theme: list[0].theme,
      count: list.length,
      games: new Set(list.map((m) => m.report)).size,
      cost: list.reduce((t, m) => t + m.loss, 0),
      worst: list.toSorted((a, b) => b.loss - a.loss).slice(0, 3),
    }))
    // "plan" is the catch-all, so it never outranks something specific.
    .sort((a, b) => (a.theme === 'plan') - (b.theme === 'plan') || b.cost - a.cost);

  const phases = ['opening', 'middlegame', 'endgame'].flatMap((name) => {
    const n = reports.reduce((t, r) => t + (r.phases[name]?.n ?? 0), 0);
    return n ? [{ name, moves: n, accuracy: reports.reduce((t, r) => t + (r.phases[name]?.sum ?? 0), 0) / n, mistakes: all.filter((m) => m.phase === name).length }] : [];
  });

  const openings = Object.entries(Object.groupBy(reports.filter((r) => r.opening), (r) => `${r.opening}|${r.side}`))
    .map(([key, list]) => ({
      name: key.split('|')[0],
      side: list[0].side,
      games: list.length,
      points: list.reduce((t, r) => t + { Won: 1, Drew: 0.5, Lost: 0 }[r.result], 0),
      accuracy: list.reduce((t, r) => t + r.accuracy, 0) / list.length,
    }))
    .filter((o) => o.games > 1)
    .sort((a, b) => b.games - a.games);

  const timed = all.filter((m) => m.pace);
  return {
    games: reports.length,
    accuracy: reports.reduce((t, r) => t + r.accuracy, 0) / reports.length,
    mistakes: all.length,
    themes,
    phases,
    openings,
    clock: timed.length ? { total: timed.length, rushed: timed.filter((m) => m.pace === 'rushed').length, trouble: timed.filter((m) => m.pace === 'trouble').length } : null,
  };
}
