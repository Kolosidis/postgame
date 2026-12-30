import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ChessKnight } from 'lucide-react';
import { openingName, viewFrom } from './chesscom.js';
import { REPORT } from './Crash.jsx';
import { SITES } from './sites.js';
import Board from './Board.jsx';
import Train from './Train.jsx';
import { dueCards } from './train.js';
import { gameRoute, parseRoute, pgnRoute } from './route.js';
import Settings from './Settings.jsx';
import { saveSettings, useSettings } from './settings.js';
import { storage } from './storage.js';
import { hasReview, save, savedGame, savedGames } from './store.js';

// These need the opening lessons, a big part of the app, so they load when first opened.
const Openings = lazy(() => import('./Openings.jsx'));
const Analysis = lazy(() => import('./Analysis.jsx'));
const Review = lazy(() => import('./Review.jsx'));
const Patterns = lazy(() => import('./Patterns.jsx'));
const Play = lazy(() => import('./Play.jsx'));
const Guide = lazy(() => import('./Guide.jsx'));

const monthName = (m) => new Date(`${m.replace('/', '-')}-15`).toLocaleDateString('en', { month: 'short', year: 'numeric' });

const PAGE = 20;

// Morphy's "Opera Game", so newcomers can see a review before typing anything.
const EXAMPLE = `[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Date "1858.??.??"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`;

function parsePgn(pgn) {
  const chess = new Chess();
  chess.loadPgn(pgn);
  if (!chess.history().length) throw new Error('empty');
  return chess;
}

