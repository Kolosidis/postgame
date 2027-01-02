import { lazy, Suspense, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  BookOpen,
  ChartColumn,
  ChartLine,
  ChessKnight,
  Code,
  Flag,
  History,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import PageGhost from './components/PageGhost.jsx';
import { viewFrom } from './lib/chesscom.js';
import { countVisit } from './lib/count.js';
import { REPORT } from './components/Crash.jsx';
import Games from './games/Games.jsx';
import { gameRoute, parseRoute, pgnRoute } from './lib/route.js';
import Settings from './components/Settings.jsx';
import { SITES } from './lib/sites.js';
import { savedGame } from './lib/store.js';
import Train from './train/Train.jsx';
import Update from './components/Update.jsx';

// These need the opening lessons, a big part of the app, so they load when first opened.
const Openings = lazy(() => import('./pages/Openings.jsx'));
const Analysis = lazy(() => import('./pages/Analysis.jsx'));
const Review = lazy(() => import('./review/Review.jsx'));
const Play = lazy(() => import('./pages/Play.jsx'));
const Recap = lazy(() => import('./recap/Recaps.jsx'));
const Stats = lazy(() => import('./stats/Stats.jsx'));
const Guide = lazy(() => import('./pages/Guide.jsx'));

const MENU = {
  stats: ['Stats', ChartColumn],
  openings: ['Openings', BookOpen],
  train: ['Train', Target],
  play: ['Play', Swords],
  analysis: ['Analysis', ChartLine],
  recap: ['Recap', Sparkles],
};

// The page an address leads to, as { name, id }: `id` is a lesson, a position or a section, or ''.
// Null for the games and their reviews.
function pageOf(route) {
  const name = [...Object.keys(MENU), 'guide'].find((k) => route?.[k] !== undefined);
  return name ? { name, id: route[name] } : null;
}

function parsePgn(pgn) {
  const chess = new Chess();
  chess.loadPgn(pgn);
  if (!chess.history().length) throw new Error('empty');
  return chess;
}

export default function App() {
  // Read before the first paint, so the first page does not flash by on the way to another one.
  const [page, setPage] = useState(() => pageOf(parseRoute(location.hash)));
  const [loading, setLoading] = useState(() => !page && !!parseRoute(location.hash)); // opening the game a link points to
  const [game, setGame] = useState(null); // { chess, pgn, side, url, source, share, start }
  const [badLink, setBadLink] = useState('');

  // The address decides what is open, so Back, reload and shared links all work.
  const visit = useRef(0);
  const follow = useEffectEvent(async () => {
    keepPlace();
    const turn = ++visit.current;
    const route = parseRoute(location.hash);
    const next = pageOf(route);
    setLoading(false);
    setBadLink('');
    setGame(null);
    setPage(next);
    if (next) {
      window.scrollTo(0, 0);
      return;
    }
    if (!route) {
      if (location.hash.length > 2) setBadLink('That link is not complete. Ask for it again, or find the game below.');
      return;
    }
    if (route.pgn) {
      if (!show(route.pgn, { side: route.side, start: route.ply, linked: true }))
        setBadLink('The game in that link could not be read.');
      return;
    }
    const kept = savedGame(route.id); // reviewed before: no need to ask the site
    if (kept && openGame(kept, route.user, route.ply, true)) return;
    setLoading(true);
    try {
      const found = (await SITES[route.site ?? 'chesscom'].fetchGames(route.user, route.month)).find((g) =>
        g.url.endsWith(`/${route.id}`),
      );
      if (turn !== visit.current) return;
      if (!found || !openGame(found, route.user, route.ply, true))
        setBadLink('The game in that link could not be found.');
    } catch (err) {
      if (turn === visit.current) setBadLink(err.message);
    }
    if (turn === visit.current) setLoading(false);
  });
  useEffect(() => {
    follow();
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  const opened = game ? 'review' : (page?.name ?? 'games');
  useEffect(() => {
    if (!loading) countVisit(opened);
  }, [loading, opened]);

  // Come back to the same place in the list after a review or another page.
  const scroll = useRef(0);
  const away = !!game || !!page;
  const keepPlace = () => {
    if (!away && !loading) scroll.current = window.scrollY;
  };
  // The braces matter: newer browsers return a promise from scrollTo, and React would call it as a clean-up.
  useLayoutEffect(() => {
    window.scrollTo(0, away ? 0 : scroll.current);
  }, [game, away]);

  // Puts a game on screen, and its address in the address bar unless it was opened from there (`linked`).
  // Returns whether the game could be read.
  function show(pgn, { side = 'white', source, start = 0, route, linked = false } = {}) {
    try {
      const chess = parsePgn(pgn);
      if (!route) {
        const plain = parsePgn(pgn);
        plain.removeComments();
        route = pgnRoute(plain.pgn(), side);
      }
      if (!linked) {
        keepPlace();
        history.pushState('review', '', route);
      }
      setGame({ chess, pgn, side, url: source?.url, source, share: route, start });
      setBadLink('');
      return true;
    } catch {
      return false;
    }
  }
  const openGame = (g, user, start, linked) =>
    show(g.pgn, { side: viewFrom(g, user).side, source: g, start, route: gameRoute(user, g), linked });

  return (
    <>
      <header className="top">
        <a
          className="brand"
          href="#/"
          aria-label="Postgame, home"
          onClick={() => {
            scroll.current = 0;
            window.scrollTo(0, 0);
          }}
        >
          <ChessKnight size="1.5em" /> <b>Postgame</b>
        </a>
        <nav aria-label="Main">
          <a href="#/" aria-current={page ? undefined : game ? 'true' : 'page'}>
            <History size="1.1em" /> Games
          </a>
          {Object.entries(MENU).map(([name, [label, Icon]]) => (
            <a
              key={name}
              href={`#/${name}`}
              aria-current={page?.name !== name ? undefined : page.id ? 'true' : 'page'}
              onClick={keepPlace}
            >
              <Icon size="1.1em" /> {label}
            </a>
          ))}
          <Settings />
        </nav>
      </header>

      <Update />
      <Suspense fallback={<PageGhost page={page} />}>
        {page?.name === 'openings' && <Openings id={page.id} />}
        {page?.name === 'train' && <Train id={page.id} />}
        {page?.name === 'analysis' && <Analysis key={page.id} text={page.id} />}
        {page?.name === 'play' && <Play key={page.id} from={page.id} />}
        {page?.name === 'recap' && <Recap />}
        {page?.name === 'stats' && <Stats view={page.id} />}
        {page?.name === 'guide' && <Guide at={page} />}
        {loading && <PageGhost page={null} label="Opening the shared game…" />}
        {game && <Review key={game.share + game.start} {...game} />}
      </Suspense>
      <Games
        hidden={away || loading}
        badLink={badLink}
        onBadLinkSeen={() => setBadLink('')}
        onOpen={openGame}
        onPgn={(pgn, side) => show(pgn, { side })}
      />

      <footer>
        <nav aria-label="More">
          <a href="#/guide">
            <BookOpen size="1.2em" /> Guide
          </a>
          <a href="https://github.com/Kolosidis/postgame">
            <Code size="1.2em" /> Source code
          </a>
          <a href={REPORT}>
            <Flag size="1.2em" /> Report a problem
          </a>
        </nav>
        <p>
          © 2026 Stefanos Kolosidis. Licensed under the{' '}
          <a href="https://github.com/Kolosidis/postgame/blob/main/LICENSE">GPL-3.0</a> or later.
        </p>
        <p>
          Not affiliated with Chess.com or Lichess. Analysis runs on your device with{' '}
          <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js</a> (
          <a href={`${import.meta.env.BASE_URL}engine/Copying.txt`}>GPL-3.0</a>).
        </p>
      </footer>
    </>
  );
}
