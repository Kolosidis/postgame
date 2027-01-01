// Finished reviews, kept in this browser so a game opens instantly the second time.
import { START } from '../chess/position.js';
import { clearMonths } from './months.js';
import { storage } from './storage.js';

// Change the prefix when the engine, its depth or the stored shape changes.
const PREFIX = 'review1:';
const GAME = 'game1:'; // the game a review belongs to, so it opens without internet
const MAX = 300;

const saved = () =>
  Object.keys(storage)
    .filter((k) => k.startsWith(PREFIX))
    .map((k) => ({ k, t: +storage.getItem(k).slice(0, 13) }))
    .sort((a, b) => a.t - b.t);

const drop = (k) => {
  storage.removeItem(k);
  storage.removeItem(GAME + k.slice(PREFIX.length));
};

// What was saved as an object, or an empty one if it is missing or damaged.
export function readObject(key) {
  try {
    return JSON.parse(storage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

// Who this browser belongs to: the player practice and progress are kept for. `user` is '' at first.
export const savedPlayer = () => ({
  user: storage.getItem('username') ?? '',
  site: storage.getItem('site') === 'lichess' ? 'lichess' : 'chesscom',
});

// The story watched last, kept under 'story'.
export const storyKey = ({ site, user }, year) => `${site}/${user}/${year}`;

export const hasReview = (id) => storage.getItem(PREFIX + id) !== null;

// Returns the stored evaluations, or null if missing or damaged.
export function loadReview(id, positions) {
  try {
    const evals = JSON.parse(storage.getItem(PREFIX + id).slice(13));
    return evals.length === positions ? evals : null;
  } catch {
    return null;
  }
}

// Browsers may clear a site's data when space runs out or after some time without a visit. They decide themselves
// whether to grant this; Firefox asks the reader. So only once there is progress to keep, and once a visit.
let asked = false;
function askToKeep() {
  if (asked) return;
  asked = true;
  navigator.storage?.persist?.().catch(() => {});
}

// Saves anything. When the browser's space runs out, the saved months make room, and then the oldest reviews.
// Pages see the new value at once; the result says whether it was stored for good.
export async function save(key, value) {
  if (key.startsWith(PREFIX) || key === 'cards' || key === 'puzzles') askToKeep();
  let old;
  let cleared = !globalThis.indexedDB; // no months are saved without it
  for (;;) {
    try {
      return (await storage.setItem(key, value)) !== false;
    } catch {
      if (!cleared) {
        cleared = true;
        await clearMonths();
        continue;
      }
      old ??= saved().filter((x) => x.k !== key);
      if (!old.length) return false; // blocked, or full of other things
      drop(old.shift().k);
    }
  }
}

// Stored as a 13-digit timestamp followed by JSON.
export function saveReview(id, evals) {
  const old = saved().filter((x) => x.k !== PREFIX + id);
  while (old.length >= MAX) drop(old.shift().k);
  save(PREFIX + id, Date.now() + JSON.stringify(evals));
}

// Is this the game last played against a bot in this browser? Shared links to other games are not.
export function playedHere(moves, side) {
  try {
    const g = JSON.parse(storage.getItem('play'));
    return (
      g.side === side && (g.start ?? START) === moves[0].before && g.moves.join() === moves.map((m) => m.lan).join()
    );
  } catch {
    return false;
  }
}

// Keeps a reviewed Chess.com or Lichess game, with only what the app shows.
export function saveGame({ url, month, pgn, time_class, end_time, accuracies, white, black }) {
  if (!hasReview(url) || storage.getItem(GAME + url) !== null) return;
  const player = ({ username, rating, result }) => ({ username, rating, result });
  save(
    GAME + url,
    JSON.stringify({ url, month, pgn, time_class, end_time, accuracies, white: player(white), black: player(black) }),
  );
}
const readGame = (key) => {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
};
const gameKeys = () => Object.keys(storage).filter((k) => k.startsWith(GAME));
// By the number at the end of its address.
export const savedGame = (id) => readGame(gameKeys().find((k) => k.endsWith(`/${id}`)));
// All of one player's, newest first.
export const savedGames = (user) =>
  gameKeys()
    .map(readGame)
    .filter((g) => g && [g.white, g.black].some((p) => p.username.toLowerCase() === user.toLowerCase()))
    .sort((a, b) => b.end_time - a.end_time);