export default function App() {
  const settings = useSettings();
  // The player practice and progress belong to. Looking up someone else does not change it.
  const [mine, setMine] = useState(() => storage.getItem('username') ?? '');
  const [mySite, setMySite] = useState(() => (storage.getItem('site') === 'lichess' ? 'lichess' : 'chesscom'));
  const [name, setName] = useState(mine);
  const [site, setSite] = useState(mySite); // chosen in the search form
  const [player, setPlayer] = useState(null); // { site, user, months }
  const [month, setMonth] = useState('');
  const [games, setGames] = useState(null);
  const [error, setError] = useState('');
  const [badLink, setBadLink] = useState(''); // kept apart: looking up the player clears `error`
  const [busy, setBusy] = useState(!!name); // a remembered player is looked up at once
  const [game, setGame] = useState(null); // { chess, pgn, side, url, source, share, start }
  const [learn, setLearn] = useState(null); // null: not in the openings; '' the list; else a lesson
  const [train, setTrain] = useState(null); // the same for the training pages
  const [position, setPosition] = useState(null); // and for the analysis board: '' or a FEN
  const [play, setPlay] = useState(null); // and for the game against the computer: '' or a FEN to start from
  const [guide, setGuide] = useState(null); // and for the guide: { id } of a section
  const [view, setView] = useState('games');
  const [loading, setLoading] = useState(false); // fetching the game a link points to

  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(''); // result of the last sync
  const [shown, setShown] = useState(PAGE);
  const [only, setOnly] = useState(''); // '', 'Won', 'Lost' or 'Drew'

  // The address decides what is open, so Back, reload and shared links all work.
  const visit = useRef(0);
  async function follow() {
    const turn = ++visit.current;
    const route = parseRoute(location.hash);
    setLoading(false);
    setBadLink('');
    setLearn(route?.openings ?? null);
    setTrain(route?.train ?? null);
    setPosition(route?.analysis ?? null);
    setPlay(route?.play ?? null);
    setGuide(route?.guide === undefined ? null : { id: route.guide });
    if (['openings', 'train', 'analysis', 'play', 'guide'].some((k) => route?.[k] !== undefined)) {
      setGame(null);
      window.scrollTo(0, 0);
      return;
    }
    if (!route) {
      setGame(null);
      if (location.hash.length > 2) setBadLink('That link is not complete. Ask for it again, or find the game below.');
      return;
    }
    setGame(null);
    if (route.pgn) {
      if (!show(route.pgn, { side: route.side, start: route.ply, linked: true })) setBadLink('The game in that link could not be read.');
      return;
    }
    const kept = savedGame(route.id); // reviewed before: no need to ask the site
    if (kept && openGame(kept, route.user, route.ply, true)) return;
    setLoading(true);
    try {
      const found = (await SITES[route.site ?? 'chesscom'].fetchGames(route.user, route.month)).find((g) => g.url.endsWith(`/${route.id}`));
      if (turn !== visit.current) return;
      if (found) openGame(found, route.user, route.ply, true);
      else setBadLink('The game in that link could not be found.');
    } catch (err) {
      if (turn === visit.current) setBadLink(err.message);
    }
    if (turn === visit.current) setLoading(false);
  }
  useEffect(() => {
    follow();
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  // Come back to the same place in the list after a review or the openings.
  const scroll = useRef(0);
  const elsewhere = learn !== null || train !== null || position !== null || play !== null || guide !== null;
  const away = !!game || elsewhere;
  // The braces matter: newer browsers return a promise from scrollTo, and React would call it as a clean-up.
  useLayoutEffect(() => { window.scrollTo(0, away ? 0 : scroll.current); }, [game, elsewhere]);

  // Returning visitors see their games straight away.
  useEffect(() => { if (mine) findPlayer(mine, mySite); }, []);

  const claim = (user, on) => { save('username', user); save('site', on); setMine(user); setMySite(on); };
  async function findPlayer(user, on) {
    setError('');
    setPlayer(null);
    setGames(null);
    setBusy(true);
    try {
      const months = await SITES[on].fetchMonths(user);
      if (!mine) claim(user, on);
      if (!months.length) setError(`${user} has not finished any games on ${SITES[on].name} yet.`);
      else {
        setPlayer({ site: on, user, months });
        setMonth(months[0]);
      }
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  useEffect(() => {
    if (!player || !month) return;
    const ctl = new AbortController();
    setGames(null);
    setShown(PAGE);
    setSynced('');
    setError('');
    SITES[player.site].fetchGames(player.user, month, ctl.signal)
      .then((g) => !ctl.signal.aborted && setGames(g))
      .catch((err) => !ctl.signal.aborted && setError(err.message));
    return () => ctl.abort();
  }, [player, month]);

  // Checks Chess.com for newly finished games and shows the latest month.
  async function sync() {
    setSyncing(true);
    setSynced('');
    setError('');
    try {
      const months = await SITES[player.site].fetchMonths(player.user);
      if (months[0] !== month || !games) {
        setPlayer({ ...player, months });
        setMonth(months[0]);
      } else {
        const latest = await SITES[player.site].fetchGames(player.user, month);
        const known = new Set(games.map((g) => g.url));
        const added = latest.filter((g) => !known.has(g.url)).length;
        setGames(latest);
        setSynced(added ? `${added} new ${added === 1 ? 'game' : 'games'} added.` : `No new games yet. ${SITES[player.site].name} can take a while to list a game you just finished.`);
      }
    } catch (err) {
      setError(err.message);
    }
    setSyncing(false);
  }

  // Puts a game on screen, and its address in the address bar unless it was opened from there (`linked`).
  function show(pgn, { side = 'white', source, start = 0, route, linked = false } = {}) {
    try {
      const chess = parsePgn(pgn);
      if (!route) {
        const plain = parsePgn(pgn);
        plain.removeComments();
        route = pgnRoute(plain.pgn(), side);
      }
      if (!game) scroll.current = window.scrollY;
      if (!linked) history.pushState('review', '', route);
      setGame({ chess, pgn, side, url: source?.url, source, share: route, start });
      setError('');
      setBadLink('');
      return true;
    } catch {
      setError('That game could not be read. Paste the full PGN of a standard chess game.');
      return false;
    }
  }

  const openGame = (g, user, start, linked) => show(g.pgn, { side: viewFrom(g, user).side, source: g, start, route: gameRoute(user, g), linked });

  // With a player on screen their games come first and the forms fold away.
  const known = player || busy;
  const problem = badLink || error;
  // Without a connection (or a lookup that worked), reviewed games can still be opened.
  const offline = known || away || !mine ? [] : savedGames(mine);
  const due = away ? 0 : dueCards().length;
  const list = games?.filter((g) => !only || viewFrom(g, player.user).result === only);
  const search = (
    <form className="search" onSubmit={(e) => { e.preventDefault(); findPlayer(name.trim(), site); }}>
      <label htmlFor="user">{SITES[site].name} username</label>
      <div>
        <select aria-label="Chess site" value={site} onChange={(e) => setSite(e.target.value)}>
          {Object.entries(SITES).map(([k, s]) => <option key={k} value={k}>{s.name}</option>)}
        </select>
        <input id="user" value={name} onChange={(e) => setName(e.target.value)} required maxLength={50}
          pattern="\s*[A-Za-z0-9_\-]+\s*" title="Letters, numbers, - and _ only" autoComplete="off" autoCapitalize="none" spellCheck="false" />
        <button className="primary" disabled={busy || syncing}>{busy ? 'Finding…' : 'Find games'}</button>
      </div>
    </form>
  );
  const paste = (
    <form onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.target); show(form.get('pgn').trim(), { side: form.get('side') }); }}>
      <textarea name="pgn" aria-label="PGN" rows="7" required placeholder="1. e4 e5 2. Nf3 Nc6 …" />
      <label>Your side <select name="side"><option value="white">White</option><option value="black">Black</option></select></label>
      <button className="primary">Review this game</button>
    </form>
  );

  return (
    <>
      <header className="top">
        <a className="brand" href="#/" aria-label="Postgame, home" onClick={() => { scroll.current = 0; window.scrollTo(0, 0); }}><ChessKnight size="1.5em" /> <b>Postgame</b></a>
        <nav aria-label="Main">
          <a href="#/" aria-current={elsewhere ? undefined : game ? 'true' : 'page'}>Games</a>
          <a href="#/openings" aria-current={learn === null ? undefined : learn ? 'true' : 'page'} onClick={() => { if (!away) scroll.current = window.scrollY; }}>Openings</a>
          <a href="#/train" aria-current={train === null ? undefined : train ? 'true' : 'page'} onClick={() => { if (!away) scroll.current = window.scrollY; }}>Train</a>
          <a href="#/play" aria-current={play === null ? undefined : 'page'} onClick={() => { if (!away) scroll.current = window.scrollY; }}>Play</a>
          <a href="#/analysis" aria-current={position === null ? undefined : 'page'} onClick={() => { if (!away) scroll.current = window.scrollY; }}>Analysis</a>
          <Settings />
        </nav>
      </header>

      <Suspense fallback={<main className="home"><p role="status">Loading…</p></main>}>
      {learn !== null && <Openings id={learn} />}
      {train !== null && <Train id={train} />}
      {position !== null && <Analysis key={position} text={position} />}
      {play !== null && <Play key={play} from={play} />}
      {guide && <Guide at={guide} />}
      {loading && <main className="home"><p role="status">Opening the shared game…</p></main>}
      {game && <Review key={game.share + game.start} {...game} />}
      </Suspense>
      {/* Kept in place while a review is open, so lists and patterns are still there afterwards. */}
        <main className={known || offline.length ? 'home' : 'home intro'} hidden={away || loading}>
          <div className="start">
            {known ? (
              <>
                <h1>{player ? `${player.user}’s games` : 'Finding games…'}</h1>
                {problem && <p className="error" role="alert">{problem}</p>}
                {player && (player.user.toLowerCase() !== mine.toLowerCase() || player.site !== mySite) && (
                  <div className="learn other">
                    <p>Practice and progress follow <strong>{mine}</strong> on {SITES[mySite].name}.</p>
                    <div className="actions">
                      <button disabled={syncing} onClick={() => { setName(mine); setSite(mySite); findPlayer(mine, mySite); }}>Back to {mine}</button>
                      <button onClick={() => claim(player.user, player.site)}>{player.user} is me</button>
                    </div>
                  </div>
                )}
                {player && due > 0 && <p className="learn">{due === 1 ? 'One position' : `${due} positions`} from your own games {due === 1 ? 'is' : 'are'} ready to practise. <a className="button primary" href="#/train/practice">Practise now</a></p>}
                <details key={player?.user}>
                  <summary>Another player, or paste a PGN</summary>
                  {search}
                  {paste}
                </details>
              </>
            ) : (
              <>
                <h1>Review your chess games for free</h1>
                <p className="lead">Enter a Chess.com or Lichess username, pick a game, and see which moves went wrong, what to play instead, and why.</p>
                {search}
                {problem && <p className="error" role="alert">{problem}</p>}
                <details>
                  <summary>Or paste a PGN</summary>
                  {paste}
                </details>
                <label className="toggle"><input type="checkbox" checked={settings.simple} onChange={(e) => saveSettings({ ...settings, simple: e.target.checked })} /> <span><strong>I’m new to chess</strong> Explain moves in words, without engine numbers. You can change this later in Settings.</span></label>
                <div>
                  <p>No games yet? Start here:</p>
                  <div className="actions">
                    <a className="button" href="#/play">Play the computer</a>
                    <a className="button" href="#/train">Learn the basics</a>
                    <a className="button" href="#/openings">Learn an opening</a>
                    <a className="button" href="#/guide">Read the guide</a>
                  </div>
                </div>
              </>
            )}
          </div>

          {busy && <Ghosts />}
          {offline.length > 0 && (
            <section>
              <h2>Reviewed games saved in this browser</h2>
              <ul className="games saved">{offline.map((g) => <GameRow key={g.url} game={g} user={mine} onOpen={openGame} />)}</ul>
            </section>
          )}
          {!known && !offline.length && (
            <section className="example">
              <div inert>
                <Board id="example" fen="1Q2kb1r/p2n1ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 b k - 1 16" last={{ from: 'b3', to: 'b8' }} tint="#1fb8a6" badge="brilliant" />
              </div>
              <p><strong>Qb8+ is brilliant.</strong> It gives up the queen to force checkmate on the next move.</p>
              <button onClick={() => show(EXAMPLE)}>See this example review</button>
            </section>
          )}

          {player && (
            <section>
              <div className="tabs" role="group" aria-label={`${player.user}’s games`}>
                <button aria-pressed={view === 'games'} onClick={() => setView('games')}>Games</button>
                <button aria-pressed={view === 'patterns'} onClick={() => setView('patterns')}>Patterns</button>
              </div>
              <div hidden={view !== 'patterns'}>
                <Suspense fallback={<p>Loading…</p>}><Patterns key={player.site + player.user} site={player.site} user={player.user} months={player.months} onOpen={(g, start) => openGame(g, player.user, start)} /></Suspense>
              </div>
              <div hidden={view !== 'games'}>
              <div className="listhead">
                <h2 className="unseen">Game list</h2>
                <div className="actions">
                <select aria-label="Month" disabled={syncing} value={month} onChange={(e) => setMonth(e.target.value)}>
                  {player.months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
                </select>
                <select aria-label="Result" value={only} onChange={(e) => { setOnly(e.target.value); setShown(PAGE); }}>
                  <option value="">All results</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                  <option value="Drew">Drawn</option>
                </select>
                <button onClick={sync} disabled={syncing || busy}>{syncing ? 'Syncing…' : 'Sync games'}</button>
                </div>
              </div>
              <p className="synced" role="status">{synced}</p>
              {!games && !error && <Ghosts />}
              {games?.length === 0 && <p>No standard chess games this month. Try another month.</p>}
              {games?.length > 0 && !list.length && <p>No {only === 'Drew' ? 'drawn' : only.toLowerCase()} games this month.</p>}
              <ul className="games">
                {list?.slice(0, shown).map((g) => <GameRow key={g.url} game={g} user={player.user} onOpen={openGame} />)}
              </ul>
              {list?.length > shown && <button className="more" onClick={() => setShown(shown + PAGE)}>Show more ({list.length - shown} left)</button>}
              </div>
            </section>
          )}
        </main>

      <footer>
        Not affiliated with Chess.com or Lichess. Analysis runs on your device with{' '}
        <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js</a> (<a href={`${import.meta.env.BASE_URL}engine/Copying.txt`}>GPL-3.0</a>).{' '}
        <a href="#/guide">Guide</a>. <a href="https://github.com/Kolosidis/postgame">Source code</a>.{' '}
        <a href={REPORT}>Report a problem</a>
      </footer>
    </>
  );
}

const Ghosts = () => <ul className="games" aria-label="Loading games">{[1, 2, 3, 4, 5].map((n) => <li key={n} className="ghost" />)}</ul>;

function GameRow({ game, user, onOpen }) {
  const { side, foe, result } = viewFrom(game, user);
  const accuracy = game.accuracies?.[side];
  return (
    <li>
      <button onClick={() => onOpen(game, user)}>
        <span className={`result ${result}`}>{result}</span>
        <span className="foe">
          <span><i className={`chip ${side}`} title={`Played ${side}`} /> vs {foe.username} <small>({foe.rating})</small></span>
          <small>{openingName(game.pgn)}</small>
        </span>
        <span className="meta">
          <span>{accuracy ? `Chess.com accuracy ${accuracy.toFixed(1)}` : hasReview(game.url) ? '' : 'Not reviewed yet'}{hasReview(game.url) && <b> Reviewed</b>}</span>
          <small>{game.time_class}, {new Date(game.end_time * 1000).toLocaleDateString('en', { day: 'numeric', month: 'short' })}</small>
        </span>
      </button>
    </li>
  );
}
