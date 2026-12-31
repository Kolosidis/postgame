import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { CalendarDays, RefreshCw } from 'lucide-react';
import { PatternsGhost } from '../components/PageGhost.jsx';
import { viewFrom } from '../lib/chesscom.js';
import GameRow from './GameRow.jsx';
import Ghosts from './Ghosts.jsx';
import Glance from './Glance.jsx';
import NoGames from './NoGames.jsx';
import { dayName, daysOf, endDay, monthDays, monthsOf, periodOf, PERIODS, within } from '../lib/periods.js';
import Preview from './Preview.jsx';
import Select from '../components/Select.jsx';
import { SITES, speedsOn } from '../lib/sites.js';
import { plural } from '../lib/words.js';

const Patterns = lazy(() => import('./Patterns.jsx')); // needs the opening lessons, a big part of the app
const DateRange = lazy(() => import('./DateRange.jsx')); // brings a calendar along

const PAGE = 20;
const roomy = () => matchMedia('(min-width: 901px)').matches; // the preview fits, as in styles/_games.scss
const RESULTS = { '': 'All results', Won: 'Won', Lost: 'Lost', Drew: 'Drawn' };
const COLOURS = { '': 'Both colours', white: 'White', black: 'Black' };

// One player's games in a period, and the patterns across them.
export default function GameList({ hidden, player, view, syncing, setSyncing, onMonths, setError, onOpen }) {
  const [period, setPeriod] = useState('today');
  const [dates, setDates] = useState(null); // { from, to }, when period is 'dates'
  const [games, setGames] = useState([]); // of this period, newest first; more may be on their way
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false); // something could not be loaded
  const [synced, setSynced] = useState(''); // result of the last sync
  const [shown, setShown] = useState(PAGE);
  const [only, setOnly] = useState(''); // '', 'Won', 'Lost' or 'Drew'
  const [picked, setPicked] = useState(''); // address of the game in the preview
  const [colour, setColour] = useState(''); // '', 'white' or 'black'
  const [speed, setSpeed] = useState(''); // '' or a key of speedsOn()
  const loaded = useRef(new Map()); // month → its games, so another period does not ask for them again
  const timed = games.filter((g) => !speed || g.time_class === speed); // what the summary counts
  const views = timed.map((g) => viewFrom(g, player.user));
  const fits = (v, result, side) => (!result || v.result === result) && (!side || v.side === side);
  const count = (result, side) => views.filter((v) => fits(v, result, side)).length;
  const list = timed.filter((g, i) => fits(views[i], only, colour));
  const chosen = list.find((g) => g.url === picked) ?? list[0];
  const oneDay = list.length > 0 && endDay(list[0]) === endDay(list.at(-1)) && endDay(list[0]);
  const days = Object.entries(Object.groupBy(list.slice(0, shown), endDay));
  const newest = player.months[0];

  useEffect(() => {
    const ctl = new AbortController();
    const days = daysOf(period, dates);
    (async () => {
      const found = [];
      setGames([]);
      setLoading(true);
      setFailed(false);
      setShown(PAGE);
      try {
        // One after the other: the sites refuse many questions at once.
        for (const month of monthsOf(player.months, days)) {
          const all =
            loaded.current.get(month) ?? (await SITES[player.site].fetchGames(player.user, month, ctl.signal));
          if (ctl.signal.aborted) return;
          loaded.current.set(month, all);
          found.push(...all.filter((g) => within(g, days)));
          setGames([...found]);
        }
      } catch (err) {
        if (ctl.signal.aborted) return;
        setFailed(true);
        setError(err.message);
      }
      setLoading(false);
    })();
    return () => ctl.abort();
  }, [player, period, dates]);

  const showMore = () => setShown((n) => n + PAGE);
  // Beside the preview the list scrolls by itself, and its end brings the next games. On a phone that
  // would keep the end of the page out of reach, so there the button waits for a tap.
  function whenSeen(button) {
    if (!button || !roomy()) return;
    let timer;
    const watch = new IntersectionObserver(
      ([seen]) => {
        // The games are here already. The short wait lets the loader show that more are coming.
        if (seen.isIntersecting) timer ??= setTimeout(showMore, 400);
      },
      { root: button.closest('.list') },
    );
    watch.observe(button);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
    };
  }
  // Beside the preview a game is shown first. Where there is no room for one, it opens right away.
  function pick(game) {
    if (roomy()) setPicked(game.url);
    else onOpen(game, player.user);
  }
  function show(period, dates) {
    setError('');
    setSynced('');
    const named = dates && periodOf(dates); // 'This week' says more than its dates
    setPeriod(named ?? period);
    setDates(named ? undefined : dates);
  }

  // Checks the site for newly finished games.
  async function sync() {
    setSyncing(true);
    setSynced('');
    setError('');
    try {
      const months = await SITES[player.site].fetchMonths(player.user);
      const latest = await SITES[player.site].fetchGames(player.user, months[0]);
      const before = loaded.current.get(months[0]);
      const known = new Set((before ?? loaded.current.get(newest))?.map((g) => g.url));
      const added = latest.filter((g) => !known.has(g.url)).length;
      if (months[0] !== newest) loaded.current.delete(newest); // it may have got its last games since
      loaded.current.set(months[0], latest);
      onMonths(months); // shows the period again
      if (!known.size) setSynced('The list is up to date.');
      else
        setSynced(
          added
            ? `${added} new ${added === 1 ? 'game' : 'games'} added.`
            : `No new games yet. ${SITES[player.site].name} can take a while to list a game you just finished.`,
        );
    } catch (err) {
      setError(err.message);
    }
    setSyncing(false);
  }

  return (
    <section hidden={hidden}>
      <div hidden={view !== 'patterns'}>
        <Suspense fallback={<PatternsGhost />}>
          <Patterns
            site={player.site}
            user={player.user}
            months={player.months}
            onOpen={(g, start) => onOpen(g, player.user, start)}
          />
        </Suspense>
      </div>
      <div hidden={view !== 'games'}>
        <div className="listhead">
          <h2 className="unseen">Game list</h2>
          <div className="actions">
            <Suspense
              fallback={
                <button disabled>
                  <CalendarDays size="1.1em" /> {PERIODS[period]}
                </button>
              }
            >
              <DateRange period={period} dates={dates} min={monthDays(player.months.at(-1)).from} onChange={show} />
            </Suspense>
            {(loading || games.length > 0) && (
              <>
                <Filter
                  label="Result"
                  options={RESULTS}
                  value={only}
                  count={(k) => count(k, colour)}
                  onChange={(k) => {
                    setOnly(k);
                    setShown(PAGE);
                  }}
                />
                <Filter
                  label="Colour"
                  options={COLOURS}
                  value={colour}
                  count={(k) => count(only, k)}
                  onChange={(k) => {
                    setColour(k);
                    setShown(PAGE);
                  }}
                />
                <Select
                  label="Game speed"
                  options={speedsOn(player.site)}
                  value={speed}
                  onChange={(k) => {
                    setSpeed(k);
                    setShown(PAGE);
                  }}
                />
              </>
            )}
            <button onClick={sync} disabled={syncing}>
              <RefreshCw size="1em" /> {syncing ? 'Syncing…' : 'Sync games'}
            </button>
          </div>
        </div>
        <p className="synced" role="status">
          {synced}
        </p>
        {timed.length > 0 && <Glance games={timed} user={player.user} />}
        {loading && !games.length && <Ghosts />}
        {loading && games.length > 0 && !list.length && <p role="status">Loading more games…</p>}
        {failed && !syncing && (
          <p>{games.length ? 'Some of these' : 'These'} games could not be loaded. Press Sync games to try again.</p>
        )}
        {!loading && !failed && !list.length && (
          <NoGames
            player={player}
            period={period}
            dates={dates}
            only={only}
            colour={colour}
            speed={speed}
            filtered={games.length}
            onShowAll={() => {
              setOnly('');
              setColour('');
              setSpeed('');
            }}
            onPeriod={show}
          />
        )}
        {chosen && (
          <h3 className="when">
            {oneDay
              ? dayName(oneDay)
              : period === 'dates'
                ? [dates.from, dates.to].map(dayName).join(' – ')
                : PERIODS[period]}{' '}
            <small>{plural(list.length, 'game')}</small>
          </h3>
        )}
        {chosen && (
          <div className="browse">
            <div
              className="list"
              /* another choice starts at the top again */ key={[
                period,
                dates?.from,
                dates?.to,
                only,
                colour,
                speed,
              ].join()}
            >
              {days.map(([day, played]) => (
                <section key={day} className="day">
                  {!oneDay && (
                    <h4>
                      {dayName(day)} <small>{plural(list.filter((g) => endDay(g) === day).length, 'game')}</small>
                    </h4>
                  )}
                  <ul className="games">
                    {played.map((g) => (
                      <GameRow key={g.url} game={g} user={player.user} current={g === chosen} onPick={pick} />
                    ))}
                  </ul>
                </section>
              ))}
              {loading && list.length > 0 && list.length <= shown && (
                <p className="loading" role="status">
                  Loading more games…
                </p>
              )}
              {list.length > shown && (
                <button className="more" ref={whenSeen} onClick={showMore}>
                  <span className="tap">Show more ({list.length - shown} left)</span>
                  <span className="loading">Loading more games…</span>
                </button>
              )}
            </div>
            <Preview game={chosen} user={player.user} onOpen={onOpen} />
          </div>
        )}
      </div>
    </section>
  );
}

// Buttons with counts, or a dropdown on a phone. The first option is everything.
const Filter = ({ label, options, value, count, onChange }) => (
  <>
    <div className="switch" role="group" aria-label={label}>
      {Object.entries(options).map(([k, name]) => (
        <button key={k} aria-pressed={value === k} onClick={() => onChange(k)}>
          {['white', 'black'].includes(k) && <i className={`chip ${k}`} />} {k ? name : name.split(' ')[0]}{' '}
          <small>{count(k)}</small>
        </button>
      ))}
    </div>
    <Select label={label} options={options} value={value} onChange={onChange} />
  </>
);
