import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChessKnight,
  ChevronRight,
  ClipboardPaste,
  Lightbulb,
  RefreshCw,
  Search,
  User,
} from 'lucide-react';
import Board from './Board.jsx';
import { BotsArt, Cards, MarksArt, Mini } from './Cards.jsx';
import { Badge } from './ratings.jsx';
import Select from './Select.jsx';
import { openingName, viewFrom } from './chesscom.js';
import Flash from './Flash.jsx';
import Ghosts from './Ghosts.jsx';
import Glance from './Glance.jsx';
import { dayOf, daysOf, monthDays, monthsOf, PERIODS, within } from './periods.js';
import { saveSettings, useSettings } from './settings.js';
import { SITES, siteOf } from './sites.js';
import { storage } from './storage.js';
import { hasReview, save, savedGames } from './store.js';
import { dueCards } from './train.js';
import { plural } from './words.js';

const Patterns = lazy(() => import('./Patterns.jsx')); // needs the opening lessons, a big part of the app
const DateRange = lazy(() => import('./DateRange.jsx')); // brings a calendar along

const PAGE = 20;
const roomy = () => matchMedia('(min-width: 901px)').matches; // the preview fits, as in _games.scss
const RESULTS = { '': 'All results', Won: 'Won', Lost: 'Lost', Drew: 'Drawn' };
const WHEN = {
  today: 'today',
  yesterday: 'yesterday',
  week: 'this week',
  month: 'this month',
  year: 'this year',
  dates: 'on these days',
};
const COLOURS = { '': 'Both colours', white: 'White', black: 'Black' };
const monthName = (m) =>
  new Date(`${m.replace('/', '-')}-15`).toLocaleDateString('en', { month: 'long', year: 'numeric' });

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
  const [view, setView] = useState('games'); // or 'patterns'
  const [form, setForm] = useState(''); // open above the games: 'player', 'pgn' or none
  const [busy, setBusy] = useState(mine); // who is being looked up: at first the remembered player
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
    setBusy(user);
    try {
      const months = await SITES[on].fetchMonths(user);
      if (!mine) claim(user, on);
      if (!months.length) throw new Error(`${user} has not finished any games on ${SITES[on].name} yet.`);
      setPlayer({ site: on, user, months });
      setView('games');
      setForm('');
    } catch (err) {
      setError(err.message);
      setPlayer(before); // a mistyped name does not take the games on screen away
    }
    setBusy('');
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
      <div className="send">
        <label className="turn">
          Your side <Select label="Your side" name="side" options={{ white: 'White', black: 'Black' }} />
        </label>
        <button className="primary">Review this game</button>
      </div>
    </form>
  );

  return (
    <main className={known || offline.length ? 'home listed' : 'home intro'} hidden={hidden}>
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
            <div className="gameshead">
              <h1>{player?.user ?? busy}’s games</h1>
              <div className="switch" role="group" aria-label="What to show">
                <button disabled={!player} aria-pressed={view === 'games'} onClick={() => setView('games')}>
                  Games
                </button>
                <button disabled={!player} aria-pressed={view === 'patterns'} onClick={() => setView('patterns')}>
                  Patterns
                </button>
              </div>
              <div className="actions">
                <button aria-expanded={form === 'player'} onClick={() => setForm(form === 'player' ? '' : 'player')}>
                  <Search size="1.1em" /> Another player
                </button>
                <button aria-expanded={form === 'pgn'} onClick={() => setForm(form === 'pgn' ? '' : 'pgn')}>
                  <ClipboardPaste size="1.1em" /> Paste a PGN
                </button>
              </div>
            </div>
            {form && <div className="finder">{form === 'player' ? search : paste}</div>}
            {player && (player.user.toLowerCase() !== mine.toLowerCase() || player.site !== mySite) && (
              <div className="other">
                <User size="1.15em" aria-hidden="true" />
                <p>
                  <span>You are looking at another player. </span>Your practice stays with <strong>{mine}</strong>
                  {player.site !== mySite && ` on ${SITES[mySite].name}`}.
                </p>
                <div className="actions">
                  <button className="plain" onClick={() => claim(player.user, player.site)}>
                    This is me
                  </button>
                  <button
                    disabled={syncing}
                    onClick={() => {
                      setName(mine);
                      setSite(mySite);
                      findPlayer(mine, mySite);
                    }}
                  >
                    <ArrowLeft size="1.1em" /> Back to {mine}
                  </button>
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
      {busy && <Ghosts bar />}
      {offline.length > 0 && (
        <section>
          <h2>Reviewed games saved in this browser</h2>
          <ul className="games saved">
            {offline.map((g) => (
              <GameRow key={g.url} game={g} user={mine} onPick={(game) => onOpen(game, mine)} />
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
          view={view}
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
function GameList({ player, view, syncing, setSyncing, onMonths, setError, onOpen }) {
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
  const loaded = useRef(new Map()); // month → its games, so another period does not ask for them again
  const views = games.map((g) => viewFrom(g, player.user));
  const fits = (v, result, side) => (!result || v.result === result) && (!side || v.side === side);
  const count = (result, side) => views.filter((v) => fits(v, result, side)).length;
  const list = games.filter((g, i) => fits(views[i], only, colour));
  const chosen = list.find((g) => g.url === picked) ?? list[0];
  const oneDay = list.length > 0 && endDay(list[0]) === endDay(list.at(-1)) && endDay(list[0]);
  const days = Object.entries(Object.groupBy(list.slice(0, shown), endDay));
  const newest = player.months[0];
  const [from, to] = daysOf(period, dates);
  const covered = from <= monthDays(newest).from && to >= [monthDays(newest).to, dayOf(new Date())].sort()[0]; // the newest month is on screen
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
        {games.length > 0 && <Glance games={games} user={player.user} />}
        {loading && !games.length && <Ghosts />}
        {loading && games.length > 0 && !list.length && <p role="status">Loading more games…</p>}
        {failed && !syncing && (
          <p>{games.length ? 'Some of these' : 'These'} games could not be loaded. Press Sync games to try again.</p>
        )}
        {!loading && !failed && !list.length && (
          <Nothing
            title={`No ${only ? `${RESULTS[only].toLowerCase()} ` : ''}games ${colour ? `as ${COLOURS[colour]} ` : ''}${WHEN[period]}`}
          >
            {games.length > 0 ? (
              <>
                <p>The filters hide {plural(games.length, 'game')}.</p>
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => {
                      setOnly('');
                      setColour('');
                    }}
                  >
                    Show all games
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>
                  {covered
                    ? 'Choose other days to find some.'
                    : player.site === 'chesscom'
                      ? `${player.user} last played in ${monthName(newest)}. Open that month, or choose other days.`
                      : `Open ${monthName(newest)}, the newest month, or choose other days.`}
                </p>
                <div className="actions">
                  {!covered && (
                    <button className="primary" onClick={() => show('dates', monthDays(newest))}>
                      Show {monthName(newest)}
                    </button>
                  )}
                  {['yesterday', 'week', 'month']
                    .filter((k) => k !== period)
                    .slice(0, 2)
                    .map((k) => (
                      <button key={k} onClick={() => show(k)}>
                        {PERIODS[k]}
                      </button>
                    ))}
                </div>
              </>
            )}
          </Nothing>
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
              /* another choice starts at the top again */ key={[period, dates?.from, dates?.to, only, colour].join()}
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

// In place of the list when no game fits.
const Nothing = ({ title, children }) => (
  <div className="nothing">
    <span className="art" aria-hidden="true">
      <ChessKnight size="50%" strokeWidth="1.3" />
    </span>
    <div>
      <h3>{title}</h3>
      {children}
    </div>
  </div>
);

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

const endDay = (game) => dayOf(new Date(game.end_time * 1000));
const inYear = (day) => (day.slice(0, 4) === dayOf(new Date()).slice(0, 4) ? undefined : 'numeric');
function dayName(day) {
  const date = new Date(`${day}T12:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: inYear(day),
  });
  const near = ['today', 'yesterday'].find((p) => daysOf(p)[0] === day);
  return near ? `${near === 'today' ? 'Today' : 'Yesterday'}, ${date}` : date;
}

const dateOf = (game, month) => {
  const day = endDay(game);
  return new Date(`${day}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month, year: inYear(day) });
};

// How a game ended: the last position and move.
function ending(game) {
  const chess = new Chess();
  try {
    chess.loadPgn(game.pgn);
  } catch {
    return { fen: game.fen }; // Chess.com sends the last position too
  }
  const moves = chess.history({ verbose: true });
  return { fen: chess.fen(), last: moves.at(-1), moves: Math.ceil(moves.length / 2) };
}

function Preview({ game, user, onOpen }) {
  const { side, foe, result } = viewFrom(game, user);
  const { fen, last, moves } = useMemo(() => ending(game), [game]);
  const accuracy = game.accuracies?.[side];
  return (
    <section className="preview" aria-label="Selected game">
      {/* A new board for each game: the pieces of one must not slide into the next. */}
      <Board key={game.url} id="preview" fen={fen} orientation={side} last={last} />
      <div className="about">
        <span className={`result ${result}`}>{result === 'Drew' ? 'Drawn' : result}</span>
        <h3>against {foe.username}</h3>
        <small>Rated {foe.rating}</small>
        <p>
          <i className={`chip ${side}`} /> Played {COLOURS[side]}
        </p>
        <p>{openingName(game.pgn)}</p>
        <small>
          <span className="speed">{game.time_class}</span>, {dateOf(game, 'long')}
        </small>
        {accuracy && <small>{accuracy.toFixed(1)} accuracy on Chess.com</small>}
        {moves > 0 && <small>Final position, after {plural(moves, 'move')}</small>}
      </div>
      <div className="actions">
        <button className="primary" onClick={() => onOpen(game, user)}>
          {hasReview(game.url) ? 'Open the review' : 'Review this game'}
        </button>
        <a className="button" href={game.url} target="_blank" rel="noreferrer">
          Open on {SITES[siteOf(game.url)].name}
        </a>
      </div>
    </section>
  );
}

function GameRow({ game, user, current, onPick }) {
  const { side, foe, result } = viewFrom(game, user);
  const accuracy = game.accuracies?.[side];
  return (
    <li>
      <button aria-current={current || undefined} onClick={() => onPick(game)}>
        <span className={`result ${result}`}>{result === 'Drew' ? 'Drawn' : result}</span>
        <span className="foe">
          <span>
            <i className={`chip ${side}`} title={`Played ${side}`} /> <span className="unseen">vs </span>
            <strong>{foe.username}</strong> <small>{foe.rating}</small>
          </span>
        </span>
        <span className="opening">{openingName(game.pgn)}</span>
        <small className="played">
          <span className="speed">{game.time_class}</span>, {dateOf(game, 'short')}
          {accuracy && <span title="Accuracy from Chess.com"> · {accuracy.toFixed(1)} accuracy</span>}
        </small>
        <span className="go">
          {hasReview(game.url) ? 'Reviewed' : <b>Review</b>} <ChevronRight size="1.1em" />
        </span>
      </button>
    </li>
  );
}
