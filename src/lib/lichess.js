// Reads a player's public games from Lichess, in the shape Chess.com uses, so the pages need not care.
const API = 'https://lichess.org/api/';
const MAX = 100; // ponytail: newest games per month. Lichess sends about 25 a second; load more on request if people ask.
const SPEEDS = 'ultraBullet,bullet,blitz,rapid,classical,correspondence'; // leaves the variants out

async function get(path, accept, signal, options) {
  let res;
  try {
    res = await fetch(API + path, { signal, headers: { Accept: accept }, ...options });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new Error('Could not reach Lichess. Check your connection and try again, or paste the game’s PGN below.', {
      cause: e,
    });
  }
  if (res.status === 404) throw new Error('Lichess has no player with that username. Check the spelling.');
  if (res.status === 429) throw new Error('Lichess asks us to slow down. Wait a minute, then try again.');
  if (!res.ok)
    throw new Error(
      `Lichess is not answering right now (error ${res.status}). Try again in a minute, or paste the game’s PGN below.`,
    );
  return res;
}

// "2024/01" strings, newest first: every month between the first and the last visit.
export async function fetchMonths(user, signal) {
  const { createdAt, seenAt, count, disabled } = await (
    await get(`user/${encodeURIComponent(user)}`, 'application/json', signal)
  ).json();
  if (disabled) throw new Error('That Lichess account is closed.');
  if (!count?.all) return [];
  const [first, last] = [new Date(createdAt), new Date(seenAt ?? Date.now())];
  const months = [];
  for (
    let n = last.getUTCFullYear() * 12 + last.getUTCMonth();
    n >= first.getUTCFullYear() * 12 + first.getUTCMonth();
    n--
  ) {
    months.push(`${Math.floor(n / 12)}/${String((n % 12) + 1).padStart(2, '0')}`);
  }
  return months;
}

export async function fetchGames(user, month, signal, max = MAX) {
  const [year, m] = month.split('/').map(Number);
  const query = new URLSearchParams({
    since: Date.UTC(year, m - 1),
    until: Date.UTC(year, m) - 1,
    max,
    perfType: SPEEDS,
    pgnInJson: true,
    clocks: true,
    opening: true,
  });
  const text = await (
    await get(`games/user/${encodeURIComponent(user)}?${query}`, 'application/x-ndjson', signal)
  ).text();
  return text
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((g) => g.variant === 'standard' && g.moves && g.pgn)
    .map((g) => toGame(g, month));
}

// Lichess has no pictures of players.
export const fetchPicture = async () => '';

// As on Chess.com. Only players who chose a flag have a country here, and some flags are not of one.
export async function* fetchCountries(users, signal) {
  for (let i = 0; i < users.length; i += 300) {
    const body = users.slice(i, i + 300).join();
    const found = await (await get('users', 'application/json', signal, { method: 'POST', body })).json();
    for (const { username, profile } of found) yield [username, /^[A-Z]{2}(?=$|-)/.exec(profile?.flag)?.[0] ?? ''];
  }
}

export function toGame({ id, speed, lastMoveAt, winner, players, pgn }, month) {
  const player = (color) => {
    const { user, aiLevel, rating } = players[color];
    return {
      username: user?.name ?? (aiLevel ? `Computer level ${aiLevel}` : 'Anonymous'),
      rating: rating ?? '–',
      result: winner === color ? 'win' : winner ? 'lose' : 'draw',
    };
  };
  return {
    url: `https://lichess.org/${id}`,
    month,
    pgn,
    time_class: speed === 'correspondence' ? 'daily' : speed,
    end_time: lastMoveAt / 1000,
    white: player('white'),
    black: player('black'),
  };
}
