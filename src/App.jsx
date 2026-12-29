import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { fetchGames, fetchMonths, viewFrom } from './chesscom.js';
import Patterns from './Patterns.jsx';
import { openingName } from './patterns.js';
import Review, { Badge, BOARD } from './Review.jsx';
import { gameRoute, parseRoute, pgnRoute } from './route.js';
import Settings from './Settings.jsx';
import { storage } from './storage.js';
import { hasReview } from './store.js';

const monthName = (m) => new Date(`${m.replace('/', '-')}-15`).toLocaleDateString('en', { month: 'long', year: 'numeric' });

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
  const [name, setName] = useState(() => storage.getItem('username') ?? '');
  const [player, setPlayer] = useState(null); // { user, months }
  const [month, setMonth] = useState('');
  const [games, setGames] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [game, setGame] = useState(null); // { chess, pgn, side, url, share, start }
  const [view, setView] = useState('games');
  const [loading, setLoading] = useState(false); // fetching the game a link points to

  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(''); // result of the last sync
  const [shown, setShown] = useState(PAGE);

  // The address decides what is open, so Back, reload and shared links all work.
  const visit = useRef(0);
  async function follow() {
    const turn = ++visit.current;
    const route = parseRoute(location.hash);
    setLoading(false);
    if (!route) {
      setGame(null);
      if (location.hash.length > 2) setError('That link is not complete. Ask for it again, or find the game below.');
      return;
    }
    if (route.pgn) return show(route.pgn, 'white', undefined, route.ply);
    setGame(null);
    setLoading(true);
    try {
      const found = (await fetchGames(route.user, route.month)).find((g) => g.url.endsWith(`/${route.id}`));
      if (turn !== visit.current) return;
      if (found) openGame(found, route.user, route.ply);
      else setError('The game in that link could not be found on Chess.com.');
    } catch (err) {
      if (turn === visit.current) setError(err.message);
    }
    if (turn === visit.current) setLoading(false);
  }
  useEffect(() => {
    follow();
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  // Come back to the same place in the list after closing a review.
  const scroll = useRef(0);
  useLayoutEffect(() => window.scrollTo(0, game ? 0 : scroll.current), [game]);

  function close() {
    if (history.state === 'review') history.back();
    else { // opened straight from a link: there is no earlier page of ours to go back to
      history.replaceState(null, '', location.pathname + location.search);
      follow();
    }
  }

  // Returning visitors see their games straight away.
  useEffect(() => { if (name) findPlayer(); }, []);

  async function findPlayer(e) {
    e?.preventDefault();
    const user = name.trim();
    setError('');
    setPlayer(null);
    setGames(null);
    setBusy(true);
    try {
      const months = await fetchMonths(user);
      storage.setItem('username', user);
      if (!months.length) setError(`${user} has not finished any games on Chess.com yet.`);
      else {
        setPlayer({ user, months });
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
    fetchGames(player.user, month, ctl.signal)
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
      const months = await fetchMonths(player.user);
      if (months[0] !== month || !games) {
        setPlayer({ ...player, months });
        setMonth(months[0]);
      } else {
        const latest = await fetchGames(player.user, month);
        const known = new Set(games.map((g) => g.url));
        const added = latest.filter((g) => !known.has(g.url)).length;
        setGames(latest);
        setSynced(added ? `${added} new ${added === 1 ? 'game' : 'games'} added.` : 'No new games yet. Chess.com can take a while to list a game you just finished.');
      }
    } catch (err) {
      setError(err.message);
    }
    setSyncing(false);
  }

  // Puts a game on screen, and its address in the address bar unless it is already there.
  function show(pgn, side, url, start = 0, route) {
    try {
      const chess = parsePgn(pgn);
      if (!route) {
        const plain = parsePgn(pgn);
        plain.removeComments();
        route = pgnRoute(plain.pgn());
      }
      if (!game) scroll.current = window.scrollY;
      if (!parseRoute(location.hash)) history.pushState('review', '', route);
      setGame({ chess, pgn, side, url, share: route, start });
      setError('');
    } catch {
      setError('That game could not be read. Paste the full PGN of a standard chess game.');
    }
  }

  const openGame = (g, user, start) => show(g.pgn, viewFrom(g, user).side, g.url, start, gameRoute(user, g));

  return (
    <>
      <header className="top">
        <span className="brand"><span aria-hidden="true">♞</span> Postgame</span>
        <div className="actions">
          <Settings />
          {game && <button onClick={close}>← All games</button>}
        </div>
      </header>

      {loading && <main className="home"><p role="status">Opening the shared game…</p></main>}
      {game && <Review key={game.share + game.start} {...game} />}
      {/* Kept in place while a review is open, so lists and patterns are still there afterwards. */}
        <main className={player ? 'home' : 'home intro'} hidden={!!game || loading}>
          <div className="start">
          <h1>Review your chess games for free</h1>
          <p className="lead">Enter a Chess.com username, pick a game, and see which moves went wrong, what to play instead, and why.</p>

          <form className="search" onSubmit={findPlayer}>
            <label htmlFor="user">Chess.com username</label>
            <div>
              <input id="user" value={name} onChange={(e) => setName(e.target.value)} required maxLength={50}
                pattern="\s*[A-Za-z0-9_\-]+\s*" title="Letters, numbers, - and _ only" autoComplete="off" autoCapitalize="none" spellCheck="false" />
              <button className="primary" disabled={busy || syncing}>{busy ? 'Finding…' : 'Find games'}</button>
            </div>
          </form>
          {error && <p className="error" role="alert">{error}</p>}
          <details>
            <summary>Or paste a PGN</summary>
            <form onSubmit={(e) => { e.preventDefault(); show(new FormData(e.target).get('pgn').trim(), 'white'); }}>
              <textarea name="pgn" aria-label="PGN" rows="7" required placeholder="1. e4 e5 2. Nf3 Nc6 …" />
              <button className="primary">Review this game</button>
            </form>
          </details>
          </div>

          {!player && (
            <section className="example">
              <div className="board" inert>
                <Chessboard options={{ ...BOARD, id: 'example', position: '1Q2kb1r/p2n1ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 b k - 1 16', allowDragging: false }} />
                <Badge cls="brilliant" style={{ left: '25%', top: '2%' }} />
              </div>
              <p><strong>Qb8+ is brilliant.</strong> It gives up the queen to force checkmate on the next move.</p>
              <button onClick={() => show(EXAMPLE, 'white')}>See this example review</button>
            </section>
          )}

          {player && (
            <section>
              <div className="tabs" role="group" aria-label={`${player.user}’s games`}>
                <button aria-pressed={view === 'games'} onClick={() => setView('games')}>Games</button>
                <button aria-pressed={view === 'patterns'} onClick={() => setView('patterns')}>Patterns</button>
              </div>
              <div hidden={view !== 'patterns'}>
                <Patterns key={player.user} user={player.user} months={player.months} onOpen={(g, start) => openGame(g, player.user, start)} />
              </div>
              <div hidden={view !== 'games'}>
              <div className="listhead">
                <h2>{player.user}’s games</h2>
                <div className="actions">
                <button onClick={sync} disabled={syncing || busy}>{syncing ? 'Syncing…' : 'Sync games'}</button>
                <select aria-label="Month" disabled={syncing} value={month} onChange={(e) => setMonth(e.target.value)}>
                  {player.months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
                </select>
                </div>
              </div>
              <p className="synced" role="status">{synced}</p>
              {!games && !error && <ul className="games" aria-label="Loading games">{[1, 2, 3, 4, 5].map((n) => <li key={n} className="ghost" />)}</ul>}
              {games?.length === 0 && <p>No standard chess games this month. Try another month.</p>}
              <ul className="games">
                {games?.slice(0, shown).map((g) => <GameRow key={g.url} game={g} user={player.user} onOpen={openGame} />)}
              </ul>
              {games?.length > shown && <button className="more" onClick={() => setShown(shown + PAGE)}>Show more ({games.length - shown} left)</button>}
              </div>
            </section>
          )}
        </main>

      <footer>
        Not affiliated with Chess.com. Analysis runs on your device with{' '}
        <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js</a> (<a href={`${import.meta.env.BASE_URL}engine/Copying.txt`}>GPL-3.0</a>).{' '}
        <a href="https://github.com/Kolosidis/postgame">Source code and guide</a>
      </footer>
    </>
  );
}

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
