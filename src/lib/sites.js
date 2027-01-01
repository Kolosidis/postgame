// Where games come from. Both sites offer the same functions and the same shape of game.
import * as chesscom from './chesscom.js';
import * as lichess from './lichess.js';
import { keepMonths } from './months.js';

const site = (key, name, functions) => ({ name, ...functions, fetchGames: keepMonths(key, functions.fetchGames) });
export const SITES = {
  chesscom: site('chesscom', 'Chess.com', chesscom),
  lichess: site('lichess', 'Lichess', lichess),
};
export const siteOf = (url) => (url.startsWith('https://lichess.org/') ? 'lichess' : 'chesscom');

// The choices of game speed on a site, by the `time_class` of its games.
export const speedsOn = (site) => ({
  '': 'All speeds',
  ...(site === 'lichess' && { ultraBullet: 'UltraBullet' }),
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: 'Rapid',
  ...(site === 'lichess' && { classical: 'Classical' }),
  daily: 'Daily',
});

// The newest `amount` games of one speed and played as one `side` ('' for any), looking back at most a year of play.
export async function fetchRecent(site, user, months, amount, { speed, side }, signal) {
  const found = [];
  for (const month of months.slice(0, 12)) {
    const games = await SITES[site].fetchGames(user, month, signal);
    found.push(
      ...games.filter((g) => (!speed || g.time_class === speed) && (!side || chesscom.viewFrom(g, user).side === side)),
    );
    if (found.length >= amount) break;
  }
  return found.slice(0, amount);
}
