// Practice from the player's own mistakes, and a record of reviewed games. Kept in this browser.
import { Chess } from 'chess.js';
import { explain, toMove } from '../chess/analysis.js';
import { playedLike } from '../chess/level.js';
import { ENDGAMES } from '../content/basics.js';
import { storage } from './storage.js';
import { readObject, save } from './store.js';

const WAIT = [1, 3, 7, 16, 35]; // days until a position comes back, by times solved in a row
const MAX_CARDS = 300;
const MAX_GAMES = 500;
export const SERIOUS = ['mistake', 'miss', 'blunder'];

const write = (key, value) => save(key, JSON.stringify(value));
// Makes room in an object: the entries worth least go first, and of those the oldest (they are stored
// in the order they were added).
function trim(all, max, worth) {
  const entries = Object.entries(all);
  const extra = entries.toSorted((a, b) => worth(a[1]) - worth(b[1])).slice(0, Math.max(0, entries.length - max));
  const gone = new Set(extra.map(([id]) => id));
  return Object.fromEntries(entries.filter(([id]) => !gone.has(id)));
}

export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const me = () => (storage.getItem('username') ?? '').toLowerCase();
const isMine = (user) => !user || user === me(); // games against bots and positions from pasted games have no user

// Saves up to three costly mistakes of `side` from a finished review. Returns how many were new.
export function saveMistakes({ id, user, side, moves, evals, items, route }) {
  const cards = readObject('cards');
  const room =
    3 -
    Object.entries(cards).filter(([k, c]) => k.startsWith(`${id}#`) && c.user === user && c.move.color === side[0])
      .length;
  if (room <= 0) return 0; // already saved: explaining every mistake again would be slow
  const worst = items
    .map((x, i) => ({ ...x, i }))
    .filter((x) => SERIOUS.includes(x.cls) && moves[x.i].color === side[0] && !cards[`${id}#${x.i}`])
    .map((x) => ({ ...x, ...explain(moves, evals, items, x.i) }))
    // Mistakes with a clear idea behind them teach more than quiet slips.
    .sort((a, b) => !!b.idea - !!a.idea || b.loss - a.loss)
    .slice(0, room);
  for (const { i, loss, best, theme, idea } of worst) {
    const { score, lines } = evals[i];
    cards[`${id}#${i}`] = {
      user,
      loss,
      theme,
      idea,
      route: `${route}/${i + 1}`,
      best: { san: best.san, reasons: best.reasons },
      move: { before: moves[i].before, color: moves[i].color, san: moves[i].san },
      before: { score, lines: [{ pv: lines[0].pv }] },
      streak: 0,
      due: 0,
    };
  }
  if (worst.length)
    write(
      'cards',
      trim(cards, MAX_CARDS, (c) => (!isMine(c.user) ? 0 : c.learned ? 1 : 2)),
    );
  return worst.length;
}

const nameOf = (headers, side) => (headers[side === 'white' ? 'White' : 'Black'] ?? '').toLowerCase();
// Called for every finished review of a Chess.com or Lichess game, and of a game against a bot (`user` is '').
export function recordGame({ id, side, moves, evals, items, accuracy, headers, route, user = nameOf(headers, side) }) {
  saveMistakes({ id, user, side, moves, evals, items, route });
  // Opening a friend's link to a game you both played must not replace your own entry.
  if (readObject('log')[id]?.user === me() && user !== me()) return;
  const count = (...cls) => items.filter((x, i) => moves[i].color === side[0] && cls.includes(x.cls)).length;
  const won = { '1-0': 'white', '0-1': 'black' }[headers.Result];
  write(
    'log',
    trim(
      {
        ...readObject('log'),
        [id]: {
          user,
          side,
          route,
          accuracy: accuracy[side[0]],
          like: playedLike(side[0], { accuracy, headers, moves }),
          serious: count(...SERIOUS),
          foe: headers[side === 'white' ? 'Black' : 'White'],
          result: !won ? 'Drew' : won === side ? 'Won' : 'Lost',
          date: `${headers.UTCDate ?? headers.Date ?? ''} ${headers.UTCTime ?? ''}`,
        },
      },
      MAX_GAMES,
      (g) => (isMine(g.user) ? 1 : 0),
    ),
  );
}

// The current player's reviewed games, oldest first.
export const gameLog = () =>
  Object.values(readObject('log'))
    .filter((g) => isMine(g.user) && g.accuracy != null)
    .sort((a, b) => a.date.localeCompare(b.date));

// The last seven days and the seven before, by the date of each game: { games, accuracy, serious }, or null.
export function weeks(now = today()) {
  const log = gameLog().map((g) => ({
    ...g,
    ago: Math.max(0, now - Date.parse(g.date.split(' ')[0].replaceAll('.', '-')) / 86400000),
  }));
  return [0, 1].map((week) => averages(log.filter((g) => Math.floor(g.ago / 7) === week)));
}
export function averages(games) {
  const mean = (key) => games.reduce((t, g) => t + g[key], 0) / games.length;
  return games.length ? { games: games.length, accuracy: mean('accuracy'), serious: mean('serious') } : null;
}

