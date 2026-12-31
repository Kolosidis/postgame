import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, ClipboardPaste, Lightbulb, RefreshCw, Search, User } from 'lucide-react';
import Board from './Board.jsx';
import { BotsArt, Cards, MarksArt, Mini } from './Cards.jsx';
import { Badge } from './ratings.jsx';
import Select from './Select.jsx';
import { openingName, viewFrom } from './chesscom.js';
import Flash from './Flash.jsx';
import { dayOf, daysOf, monthDays, monthsOf, PERIODS, within } from './periods.js';
import { saveSettings, useSettings } from './settings.js';
import { SITES } from './sites.js';
import { storage } from './storage.js';
import { hasReview, save, savedGames } from './store.js';
import { dueCards } from './train.js';

const Patterns = lazy(() => import('./Patterns.jsx')); // needs the opening lessons, a big part of the app
const DateRange = lazy(() => import('./DateRange.jsx')); // brings a calendar along

const PAGE = 20;
const monthName = (m) =>
  new Date(`${m.replace('/', '-')}-15`).toLocaleDateString('en', { month: 'short', year: 'numeric' });

// Morphy's "Opera Game", so newcomers can see a review before typing anything.
const EXAMPLE = `[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Date "1858.??.??"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`;

// Where to go without a game of your own.
const FORK = {
  fen: 'r3k3/ppN2ppp/8/8/8/8/PPP2PPP/6K1',
  from: 'a8',
  to: 'f5',
  hot: 'c7',
  arrows: ['c7e8', 'c7a8'],
};
const ITALIAN = {
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R',
  from: 'b7',
  to: 'g4',
  hot: 'c4',
  arrows: ['c4f7'],
};
const FIRST = [
  ['#/play', <BotsArt />, 'Play a bot', 'Eight to choose from. The first one leaves its pieces lying about.'],
  ['#/train', <Mini {...FORK} />, 'Learn the basics', 'How each piece moves, then tricks like this one: a fork.'],
  ['#/openings', <Mini {...ITALIAN} />, 'Learn an opening', '28 of them, with a plain reason for every move.'],
  ['#/guide', <MarksArt />, 'Read the guide', 'What the marks on your moves mean, and everything else.'],
];

