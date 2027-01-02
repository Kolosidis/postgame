import { useMemo, useState } from 'react';
import { StatsGhost } from '../components/PageGhost.jsx';
import Select from '../components/Select.jsx';
import { speedsOn } from '../lib/sites.js';
import { savedPlayer } from '../lib/store.js';
import { useTitle } from '../lib/title.js';
import { plural } from '../lib/words.js';
import { largest, seenBy } from '../recap/recap.js';
import { adviceFor, useMonths } from '../recap/useRecap.js';
import Strength from './Strength.jsx';
import Turning from './Turning.jsx';
import { useGames } from './useStats.js';

const DAYS = { 30: 'Last 30 days', 90: 'Last 90 days', 365: 'Last 12 months' };
const ENOUGH = 10; // games

// The page with the stats of the remembered player. `view` is '' for the strength, or 'turning'.
export default function Stats({ view }) {
  useTitle('Stats');
  const [{ user, site }] = useState(savedPlayer);
  if (user) return <Player user={user} site={site} view={view} />;
  return (
    <main className="home listed statspage">
      <div className="start">
        <h1>Your stats</h1>
        <p className="lead">See how strong you play, which openings work for you, and where your games turn.</p>
        <a className="button primary" href="#/">
          Find your games first
        </a>
      </div>
    </main>
  );
}

function Player({ user, site, view }) {
  const [days, setDays] = useState(90);
  const [speed, setSpeed] = useState(null);
  const [colour, setColour] = useState('');
  const lookup = useMonths(site, user);
  const { games, progress, error, again } = useGames(site, user, lookup.checked ? lookup.months : undefined, days);

  // Games from a set-up position have no opening, and the pieces on their board are not known.
  const all = useMemo(() => games && seenBy(user, games).filter((g) => !g.game.pgn.includes('[FEN ')), [games, user]);
  // Ratings of different speeds cannot be compared, so there is always one: at first the one played most.
  const bySpeed = useMemo(() => Object.groupBy(all ?? [], (g) => g.game.time_class), [all]);
  const shown = bySpeed[speed] ? speed : largest(bySpeed)?.[0].game.time_class;
  const views = useMemo(
    () => (bySpeed[shown] ?? []).filter((g) => !colour || g.side === colour),
    [bySpeed, shown, colour],
  );
  const speeds = Object.fromEntries(Object.entries(speedsOn(site)).filter(([key]) => bySpeed[key]));

  const failed = !games && (lookup.error || error);
  return (
    <main className="home listed statspage">
      <div className="statshead">
        <h1>Your stats</h1>
        <nav className="switch" aria-label="Stats">
          <a className="button" href="#/stats" aria-current={view ? undefined : 'page'}>
            Strength
          </a>
          <a className="button" href="#/stats/turning" aria-current={view ? 'page' : undefined}>
            Turning points
          </a>
        </nav>
        <div className="actions">
          <Select label="Period" options={DAYS} value={days} onChange={(v) => setDays(+v)} />
          <Select label="Game speed" options={speeds} value={shown} disabled={!shown} onChange={setSpeed} />
          <Select
            label="Your colour"
            options={{ '': 'Both colours', white: 'White', black: 'Black' }}
            value={colour}
            onChange={setColour}
          />
        </div>
      </div>
      {failed ? (
        <div className="start">
          <p role="status">Your games could not be read. {adviceFor(site)}</p>
          <button onClick={lookup.error ? lookup.again : again}>Try again</button>
        </div>
      ) : !games ? (
        <StatsGhost progress={progress} />
      ) : views.length < ENOUGH ? (
        <p role="status">
          {views.length ? `Only ${plural(views.length, 'game')}` : 'No games'} of this kind in the{' '}
          {DAYS[days].toLowerCase()}. Stats need at least {ENOUGH}: choose a longer period, or another speed or colour.
        </p>
      ) : (
        <div className="statsview">
          {view ? <Turning views={views} /> : <Strength views={views} user={user} speed={speeds[shown]} />}
        </div>
      )}
    </main>
  );
}
