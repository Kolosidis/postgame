const API = 'https://api.chess.com/pub/player/';
const playerUrl = (user) => API + encodeURIComponent(user.toLowerCase());

async function get(url, signal) {
  let res;
  try {
    res = await fetch(url, { signal, cache: 'no-cache' });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new Error(
      'Could not reach Chess.com. It may be refusing requests for a moment, or your connection is down. Wait a minute and try again, or paste the game’s PGN below.',
      {
        cause: e,
      },
    );
  }
  if (res.status === 404)
    throw new Error('Chess.com has no player with that username. Check the spelling.', { cause: 404 });
  if (!res.ok)
    throw new Error(
      `Chess.com is not answering right now (error ${res.status}). Try again in a minute, or paste the game’s PGN below.`,
    );
  return res.json();
}

// "2024/01" strings, newest first.
export async function fetchMonths(user, signal) {
  const { archives } = await get(`${playerUrl(user)}/games/archives`, signal);
  return archives.map((url) => url.split('/').slice(-2).join('/')).reverse();
}

// Standard chess only: chess.js cannot replay Chess960 castling or variants.
export async function fetchGames(user, month, signal) {
  const { games } = await get(`${playerUrl(user)}/games/${month}`, signal);
  return games
    .filter((g) => g.rules === 'chess' && g.pgn)
    .reverse()
    .map((g) => ({ ...g, month }));
}

// The player's picture, or '' without one.
export async function fetchPicture(user, signal) {
  const { avatar } = await get(playerUrl(user), signal);
  return avatar ?? '';
}

// Where players come from, as [name, 'GR'] or [name, ''] when it is not known. The site answers for one player at a
// time, so they come one by one. It stops early if the site keeps refusing.
export async function* fetchCountries(users, signal) {
  let refused = 0;
  for (const user of users) {
    try {
      const { country } = await get(playerUrl(user), signal);
      refused = 0;
      yield [user, country.split('/').pop()];
    } catch (err) {
      if (signal.aborted) return;
      if (err.cause === 404) yield [user, ''];
      else if (++refused === 3) return;
      else await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

export function viewFrom(game, user) {
  const side = game.black.username.toLowerCase() === user.toLowerCase() ? 'black' : 'white';
  const foe = game[side === 'white' ? 'black' : 'white'];
  return { side, foe, result: game[side].result === 'win' ? 'Won' : foe.result === 'win' ? 'Lost' : 'Drew' };
}

// From the link Chess.com puts in its PGNs, or the name Lichess puts there.
export const openingName = (pgn) =>
  (/\[ECOUrl ".*\/openings\/([^"]+)"/.exec(pgn)?.[1] ?? '')
    .replace(/(-with)?-?(\d|\.\.\.).*$/, '')
    .replaceAll('-', ' ') ||
  (/\[Opening "([^"?]+)"/.exec(pgn)?.[1] ?? '');