// The first page: finding a player, and their games. It stays in place, `hidden`, while something else is open,
// so lists and patterns are still there afterwards. `onOpen(game, user, start?)` and `onPgn(pgn, side)` open a
// review and return whether the game could be read. `badLink` is what was wrong with the address, if
// anything, until `onBadLinkSeen()`.
export default function Games({ hidden, badLink, onBadLinkSeen, onOpen, onPgn }) {
  const settings = useSettings();
  // The player practice and progress belong to. Looking up someone else does not change it.
  const [mine, setMine] = useState(() => storage.getItem('username') ?? '');
  const [mySite, setMySite] = useState(() => (storage.getItem('site') === 'lichess' ? 'lichess' : 'chesscom'));
  const [name, setName] = useState(mine);
  const [site, setSite] = useState(mySite); // chosen in the search form
  const [player, setPlayer] = useState(null); // { site, user, months }
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(!!mine); // a remembered player is looked up at once
  const [syncing, setSyncing] = useState(false); // no other lookup may start meanwhile

  // Returning visitors see their games straight away.
  useEffect(() => {
    if (mine) findPlayer(mine, mySite);
  }, []);

  const claim = (user, on) => {
    save('username', user);
    save('site', on);
    setMine(user);
    setMySite(on);
  };
  async function findPlayer(user, on) {
    const before = player;
    setError('');
    setPlayer(null);
    setBusy(true);
    try {
      const months = await SITES[on].fetchMonths(user);
      if (!mine) claim(user, on);
      if (!months.length) throw new Error(`${user} has not finished any games on ${SITES[on].name} yet.`);
      setPlayer({ site: on, user, months });
    } catch (err) {
      setError(err.message);
      setPlayer(before); // a mistyped name does not take the games on screen away
    }
    setBusy(false);
  }

  const openPgn = (pgn, side = 'white') =>
    setError(onPgn(pgn, side) ? '' : 'That game could not be read. Paste the full PGN of a standard chess game.');

  // With a player on screen their games come first and the forms fold away.
  const known = player || busy;
  const problem = badLink || error;
  // Without a connection (or a lookup that worked), reviewed games can still be opened.
  const offline = known || hidden || !mine ? [] : savedGames(mine);
  const due = hidden ? 0 : dueCards().length;
  const search = (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        findPlayer(name.trim(), site);
      }}
    >
      <div className="segments" role="radiogroup" aria-label="Chess site">
        {Object.entries(SITES).map(([k, s]) => (
          <label key={k}>
            <input type="radio" name="site" value={k} checked={site === k} onChange={() => setSite(k)} />
            {s.name}
          </label>
        ))}
      </div>
      <div className="field">
        <User size="1.2em" />
        <input
          aria-label={`${SITES[site].name} username`}
          placeholder={`${SITES[site].name} username`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={50}
          pattern="\s*[A-Za-z0-9_\-]+\s*"
          title="Letters, numbers, - and _ only"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
        />
        <button className="primary" disabled={busy || syncing}>
          <Search size="1.1em" /> <span>{busy ? 'Finding…' : 'Find games'}</span>
        </button>
      </div>
    </form>
  );
  const paste = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.target);
        openPgn(form.get('pgn').trim(), form.get('side'));
      }}
    >
      <textarea name="pgn" aria-label="PGN" rows="7" required placeholder="1. e4 e5 2. Nf3 Nc6 …" />
      <label className="turn">
        Your side <Select label="Your side" name="side" options={{ white: 'White', black: 'Black' }} />
      </label>
      <button className="primary">Review this game</button>
    </form>
  );

  return (
    <main className={known || offline.length ? 'home' : 'home intro'} hidden={hidden}>
      {problem && !hidden && (
        <Flash
          onDone={() => {
            onBadLinkSeen();
            setError('');
          }}
        >
          {problem}
        </Flash>
      )}
      <div className="start">
        {known ? (
          <>
            <h1>{player ? `${player.user}’s games` : 'Finding games…'}</h1>
            {player && (player.user.toLowerCase() !== mine.toLowerCase() || player.site !== mySite) && (
              <div className="learn other">
                <p>
                  Practice and progress follow <strong>{mine}</strong> on {SITES[mySite].name}.
                </p>
                <div className="actions">
                  <button
                    disabled={syncing}
                    onClick={() => {
                      setName(mine);
                      setSite(mySite);
                      findPlayer(mine, mySite);
                    }}
                  >
                    Back to {mine}
                  </button>
                  <button onClick={() => claim(player.user, player.site)}>{player.user} is me</button>
                </div>
              </div>
            )}
            {player && due > 0 && (
              <p className="learn">
                {due === 1 ? 'One position' : `${due} positions`} from your own games {due === 1 ? 'is' : 'are'} ready
                to practise.{' '}
                <a className="button primary" href="#/train/practice">
                  Practise now
                </a>
              </p>
            )}
            <details key={player?.user}>
              <summary>Another player, or paste a PGN</summary>
              {search}
              {paste}
            </details>
          </>
        ) : (
          <>
            <h1>Review your chess games for free</h1>
            <p className="lead">
              Enter a Chess.com or Lichess username, pick a game, and see which moves went wrong, what to play instead,
              and why.
            </p>
            {search}
            <div className="options">
              <label className="toggle">
                <Lightbulb size="1.25em" />
                <span>
                  <strong>I’m new to chess</strong> <small>Explain moves in words, without engine numbers</small>
                </span>
                <input
                  type="checkbox"
                  checked={settings.simple}
                  onChange={(e) => saveSettings({ ...settings, simple: e.target.checked })}
                />
              </label>
              <details>
                <summary>
                  <ClipboardPaste size="1.1em" /> Paste a PGN
                </summary>
                {paste}
              </details>
            </div>
          </>
        )}
      </div>
      {busy && <Ghosts />}
      {offline.length > 0 && (
        <section>
          <h2>Reviewed games saved in this browser</h2>
          <ul className="games saved">
            {offline.map((g) => (
              <GameRow key={g.url} game={g} user={mine} onOpen={onOpen} />
            ))}
          </ul>
        </section>
      )}
      {!known && !offline.length && (
        <>
          <section className="example" aria-label="An example">
            <div className="stage" inert>
              <Board
                id="example"
                fen="1Q2kb1r/p2n1ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 b k - 1 16"
                last={{ from: 'b3', to: 'b8' }}
                tint="#1fb8a6"
                badge="brilliant"
              />
            </div>
            <div className="note">
              <Badge cls="brilliant" />
              <p>
                <strong>Qb8+ is brilliant.</strong> It gives up the queen to force checkmate on the next move.
              </p>
              <button onClick={() => openPgn(EXAMPLE)}>
                See this example review <ArrowRight size="1.1em" />
              </button>
            </div>
          </section>
          <section className="first">
            <h2>No game to review yet?</h2>
            <p className="lead">Play one, or learn something first.</p>
            <Cards items={FIRST} />
          </section>
        </>
      )}
      {player && (
        <GameList
          key={player.site + player.user}
          player={player}
          syncing={syncing}
          setSyncing={setSyncing}
          onMonths={(months) => setPlayer({ ...player, months })}
          setError={setError}
          onOpen={onOpen}
        />
      )}
    </main>
  );
}

