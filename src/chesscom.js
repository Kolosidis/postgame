const API = 'https://api.chess.com/pub/player/';

async function get(url, signal) {
  let res;
  try {
    res = await fetch(url, { signal, cache: 'no-cache' });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new Error('Could not reach Chess.com. Check your connection and try again, or paste the game’s PGN below.');
  }
  if (res.status === 404) throw new Error('Chess.com has no player with that username. Check the spelling.');
  if (!res.ok) throw new Error(`Chess.com is not answering right now (error ${res.status}). Try again in a minute, or paste the game’s PGN below.`);
  return res.json();
}

// "2024/01" strings, newest first.
export async function fetchMonths(user, signal) {
  const { archives } = await get(`${API}${encodeURIComponent(user.toLowerCase())}/games/archives`, signal);
  return archives.map((url) => url.split('/').slice(-2).join('/')).reverse();
}

// Standard chess only: chess.js cannot replay Chess960 castling or variants.
export async function fetchGames(user, month, signal) {
  const { games } = await get(`${API}${encodeURIComponent(user.toLowerCase())}/games/${month}`, signal);
  return games.filter((g) => g.rules === 'chess' && g.pgn).reverse();
}
