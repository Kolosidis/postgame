import { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { reviewGame, THEMES } from '../chess/analysis.js';
import { viewFrom } from '../lib/chesscom.js';
import { analyseGame } from '../chess/engine.js';
import { Mini } from '../components/Cards.jsx';
import Flash from '../components/Flash.jsx';
import { Tile } from '../components/Tile.jsx';
import { gameReport, summarise } from '../chess/patterns.js';
import { gameRoute } from '../lib/route.js';
import Select from '../components/Select.jsx';
import { PICTURES } from './kinds.js';
import { fetchRecent } from '../lib/sites.js';
import { recordGame } from '../lib/train.js';
import { hasReview, loadReview, saveGame, saveReview } from '../lib/store.js';
import { capital, plural } from '../lib/words.js';

export default function Patterns({ site, user, months, onOpen }) {
  const [amount, setAmount] = useState(10);
  const [speed, setSpeed] = useState('');
  const [run, setRun] = useState(null); // { done, total, part } while working
  const [colour, setColour] = useState(''); // '', 'white' or 'black'
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const ctl = useRef(null);
  useEffect(() => () => ctl.current?.abort(), []);

  async function start(e) {
    e.preventDefault();
    const { signal } = (ctl.current = new AbortController());
    const reports = [];
    setError('');
    setResult(null);
    setRun({ done: 0, total: amount, part: 0, note: 'Finding your games…' });
    try {
      const games = await fetchRecent(site, user, months, amount, { speed, side: colour }, signal);
      if (!games.length) throw new Error('No games of that kind in the last 12 months you played.');
      const fresh = games.filter((g) => !hasReview(g.url)).length;
      for (const [k, game] of games.entries()) {
        if (signal.aborted) break;
        const show = (part) =>
          setRun({
            done: k,
            total: games.length,
            part,
            note: fresh ? `${plural(fresh, 'game')} not reviewed before. You can keep this open in another tab.` : '',
          });
        show(0);
        const chess = new Chess();
        try {
          chess.loadPgn(game.pgn);
        } catch {
          continue;
        }
        const moves = chess.history({ verbose: true });
        if (moves.length < 10) continue; // abandoned games say nothing about habits
        let evals = loadReview(game.url, moves.length + 1);
        if (!evals) {
          evals = await Promise.race([
            analyseGame(chess, show, signal),
            new Promise((r) => signal.addEventListener('abort', () => r(null))),
          ]);
          if (!evals || signal.aborted) break;
          saveReview(game.url, evals);
        }
        const { side, result } = viewFrom(game, user);
        recordGame({
          id: game.url,
          side,
          moves,
          evals,
          ...reviewGame(moves, evals),
          headers: chess.getHeaders(),
          route: gameRoute(user, game),
        });
        saveGame(game);
        reports.push(gameReport({ game, pgn: game.pgn, headers: chess.getHeaders(), moves, evals, side, result }));
        await new Promise((r) => setTimeout(r)); // let the page repaint
      }
      if (!reports.length && signal.aborted)
        setError('Stopped before the first game was finished, so there are no results yet.');
      else if (!reports.length) throw new Error('Those games were too short to learn from. Try including more games.');
    } catch (err) {
      if (!signal.aborted) setError(err.message);
    }
    if (reports.length) setResult(summarise(reports)); // also after a problem halfway
    setRun(null);
  }

  return (
    <div className="patterns">
      <form className="actions" onSubmit={start}>
        <Select
          label="Number of games"
          options={{ 10: 'Last 10 games', 20: 'Last 20 games' }}
          value={amount}
          disabled={!!run}
          onChange={(v) => setAmount(+v)}
        />
        <Select
          label="Game speed"
          options={{
            '': 'All speeds',
            bullet: 'Bullet',
            blitz: 'Blitz',
            rapid: 'Rapid',
            ...(site === 'lichess' && { classical: 'Classical' }),
            daily: 'Daily',
          }}
          value={speed}
          disabled={!!run}
          onChange={setSpeed}
        />
        <Select
          label="Your colour"
          options={{ '': 'All colours', white: 'White', black: 'Black' }}
          value={colour}
          disabled={!!run}
          onChange={setColour}
        />
        {/* The keys matter: without them React turns the pressed Stop button into the submit button, which starts again. */}
        {run ? (
          <button key="stop" type="button" onClick={() => ctl.current.abort()}>
            Stop and show results
          </button>
        ) : (
          <button key="find" className="primary">
            Find my patterns
          </button>
        )}
      </form>
      {error && <Flash onDone={() => setError('')}>{error}</Flash>}
      {run && (
        <div className="card">
          <label htmlFor="batch">
            Game {Math.min(run.done + 1, run.total)} of {run.total}
          </label>
          <progress id="batch" max={run.total} value={run.done + run.part} />
          {run.note && <p className="odds">{run.note}</p>}
        </div>
      )}
      {!run && !result && !error && (
        <p className="lead">
          See which mistakes keep coming back across your recent games. New games take up to a minute each to analyse;
          games you have already reviewed are instant.
        </p>
      )}
      {result && <Results r={result} onOpen={onOpen} />}
    </div>
  );
}

function Results({ r, onOpen }) {
  const weakest = r.phases.length > 1 && r.phases.toSorted((a, b) => a.accuracy - b.accuracy)[0];
  return (
    <>
      <div className="tiles">
        <Tile name="Games" value={r.games} />
        <Tile name="Average accuracy" value={r.accuracy.toFixed(1)} />
        <Tile name="Weak moves" value={r.mistakes} />
        {weakest && <Tile name="Weakest part" value={capital(weakest.name)} />}
      </div>
      <div className="habits">
        <div>
          <First top={r.themes[0]} />
          <When phases={r.phases} weakest={weakest} clock={r.clock} />
        </div>
        {r.themes.length > 0 && <Kinds themes={r.themes} onOpen={onOpen} />}
      </div>

      <section>
        <h2>Your openings</h2>
        <p className="odds">Each opening you played, split by what your opponent chose. Wins count 1, draws ½.</p>
        {r.openings.map((o) => (
          <details className="course opening" key={o.side + o.name}>
            <summary>
              <i className={`chip ${o.side}`} title={`As ${o.side}`} />
              <h3>{o.name}</h3>
              <Numbers of={o} />
            </summary>
            <ul>
              {o.replies.map((reply) => (
                <li key={reply.name}>
                  <h4>{reply.name}</h4>
                  <Numbers of={reply} />
                  <Improve reply={reply} onOpen={onOpen} />
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>
    </>
  );
}

// The costliest kind of mistake, and what to do about it.
function First({ top }) {
  if (!top)
    return (
      <section className="card">
        <h2>No weak moves in these games. Well played!</h2>
      </section>
    );
  const { label, lesson } = THEMES[top.theme];
  return (
    <section className="card priority">
      <p className="odds">Work on this first</p>
      <h2>{label}</h2>
      <p>
        It happened {top.count === 1 ? 'once' : `${top.count} times`} in {plural(top.games, 'game')}.
      </p>
      <a className="button primary" href="#/train/practice">
        Practise these positions
      </a>
      {lesson && (
        <a className="button" href={`#/train/${lesson}`}>
          Learn how to spot it
        </a>
      )}
    </section>
  );
}

function When({ phases, weakest, clock }) {
  return (
    <section className="card">
      <h2>When it happens</h2>
      <p className="odds">Your accuracy in each part of the game, out of 100.</p>
      <ul className="phases">
        {phases.map((p) => (
          <li key={p.name} className={p === weakest ? 'weakest' : undefined}>
            <span>
              {capital(p.name)}
              {p === weakest && <b> Weakest</b>}
            </span>
            <span>
              <strong>{p.accuracy.toFixed(1)}</strong> <small>{plural(p.mistakes, 'weak move')}</small>
            </span>
            <Bar share={p.accuracy / 100} />
          </li>
        ))}
      </ul>
      {clock && (
        <p className="odds">
          Of {plural(clock.total, 'weak move')} in timed games, {clock.rushed} {clock.rushed === 1 ? 'was' : 'were'}{' '}
          played quickly with plenty of time left, and {clock.trouble} in time trouble.
        </p>
      )}
    </section>
  );
}

// Every kind of mistake, the costliest first. Each unfolds to its tip and the worst moves.
function Kinds({ themes, onOpen }) {
  const max = Math.max(...themes.map((t) => t.cost));
  return (
    <section className="card">
      <h2>What keeps costing you</h2>
      <p className="odds">Longer bars cost you more winning chances. Press one for the tip and your moves.</p>
      <div className="kinds">
        {themes.map((t, i) => (
          <details key={t.theme} open={i === 0}>
            <summary>
              <span className="flat">
                <Mini {...PICTURES[t.theme]} />
              </span>
              <strong>{THEMES[t.theme].label}</strong>
              <span>{t.count}×</span>
              <Bar share={t.cost / max} />
            </summary>
            <p className="odds">{THEMES[t.theme].tip}</p>
            <div className="line">
              {t.worst.map((m) => (
                <button key={m.report.game.url + m.i} onClick={() => onOpen(m.report.game, m.i + 1)}>
                  {m.san} vs {m.report.game[m.report.side === 'white' ? 'black' : 'white'].username}
                </button>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

const Bar = ({ share }) => (
  <span className="bar" aria-hidden="true">
    <i style={{ width: `${share * 100}%` }} />
  </span>
);

const Numbers = ({ of: { points, games, accuracy } }) => (
  <span className="numbers">
    <small>Score</small> {points} / {games} <small>Accuracy</small> {accuracy.toFixed(1)}
  </span>
);

// What to work on against one reply: the most common kind of mistake in the first ten moves, and the lesson.
function Improve({ reply: { improve, lesson, left }, onOpen }) {
  const worst = improve?.worst[0];
  return (
    <div className="improve">
      {improve ? (
        <p>
          <strong>
            To improve: {THEMES[improve.theme].label.toLowerCase()}
            {improve.count > 1 && ` (${improve.count} times)`}
          </strong>
          <br />
          {THEMES[improve.theme].tip}
        </p>
      ) : (
        <p>No weak moves in your first ten.</p>
      )}
      {left && <p>You usually leave the lesson’s line on move {left}.</p>}
      {(improve || lesson) && (
        <div className="actions">
          {improve && (
            <button onClick={() => onOpen(worst.report.game, worst.i + 1)}>
              See {worst.san} on move {Math.floor(worst.i / 2) + 1}
            </button>
          )}
          {lesson && (
            <a className="button" href={`#/openings/${lesson.id}`}>
              Open the lesson{lesson.family !== lesson.id && `: ${lesson.label}`}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
