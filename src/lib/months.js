// The games of finished months, kept in the browser: they never change, so the chess site is asked for them once.
// In a database of their own that is read one month at a time, because years of games are too much to hold in memory.
// ponytail: cleared only when the browser runs out of space, here or in save(), at some 4 kB a game.
import { connect, done } from './storage.js';

const DAY = 24 * 60 * 60 * 1000;
// Days until a month no longer changes, in every time zone. Lichess puts a game in the month it started, so a daily
// game can still join a month long after its end.
const SETTLED = { chesscom: 2, lichess: 90 };

// Runs one action on the saved months. Fails where the browser does not let sites save anything.
async function onMonths(mode, action) {
  const db = await connect('postgame-months', 'months');
  try {
    const tx = db.transaction('months', mode);
    const ask = action(tx.objectStore('months'));
    await done(tx); // running out of space shows only here, after the action itself went well
    return ask.result;
  } finally {
    db.close();
  }
}

export const clearMonths = () => onMonths('readwrite', (months) => months.clear()).catch(() => {});

// Whether a month ("2026/12") of a site is over for good.
export function isOver(site, month, now = Date.now()) {
  const [year, m] = month.split('/').map(Number);
  return now >= Date.UTC(year, m) + SETTLED[site] * DAY;
}

// A site's fetchGames() that looks at the saved months first.
export const keepMonths = (site, fetchGames) =>
  async function (user, month, signal, max) {
    if (!isOver(site, month)) return fetchGames(user, month, signal, max);
    // Only Lichess has a limit. Chess.com always sends the whole month, so that is kept once.
    const key = [site, user.toLowerCase(), month, site === 'lichess' ? max : ''].join('/');
    const kept = await onMonths('readonly', (months) => months.get(key)).catch(() => {});
    signal?.throwIfAborted(); // as a request would
    if (kept) return kept;
    const games = await fetchGames(user, month, signal, max);
    onMonths('readwrite', (months) => months.put(games, key)).catch(
      (err) => err?.name === 'QuotaExceededError' && clearMonths(),
    );
    return games;
  };
