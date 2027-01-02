import { useEffect, useMemo, useState } from 'react';
import { dayOf } from '../lib/periods.js';
import { SITES } from '../lib/sites.js';
import { readObject, save } from '../lib/store.js';
import { recapOf } from './recap.js';

const DAY = 24 * 60 * 60 * 1000;
export const MOST = 1000; // games a month from Lichess, which sends about 25 a second
const WAITS = [2000, 8000]; // ms before asking again, when a site refuses or the connection drops

// Finished recaps are kept in this browser, because making one asks the site for every month of the year.
// Change the number when what recapOf() returns changes.
// ponytail: they are never cleared, at some 20 kB each. Drop the oldest if people look up hundreds of players.
const keyOf = (site, user, year) => `recap2:${site}/${user.toLowerCase()}/${year}`;

// A recap made after the year was over stays. Before that it gets new games once a day.
export const isFresh = (at, year, now = Date.now()) => at >= Date.UTC(year + 1, 0, 2) || now - at < DAY;

function keptRecap(key, year) {
  const kept = readObject(key);
  return kept.at && isFresh(kept.at, year) ? kept : null;
}

// The games of the months read so far, so that a second try goes on where the first one stopped.
// Only on the same day: a month that is not over gets new games.
const read = new Map();

export async function gamesOf({ site, user }, month, signal, max) {
  const key = [dayOf(new Date()), site, user, month, max].join('/');
  for (let tries = 0; !read.has(key); tries++) {
    try {
      read.set(key, await SITES[site].fetchGames(user, month, signal, max));
    } catch (err) {
      if (signal.aborted || tries === WAITS.length) throw err;
      await new Promise((r) => setTimeout(r, WAITS[tries]));
    }
  }
  signal.throwIfAborted(); // with months already read, nothing else would stop a run that was left
  return read.get(key);
}

async function makeRecap(player, year, signal, onProgress) {
  const { user, months } = player;
  const wanted = months.filter((m) => m >= `${year - 1}/` && m < `${year + 1}/`);
  const all = [];
  for (const [i, month] of wanted.entries()) {
    onProgress(i / wanted.length);
    all.push(...(await gamesOf(player, month, signal, MOST)));
  }
  const gamesIn = (y) => all.filter((g) => g.month.startsWith(`${y}/`));
  // While the year goes on, the year before counts only up to the same day.
  const sameDay = new Date().setFullYear(new Date().getFullYear() - 1) / 1000;
  const before = gamesIn(year - 1).filter((g) => year < new Date().getFullYear() || g.end_time <= sameDay);
  // The rating before the year: of the last game at that speed in the twelve months played before it.
  const earlier = async (speed) => {
    for (const month of months.filter((m) => m < `${year}/`).slice(0, 12)) {
      const last = (await gamesOf(player, month, signal, MOST)).find((g) => g.time_class === speed);
      const me = last && [last.white, last.black].find((p) => p.username.toLowerCase() === user.toLowerCase());
      if (Number.isFinite(me?.rating)) return me.rating;
    }
    return null;
  };
  const recap = await recapOf(gamesIn(year), user, year, earlier, before);
  read.clear(); // the recap is all that is needed from here on
  return recap;
}

// One year of a player: { recap, progress, error, again }. `recap` is undefined while it is made, and null without
// games. `again` has another try after an error. Without `player.months` only a saved recap is shown.
export function useRecap(player, year) {
  const { site, user, months } = player;
  const key = keyOf(site, user, year);
  const [state, setState] = useState({});
  const [tries, setTries] = useState(0);
  // Looked up once for each year, so a recap never turns old while somebody reads it.
  const kept = useMemo(() => keptRecap(key, year), [key, year]);
  useEffect(() => {
    if (kept || !year || !months) return;
    const ctl = new AbortController();
    makeRecap({ site, user, months }, year, ctl.signal, (progress) => setState({ key, progress })).then(
      (recap) => {
        if (ctl.signal.aborted) return;
        save(key, JSON.stringify({ at: Date.now(), recap }));
        setState({ key, recap });
      },
      (err) => !ctl.signal.aborted && setState({ key, error: err.message }),
    );
    return () => ctl.abort();
  }, [key, kept, site, user, months, year, tries]);
  if (kept) return { recap: kept.recap };
  const again = () => {
    setState({});
    setTries(tries + 1);
  };
  return state.key === key ? { ...state, again } : { progress: 0 };
}

// The months a player has games in: { months, checked, error, again }. Those known from an earlier visit are there at
// once, so saved recaps also open while the site does not answer. Until `checked`, newer months can be missing.
export function useMonths(site, user) {
  const key = `${site}/${user.toLowerCase()}`;
  const [months, setMonths] = useState(() => readObject('months')[key]);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);
  useEffect(() => {
    const ctl = new AbortController();
    SITES[site].fetchMonths(user, ctl.signal).then(
      (found) => {
        if (ctl.signal.aborted) return;
        setMonths(found);
        setChecked(true);
        save('months', JSON.stringify({ [key]: found }));
      },
      (err) => !ctl.signal.aborted && setError(err.message),
    );
    return () => ctl.abort();
  }, [site, user, key, tries]);
  const again = () => {
    setError('');
    setTries(tries + 1);
  };
  return { months, checked, error, again };
}

export const adviceFor = (site) =>
  `${SITES[site].name} may be busy, or you are offline. Wait a minute and try again: what was read so far is kept.`;