export const own = () =>
  Object.entries(readObject('cards'))
    .map(([id, c]) => ({ id, ...c }))
    .filter((c) => isMine(c.user));

// Positions to practise now: ones seen before come first, then the most costly.
export const dueCards = () =>
  own()
    .filter((c) => !c.learned && c.due <= today())
    .sort((a, b) => !!b.due - !!a.due || b.loss - a.loss);
export function cardStats() {
  const all = own();
  const waiting = all.filter((c) => !c.learned);
  return {
    total: all.length,
    learned: all.length - waiting.length,
    next: waiting.length ? Math.max(0, Math.min(...waiting.map((c) => c.due)) - today()) : null,
  };
}

// Solved at the first try: it comes back later each time, then counts as learned. Missed: back tomorrow.
export function answerCard(id, right) {
  const cards = readObject('cards');
  const c = cards[id];
  if (!c) return;
  c.streak = right ? c.streak + 1 : 0;
  if (c.streak > WAIT.length) c.learned = true;
  c.due = today() + WAIT[Math.max(0, Math.min(c.streak, WAIT.length) - 1)];
  write('cards', cards);
  tick('mistakes', right);
}

export const finished = () => readObject('trained');
export function finish(id) {
  write('trained', { ...readObject('trained'), [id]: true });
  if (ENDGAMES.some((e) => e.id === id)) tick('endgame');
}

// ---------- Today's plan ----------
// { day, mistakes, puzzles, safe, endgame: what was done that day, puzzlesRight and so on, streak, last: the last finished day,
// queens: one for every WALK days in a row, kept when the streak ends }

export const WALK = 8;
// Streaks from before the queens were counted have earned theirs too.
export const queensOf = (p) => p.queens ?? Math.floor((p.streak ?? 0) / WALK);
const GOALS = { mistakes: 3, puzzles: 5, safe: 5, endgame: 1 };

// What to do today, about ten minutes. Own mistakes appear only when there are any.
export function todaysPlan() {
  const p = readObject('plan');
  const done = (kind) => (p.day === today() ? (p[kind] ?? 0) : 0);
  const goals = { ...GOALS, mistakes: Math.min(GOALS.mistakes, done('mistakes') + dueCards().length) };
  const steps = Object.entries(goals)
    .filter(([, goal]) => goal)
    .map(([kind, goal]) => ({
      kind,
      goal,
      done: Math.min(goal, done(kind)),
      extra: done(kind) > goal,
      count: done(kind),
      right: p[`${kind}Right`],
    }));
  // `extra`: the player went on after reaching the goal. One missed day is forgiven.
  return {
    steps,
    next: steps.find((s) => s.done < s.goal),
    streak: today() - p.last <= 2 ? p.streak : 0,
    queens: queensOf(p),
    endgame: endgameOf(today()),
  };
}
// One that is new to the player if there is any, else a different one each day.
function endgameOf(day) {
  const done = finished();
  return (ENDGAMES.find((e) => !done[e.id]) ?? ENDGAMES[day % ENDGAMES.length]).id;
}

// Counts one position, puzzle or endgame towards today.
export function tick(kind, right) {
  const old = readObject('plan');
  const kept = { streak: old.streak ?? 0, queens: queensOf(old), ...(old.last !== undefined && { last: old.last }) };
  const p = old.day === today() ? old : { day: today(), ...kept };
  write('plan', {
    ...p,
    [kind]: (p[kind] ?? 0) + 1,
    ...(right !== undefined && { [`${kind}Right`]: (p[`${kind}Right`] ?? 0) + right }),
  });
  if (p.last === today() || todaysPlan().next) return;
  const streak = today() - p.last <= 2 ? p.streak + 1 : 1;
  const queens = queensOf(p) + (streak % WALK === 0);
  write('plan', { ...readObject('plan'), streak, queens, last: today() });
}

// A puzzle's starting position and its solution as verbose moves. Puzzles from Lichess (`line`) begin with
// the opponent's move, given as `last`.
export function openPosition(text) {
  if (text.includes('/')) return new Chess(text);
  const chess = new Chess();
  text.split(' ').forEach((san) => chess.move(san));
  return chess;
}
export function solution({ fen, solve, line }) {
  const chess = openPosition(fen);
  if (line) {
    const [last, ...moves] = line.split(' ').map((u) => chess.move(toMove(u)));
    return { start: last.after, moves, last };
  }
  return { start: chess.fen(), moves: solve.split(' ').map((san) => chess.move(san)) };
}
