// What the Stats page shows, from a player's games as `seenBy` in recap.js gives them: the oldest first.
import { parseClocks } from '../chess/analysis.js';
import { balanceOf, lastingLead, ROOK } from '../recap/habits.js';
import { boardAfter, endingOf, familyOf, isBlacks, largest, pointsOf, score, whitesPart } from '../recap/recap.js';

const ENOUGH = 5; // games before an average says something
const sum = (list) => list.reduce((a, b) => a + b, 0);
const mean = (list) => sum(list) / list.length;

// ---------- Strength ----------

const isRated = (g) => Number.isFinite(g.me.rating) && Number.isFinite(g.foe.rating);
// The share of points the ratings predict (the Elo formula).
const expectedOf = (g) => 1 / (1 + 10 ** ((g.foe.rating - g.me.rating) / 400));

export function strengthOf(all) {
  const games = all.filter(isRated);
  if (games.length < 2) return null;
  const wins = games.filter((g) => g.result === 'Won');
  return {
    games,
    now: games.at(-1).me.rating,
    change: games.at(-1).me.rating - games[0].me.rating,
    best: wins.length ? wins.reduce((a, b) => (b.foe.rating > a.foe.rating ? b : a)) : null,
    points: pointsOf(games),
    expected: sum(games.map(expectedOf)),
    levels: levelsIn(games),
    openings: openingsIn(games),
  };
}

// The opponents from the weakest to the strongest, in up to six groups of equal size: [{ rating, score, expected }].
const GROUP = 8;
function levelsIn(games) {
  const count = Math.min(6, Math.floor(games.length / GROUP));
  if (count < 3) return null;
  const sorted = games.toSorted((a, b) => a.foe.rating - b.foe.rating);
  const start = (i) => Math.round((i * sorted.length) / count);
  return [...Array(count).keys()].map((i) => {
    const group = sorted.slice(start(i), start(i + 1));
    return {
      rating: Math.round(mean(group.map((g) => g.foe.rating))),
      score: score(group),
      expected: mean(group.map(expectedOf)),
    };
  });
}

// The level from which on the player scores less than half, or null.
export function limitOf(levels) {
  const last = levels.findLastIndex((l) => l.score >= 0.5);
  return levels[last + 1]?.rating ?? null;
}

// An opening is named after what the player chose, or else after what the opponent did.
function openingOf(g) {
  const family = familyOf(g);
  const name = g.side === 'white' ? whitesPart(family) : family;
  const chosen = isBlacks(family) === (g.side === 'black');
  return family && (chosen ? name : `Against the ${whitesPart(family)}`);
}
// The openings played most, the one that gains the most points first.
function openingsIn(games) {
  const groups = Object.groupBy(games, (g) => `${g.side}/${openingOf(g)}`);
  return Object.values(groups)
    .filter((list) => list.length >= ENOUGH && openingOf(list[0]))
    .sort((a, b) => b.length - a.length)
    .slice(0, 6)
    .map((list) => {
      const [usual] = largest(Object.groupBy(list, (g) => g.sans.slice(0, 6).join(' ')));
      return {
        name: openingOf(list[0]),
        side: list[0].side,
        games: list.length,
        score: score(list),
        gain: score(list) - mean(list.map(expectedOf)),
        board: boardAfter(usual.sans.slice(0, 6), usual.side),
      };
    })
    .sort((a, b) => b.gain - a.gain);
}

// ---------- Turning points ----------

export const RESULTS = ['Won', 'Drew', 'Lost'];
export const STATES = ['ahead', 'level', 'behind'];
const AFTER = 30; // half-moves: both sides have made 15 moves

// Who has more pieces at move 15, or at the end of a shorter game. The middle one of three half-moves, so that an
// exchange that is only half done does not count.
function stateAfterOpening(balance) {
  const end = Math.min(AFTER, balance.length);
  const around = balance.slice(Math.max(0, end - 2), end + 1).sort((a, b) => a - b);
  const lead = around[Math.floor(around.length / 2)];
  return lead > 0 ? 'ahead' : lead < 0 ? 'behind' : 'level';
}

export function turningOf(all) {
  const games = all.map((g) => {
    const balance = balanceOf(g.sans, g.side === 'white' ? 0 : 1);
    const theirs = balance.map((lead) => -lead);
    return {
      ...g,
      state: stateAfterOpening(balance),
      winning: Math.max(0, ...lastingLead(balance)) >= ROOK,
      losing: Math.max(0, ...lastingLead(theirs)) >= ROOK,
      up: balance.at(-1) > 0,
    };
  });
  const count = (list, test) => ({ total: list.length, of: list.filter(test).length });
  const lost = games.filter((g) => g.result === 'Lost');
  const onTime = lost.filter((g) => endingOf(g) === 'time');
  return {
    // How many games went from each state to each result.
    flow: STATES.map((state) =>
      RESULTS.map((result) => games.filter((g) => g.state === state && g.result === result).length),
    ),
    won: count(
      games.filter((g) => g.winning),
      (g) => g.result === 'Won',
    ),
    saved: count(
      games.filter((g) => g.losing),
      (g) => g.result !== 'Lost',
    ),
    time: { total: lost.length, of: onTime.length, up: onTime.filter((g) => g.up).length },
    clock: clockIn(games),
  };
}

// A game in parts of five moves; the last part holds everything after move 40.
const PART = 5;
export const PARTS = ['1–5', '6–10', '11–15', '16–20', '21–25', '26–30', '31–35', '36–40', '41+'];

// The share of the starting time left at the end of each part, for the player and the opponents: [{ me, foe }].
// It stops where too few games go on.
function clockIn(games) {
  const timed = games.flatMap((g) => {
    const control = /\[TimeControl "([^"]*)"/.exec(g.game.pgn)?.[1];
    const clocks = parseClocks(g.game.pgn, control, g.sans);
    return clocks ? [{ clocks, base: parseInt(control), me: g.side === 'white' ? 0 : 1 }] : [];
  });
  const parts = [];
  for (let i = 0; i < PARTS.length; i++) {
    const at = ((i + 1) * PART - 1) * 2; // White's last move of the part
    const on = timed.filter((g) => g.clocks.length > at + 1);
    if (on.length < ENOUGH) break;
    const left = (who) => mean(on.map((g) => Math.min(1, g.clocks[at + who(g)].left / g.base)));
    parts.push({ me: left((g) => g.me), foe: left((g) => 1 - g.me) });
  }
  return parts;
}

// The accuracy of both and the share of the player's serious mistakes in each part: [{ me, foe, serious }].
// `moves` are those of reviewed games: [{ move, mine, accuracy, serious }]. A part with too few moves is null.
export function partsOf(moves) {
  return PARTS.map((_, i) => {
    const here = moves.filter((m) => Math.min(PARTS.length - 1, Math.floor((m.move - 1) / PART)) === i);
    const [mine, theirs] = [true, false].map((me) => here.filter((m) => m.mine === me));
    if (Math.min(mine.length, theirs.length) < PART * 2) return null;
    return {
      me: mean(mine.map((m) => m.accuracy)),
      foe: mean(theirs.map((m) => m.accuracy)),
      serious: mine.filter((m) => m.serious).length / mine.length,
    };
  });
}

// The first of the two parts in a row with the most serious mistakes, or null.
export function hardestOf(parts) {
  const pairs = parts
    .slice(1)
    .map((part, i) => ({ i, cost: part && parts[i] ? part.serious + parts[i].serious : 0 }))
    .sort((a, b) => b.cost - a.cost);
  return pairs[0].cost ? pairs[0].i : null;
}
