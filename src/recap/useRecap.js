import { useEffect, useMemo, useState } from 'react';
import { SITES } from '../lib/sites.js';
import { recapOf } from './recap.js';

const KEEP = 10 * 60 * 1000; // a year that is not over gets new games
const MOST = 1000; // games a month from Lichess, which sends about 25 a second
const made = new Map(); // finished recaps of this visit: key → { at, recap }

function keptRecap(key, year) {
  const kept = made.get(key);
  return kept && (year < new Date().getFullYear() || Date.now() - kept.at < KEEP) ? kept : null;
}

async function makeRecap({ site, user, months }, year, signal, onProgress) {
  const { fetchGames } = SITES[site];
  const inYear = months.filter((m) => m.startsWith(`${year}/`));
  const games = [];
  for (const [i, month] of inYear.entries()) {
    onProgress(i / inYear.length);
    games.push(...(await fetchGames(user, month, signal, MOST)));
  }
  // The rating before the year: of the last game at that speed in the twelve months played before it.
  const earlier = async (speed) => {
    for (const month of months.filter((m) => m < `${year}/`).slice(0, 12)) {
      const last = (await fetchGames(user, month, signal)).find((g) => g.time_class === speed);
      const player = last && [last.white, last.black].find((p) => p.username.toLowerCase() === user.toLowerCase());
      if (Number.isFinite(player?.rating)) return player.rating;
    }
    return null;
  };
  return recapOf(games, user, year, earlier);
}

// One year of a player: { recap, progress, error }. `recap` is undefined while it is made, and null without games.
export function useRecap(player, year) {
  const { site, user, months } = player;
  const key = `${site}/${user}/${year}`;
  const [state, setState] = useState({});
  // Looked up once for each year, so a recap never turns old while somebody reads it.
  const kept = useMemo(() => keptRecap(key, year), [key, year]);
  useEffect(() => {
    if (kept || !year) return;
    const ctl = new AbortController();
    makeRecap({ site, user, months }, year, ctl.signal, (progress) => setState({ key, progress })).then(
      (recap) => {
        if (ctl.signal.aborted) return;
        made.set(key, { at: Date.now(), recap });
        setState({ key, recap });
      },
      (err) => !ctl.signal.aborted && setState({ key, error: err.message }),
    );
    return () => ctl.abort();
  }, [key, kept, site, user, months, year]);
  if (kept) return { recap: kept.recap };
  return state.key === key ? state : { progress: 0 };
}
