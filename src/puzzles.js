// The puzzle trainer: which puzzle comes next, and what was solved. Kept in this browser.
import { storage } from './storage.js';
import { save } from './store.js';
import { tick, today } from './train.js';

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
const read = (key = 'puzzles') => { try { return JSON.parse(storage.getItem(key)) ?? {}; } catch { return {}; } };
// The level at the end of each day with puzzles, oldest first: [day, level].
export const levels = () => Object.entries(read('levels')).map(([day, level]) => [+day, level]);

// Puzzles are [id, rating, position, moves]. `all` is puzzles.json.
export const listOf = (all, topic) => (topic === 'mix' ? Object.values(all).flat() : all[topic]);
export const solvedOf = (list) => { const seen = read(); return list.filter(([id]) => seen[id] === 0).length; };

// One missed on an earlier day comes back first. Otherwise a new one near the player's level.
export function nextPuzzle(list, random = Math.random) {
  const seen = read();
  const again = list.find(([id]) => seen[id] && seen[id] < today());
  if (again) return again;
  const level = seen[LEVEL] ?? LOW + 100;
  const near = list.filter(([id]) => seen[id] === undefined).sort((a, b) => Math.abs(a[1] - level) - Math.abs(b[1] - level)).slice(0, 8);
  return near[Math.floor(random() * near.length)] ?? null;
}

// Only the first try counts. The level follows the player up and down.
export function answerPuzzle(id, right) {
  const seen = read();
  const level = Math.max(LOW, Math.min(HIGH, (seen[LEVEL] ?? LOW + 100) + (right ? STEP : -STEP)));
  save('puzzles', JSON.stringify({ ...seen, [id]: right ? 0 : today(), [LEVEL]: level }));
  save('levels', JSON.stringify(Object.fromEntries([...levels().filter(([day]) => day !== today()).slice(-364), [today(), level]])));
  tick('puzzles');
}

// The "is this move safe?" drill goes through its list in order, and starts over at the end.
export const safeAt = () => read()._safe ?? 0;
export function answerSafe() {
  save('puzzles', JSON.stringify({ ...read(), _safe: safeAt() + 1 }));
  tick('safe');
}
