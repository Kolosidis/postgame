// The puzzle trainer: which puzzle comes next, and what was solved. Kept in this browser.
import { THEMES } from '../chess/analysis.js';
import { readObject, save } from './store.js';
import { own, tick, today } from './train.js';

// Ids are those of the lessons in basics.js, where there is one.
export const TOPICS = {
  mix: { name: 'Mixed puzzles', about: 'A bit of everything. In a real game nobody tells you what to look for.' },
  mate: { name: 'Checkmate in one', about: 'Finish the game in a single move.' },
  mate2: { name: 'Checkmate in two', about: 'Force checkmate, one move further ahead.' },
  'back-rank': { name: 'Back-rank checkmate', about: 'The king is shut in by his own pawns.' },
  hanging: { name: 'Free pieces', about: 'Take what nobody protects.' },
  fork: { name: 'Forks', about: 'Attack two things with one move.' },
  pin: { name: 'Pins', about: 'Use a piece that cannot move away.' },
  skewer: { name: 'Skewers', about: 'Win what stands behind a big piece.' },
  discovery: { name: 'Discovered attacks', about: 'Move one piece to open the line of another.' },
  trapped: { name: 'Trapped pieces', about: 'Attack a piece that has nowhere to go.' },
};

const LEVEL = '_level'; // no puzzle has this id
const [LOW, HIGH, STEP] = [600, 1700, 25];
// { puzzle id: 0 when solved at the first try, else the day it was missed }, and the player's level.
const read = () => readObject('puzzles');
// The level at the end of each day with puzzles, oldest first: [day, level].
export const levels = () => Object.entries(readObject('levels')).map(([day, level]) => [+day, level]);

// Puzzles are [id, rating, position, moves]. `all` is puzzles.json.
export const listOf = (all, topic) => (topic === 'mix' ? Object.values(all).flat() : all[topic]);
export const solvedOf = (list) => {
  const seen = read();
  return list.filter(([id]) => seen[id] === 0).length;
};

// One missed on an earlier day comes back first. Otherwise a new one near the player's level.
export function nextPuzzle(list, random = Math.random) {
  const seen = read();
  const again = list.find(([id]) => seen[id] && seen[id] < today());
  if (again) return again;
  const level = seen[LEVEL] ?? LOW + 100;
  return near(
    list.filter(([id]) => seen[id] === undefined),
    level,
    random,
  );
}
function near(list, level, random) {
  const best = list.toSorted((a, b) => Math.abs(a[1] - level) - Math.abs(b[1] - level)).slice(0, 8);
  return best[Math.floor(random() * best.length)] ?? null;
}

// The same puzzle for everyone on a day, neither very easy nor very hard. The step is a prime, so that none comes
// back before all of them had their day, and the next day's has another topic.
export function dailyPuzzle(all, day = today()) {
  const list = listOf(all, 'mix').filter(([, rating]) => rating >= 800 && rating <= 1300);
  return list[(day * 7919) % list.length];
}
// The first try at today's: true when it was right, false when it was missed, null before it.
export function dailyResult() {
  const { _daily, _dailyRight } = read();
  return _daily === today() ? !!_dailyRight : null;
}
// Once it counts like any other puzzle. `day` is the one it was opened on: midnight may have passed since.
export function answerDaily(id, day, right) {
  if (read()._daily >= day) return;
  answerPuzzle(id, right);
  save('puzzles', JSON.stringify({ ...read(), _daily: day, _dailyRight: +right }));
}

// Puzzle sprint: easy at first, harder with every solved one. `used` holds the ids already shown.
export const rushPuzzle = (list, solved, used, random = Math.random) =>
  near(
    list.filter(([id]) => !used.has(id)),
    LOW + solved * STEP,
    random,
  );

// Best results of the timed games: { rush, squares }. Returns whether this one is a new best.
export const bests = () => readObject('best');
export function saveBest(game, score) {
  if (score <= (bests()[game] ?? 0)) return false;
  save('best', JSON.stringify({ ...bests(), [game]: score }));
  return true;
}

// The topic behind most of the player's saved mistakes, once there are two of a kind.
export function weakSpot() {
  const topics = own()
    .filter((c) => !c.learned)
    .map((c) => c.idea ?? THEMES[c.theme]?.lesson)
    .filter((id) => TOPICS[id]);
  const [top] = Object.entries(Object.groupBy(topics, (id) => id)).sort((a, b) => b[1].length - a[1].length);
  return top?.[1].length > 1 ? top[0] : null;
}

// Only the first try counts. The level follows the player up and down.
export function answerPuzzle(id, right) {
  const seen = read();
  const level = Math.max(LOW, Math.min(HIGH, (seen[LEVEL] ?? LOW + 100) + (right ? STEP : -STEP)));
  save('puzzles', JSON.stringify({ ...seen, [id]: right ? 0 : today(), [LEVEL]: level }));
  save(
    'levels',
    JSON.stringify(
      Object.fromEntries([
        ...levels()
          .filter(([day]) => day !== today())
          .slice(-364),
        [today(), level],
      ]),
    ),
  );
  tick('puzzles', right);
}

// The "is this move safe?" drill goes through its list in order, and starts over at the end.
export const safeAt = () => read()._safe ?? 0;
export function answerSafe(right) {
  save('puzzles', JSON.stringify({ ...read(), _safe: safeAt() + 1 }));
  tick('safe', right);
}
