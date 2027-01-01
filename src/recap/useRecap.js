import { useEffect, useMemo, useState } from 'react';
import { SITES } from '../lib/sites.js';
import { readObject, save } from '../lib/store.js';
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

// The countries of the opponents, while they come in: { games: { GR: 12, … }, checked, total, done }.
// Countries found once are kept in this browser, because asking takes a while.
export function useCountries(site, recap) {
  const [known, setKnown] = useState(() => readObject('countries'));
  const [done, setDone] = useState(null); // the recap whose opponents have all been asked for
  useEffect(() => {
    if (!recap) return;
    const ctl = new AbortController();
    const all = readObject('countries');
    const store = () => {
      setKnown({ ...all });
      save('countries', JSON.stringify(all));
    };
    (async () => {
      const unknown = Object.keys(recap.foes).filter((name) => !(keyOf(site, name) in all));
      let fresh = 0;
      try {
        for await (const [name, country] of SITES[site].fetchCountries(unknown, ctl.signal)) {
          all[keyOf(site, name)] = country;
          if (++fresh % 10 === 0) store();
        }
      } catch {
        // What is known already is shown.
      }
      if (fresh) store();
      if (!ctl.signal.aborted) setDone(recap);
    })();
    return () => ctl.abort();
  }, [site, recap]);

  const games = {};
  let checked = 0;
  for (const [name, n] of Object.entries(recap?.foes ?? {})) {
    const country = known[keyOf(site, name)];
    if (country !== undefined) checked++;
    if (nameOf(country)) games[country] = (games[country] ?? 0) + n;
  }
  return { games, checked, total: Object.keys(recap?.foes ?? {}).length, done: done === recap };
}
const keyOf = (site, name) => `${site === 'lichess' ? 'l' : 'c'}:${name.toLowerCase()}`;

const BRITISH = { XE: 'England', XS: 'Scotland', XW: 'Wales' }; // codes only Chess.com uses
const names = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
// 'Greece' for 'GR', and nothing for codes that are no country, such as Chess.com's XX for "International".
export const nameOf = (code) =>
  BRITISH[code] ?? (/^(?!X[A-Z]|EU|UN|ZZ)[A-Z]{2}$|^XK$/.test(code) ? names.of(code) : undefined);
// Devices without pictures of flags, such as Windows computers, show the two letters.
export const flagOf = (code) =>
  BRITISH[code] ? '🇬🇧' : String.fromCodePoint(...[...code].map((letter) => 0x1f1a5 + letter.charCodeAt()));
