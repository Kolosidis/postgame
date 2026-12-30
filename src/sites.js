// Where games come from. Both sites offer the same two functions and the same shape of game.
import * as chesscom from './chesscom.js';
import * as lichess from './lichess.js';

export const SITES = { chesscom: { name: 'Chess.com', ...chesscom }, lichess: { name: 'Lichess', ...lichess } };
export const siteOf = (url) => (url.startsWith('https://lichess.org/') ? 'lichess' : 'chesscom');

// The newest `amount` games of one speed ('' for any), looking back at most a year of play.
export async function fetchRecent(site, user, months, amount, speed, signal) {
  const found = [];
  for (const month of months.slice(0, 12)) {
    found.push(...(await SITES[site].fetchGames(user, month, signal)).filter((g) => !speed || g.time_class === speed));
    if (found.length >= amount) break;
  }
  return found.slice(0, amount);
}