// One player's games in a period, and the patterns across them.
function GameList({ player, syncing, setSyncing, onMonths, setError, onOpen }) {
  const [period, setPeriod] = useState('today');
  const [dates, setDates] = useState(null); // { from, to }, when period is 'dates'
  const [games, setGames] = useState([]); // of this period, newest first; more may be on their way
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false); // something could not be loaded
  const [view, setView] = useState('games');
  const [synced, setSynced] = useState(''); // result of the last sync
  const [shown, setShown] = useState(PAGE);
  const [only, setOnly] = useState(''); // '', 'Won', 'Lost' or 'Drew'
  const loaded = useRef(new Map()); // month → its games, so another period does not ask for them again
  const list = games.filter((g) => !only || viewFrom(g, player.user).result === only);
  const newest = player.months[0];
  const oldest = monthDays(player.months.at(-1)).from;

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

  function show(period, dates) {
    setError('');
    setSynced('');
    setPeriod(period);
    setDates(dates);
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
    <section>
      <div className="tabs" role="group" aria-label={`${player.user}’s games`}>
        <button aria-pressed={view === 'games'} onClick={() => setView('games')}>
          Games
        </button>
        <button aria-pressed={view === 'patterns'} onClick={() => setView('patterns')}>
          Patterns
        </button>
      </div>
      <div hidden={view !== 'patterns'}>
        <Suspense fallback={<p>Loading…</p>}>
          <Patterns
            key={player.site + player.user}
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
              <DateRange period={period} dates={dates} min={oldest} onChange={show} />
            </Suspense>
            <Select
              label="Result"
              options={{ '': 'All results', Won: 'Won', Lost: 'Lost', Drew: 'Drawn' }}
              value={only}
              onChange={(result) => {
                setOnly(result);
                setShown(PAGE);
              }}
            />
            <button onClick={sync} disabled={syncing}>
              <RefreshCw size="1em" /> {syncing ? 'Syncing…' : 'Sync games'}
            </button>
          </div>
        </div>
        <p className="synced" role="status">
          {synced}
        </p>
        {loading && !list.length && <Ghosts />}
        {failed && !syncing && (
          <p>{games.length ? 'Some of these' : 'These'} games could not be loaded. Press Sync games to try again.</p>
        )}
        {!loading && !failed && !list.length && (
          <div className="none">
            <p>
              No {only === 'Drew' ? 'drawn' : only ? only.toLowerCase() : 'standard chess'} games{' '}
              {period === 'dates' ? 'between these dates' : PERIODS[period].toLowerCase()}.
            </p>
            {!only && <button onClick={() => show('dates', monthDays(newest))}>Show {monthName(newest)}</button>}
          </div>
        )}
        <ul className="games">
          {list.slice(0, shown).map((g) => (
            <GameRow key={g.url} game={g} user={player.user} onOpen={onOpen} />
          ))}
        </ul>
        {loading && list.length > 0 && <p role="status">Loading more games…</p>}
        {list.length > shown && (
          <button className="more" onClick={() => setShown(shown + PAGE)}>
            Show more ({list.length - shown} left)
          </button>
        )}
      </div>
    </section>
  );
}

const Ghosts = () => (
  <ul className="games" aria-label="Loading games">
    {[1, 2, 3, 4, 5].map((n) => (
      <li key={n} className="ghost" />
    ))}
  </ul>
);

const thisYear = (game) => dayOf(new Date(game.end_time * 1000)).slice(0, 4) === dayOf(new Date()).slice(0, 4);

function GameRow({ game, user, onOpen }) {
  const { side, foe, result } = viewFrom(game, user);
  const accuracy = game.accuracies?.[side];
  return (
    <li>
      <button onClick={() => onOpen(game, user)}>
        <span className={`result ${result}`}>{result}</span>
        <span className="foe">
          <span>
            <i className={`chip ${side}`} title={`Played ${side}`} /> vs {foe.username} <small>({foe.rating})</small>
          </span>
          <small>{openingName(game.pgn)}</small>
        </span>
        <span className="meta">
          <span>
            {accuracy ? `Chess.com accuracy ${accuracy.toFixed(1)}` : hasReview(game.url) ? '' : 'Not reviewed yet'}
            {hasReview(game.url) && <b> Reviewed</b>}
          </span>
          <small>
            {game.time_class},{' '}
            {new Date(game.end_time * 1000).toLocaleDateString('en', {
              day: 'numeric',
              month: 'short',
              year: thisYear(game) ? undefined : 'numeric',
            })}
          </small>
        </span>
      </button>
    </li>
  );
}
