import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ClipboardPaste, Lightbulb, Search, User } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import Board from '../components/Board.jsx';
import { BotsArt, Cards, MarksArt, Mini } from '../components/Cards.jsx';
import { RecapGhost } from '../components/PageGhost.jsx';
import { Badge } from '../components/ratings.jsx';
import Select from '../components/Select.jsx';
import Flash from '../components/Flash.jsx';
import GameList from './GameList.jsx';
import GameRow from './GameRow.jsx';
import Ghosts from './Ghosts.jsx';
import { storyYear, yearsOf } from '../lib/periods.js';
import { saveSettings, useSettings } from '../lib/settings.js';
import { SITES } from '../lib/sites.js';
import { storage } from '../lib/storage.js';
import { save, savedGames } from '../lib/store.js';
import { dueCards } from '../lib/train.js';

const Recaps = lazy(() => import('../recap/Recaps.jsx')); // compares with the legends, a big part of the app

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
  ['#/play', <BotsArt />, 'Play a bot', 'Twelve to choose from. The first one leaves its pieces lying about.'],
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
  const [player, setPlayer] = useState(null); // { site, user, months, found: when they were looked up }
  const [error, setError] = useState('');
  const [view, setView] = useState('games'); // or 'patterns' or 'recaps'
  const [story, setStory] = useState(null); // the year whose recap plays as a story
  const [seen, setSeen] = useState(() => storage.getItem('story')); // the story watched last, as below
  const [form, setForm] = useState(''); // open above the games: 'player', 'pgn' or none
  const [busy, setBusy] = useState(mine); // who is being looked up: at first the remembered player
  const [syncing, setSyncing] = useState(false); // no other lookup may start meanwhile

  // Returning visitors see their games straight away.
  useEffect(() => {
    if (mine) findPlayer(mine, mySite);
  }, []);

  // Left by a link in the story or by Back, it does not start again on the way back.
  useEffect(() => {
    if (hidden) setStory(null);
  }, [hidden]);

  const claim = (user, on) => {
    save('username', user);
    save('site', on);
    setMine(user);
    setMySite(on);
  };
  async function findPlayer(user, on) {
    setError('');
    setBusy(user);
    try {
      const months = await SITES[on].fetchMonths(user);
      if (!mine) claim(user, on);
      if (!months.length) throw new Error(`${user} has not finished any games on ${SITES[on].name} yet.`);
      setPlayer({ site: on, user, months, found: Date.now() });
      setView('games');
      setForm('');
    } catch (err) {
      setError(err.message);
    }
    setBusy('');
  }

  const openPgn = (pgn, side = 'white') =>
    setError(onPgn(pgn, side) ? '' : 'That game could not be read. Paste the full PGN of a standard chess game.');

  // The games on screen only hide during a lookup, so a mistyped name brings them back as they were.
  const ready = player && !busy;
  // With a player on screen their games come first and the forms fold away.
  const known = player || busy;
  const problem = badLink || error;
  // Without a connection (or a lookup that worked), reviewed games can still be opened.
  const offline = known || hidden || !mine ? [] : savedGames(mine);
  const due = hidden ? 0 : dueCards().length;
  // In the days around New Year the player's picture opens the story of the year.
  const now = storyYear();
  const ring = ready && yearsOf(player.months).includes(now) ? now : null;
  const storyOf = (year) => `${player.site}/${player.user}/${year}`;
  const markSeen = (year) => {
    setSeen(storyOf(year));
    save('story', storyOf(year));
  };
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
              <div className="who">
                <Avatar
                  site={ready ? player.site : site}
                  user={busy || player.user}
                  story={ring}
                  seen={ring && seen === storyOf(ring)}
                  onStory={() => setStory(ring)}
                />
                <h1>{busy || player.user}’s games</h1>
              </div>
              <div className="switch" role="group" aria-label="What to show">
                <button disabled={!ready} aria-pressed={view === 'games'} onClick={() => setView('games')}>
                  Games
                </button>
                <button disabled={!ready} aria-pressed={view === 'patterns'} onClick={() => setView('patterns')}>
                  Patterns
                </button>
                <button disabled={!ready} aria-pressed={view === 'recaps'} onClick={() => setView('recaps')}>
                  Years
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
            {ready && (player.user.toLowerCase() !== mine.toLowerCase() || player.site !== mySite) && (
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
            {ready && due > 0 && (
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
          key={player.found}
          hidden={!ready}
          player={player}
          view={view}
          syncing={syncing}
          setSyncing={setSyncing}
          onMonths={(months) => setPlayer({ ...player, months })}
          setError={setError}
          onOpen={onOpen}
        />
      )}
      {ready && !hidden && (view === 'recaps' || story) && (
        <Suspense fallback={view === 'recaps' && <RecapGhost />}>
          <Recaps
            key={player.found}
            player={player}
            hidden={view !== 'recaps'}
            story={story}
            onStory={setStory}
            onSeen={markSeen}
          />
        </Suspense>
      )}
    </main>
  );
}
