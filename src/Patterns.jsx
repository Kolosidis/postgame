import { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { reviewGame, THEMES } from './analysis.js';
import { viewFrom } from './chesscom.js';
import { analyseGame } from './engine.js';
import Flash from './Flash.jsx';
import { gameReport, summarise } from './patterns.js';
import { gameRoute } from './route.js';
import { fetchRecent } from './sites.js';
import { recordGame } from './train.js';
import { hasReview, loadReview, saveGame, saveReview } from './store.js';
import { plural } from './words.js';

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
        <select
          aria-label="Number of games"
          value={amount}
          disabled={!!run}
          onChange={(e) => setAmount(+e.target.value)}
        >
          <option value="10">Last 10 games</option>
          <option value="20">Last 20 games</option>
        </select>
        <select aria-label="Game speed" value={speed} disabled={!!run} onChange={(e) => setSpeed(e.target.value)}>
          <option value="">All speeds</option>
          <option value="bullet">Bullet</option>
          <option value="blitz">Blitz</option>
          <option value="rapid">Rapid</option>
          {site === 'lichess' && <option value="classical">Classical</option>}
          <option value="daily">Daily</option>
        </select>
        <select aria-label="Your colour" value={colour} disabled={!!run} onChange={(e) => setColour(e.target.value)}>
          <option value="">All colours</option>
          <option value="white">White</option>
          <option value="black">Black</option>
        </select>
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
  const top = r.themes[0];
  const max = Math.max(...r.themes.map((t) => t.cost));
  const weakest = r.phases.toSorted((a, b) => a.accuracy - b.accuracy)[0];
  return (
    <>
      <div className="card">
        <p className="odds">
          {plural(r.games, 'game')}, {r.accuracy.toFixed(1)} average accuracy, {plural(r.mistakes, 'weak move')}
        </p>
        {top ? (
          <>
            <h2>Work on this first: {THEMES[top.theme].label.toLowerCase()}</h2>
            <p>
              It happened {top.count === 1 ? 'once' : `${top.count} times`} in {plural(top.games, 'game')}.{' '}
              {THEMES[top.theme].tip}
            </p>
            <div className="actions">
              <a className="button primary" href="#/train/practice">
                Practise these positions
              </a>
              {THEMES[top.theme].lesson && (
                <a className="button" href={`#/train/${THEMES[top.theme].lesson}`}>
                  Learn how to spot it
                </a>
              )}
            </div>
          </>
        ) : (
          <h2>No weak moves in these games. Well played!</h2>
        )}
      </div>

      {r.themes.length > 0 && (
        <section>
          <h2>What keeps costing you</h2>
          <p className="odds">Longer bars cost you more winning chances. Pick a move to see it.</p>
          <ul className="themes">
            {r.themes.map((t) => (
              <li key={t.theme}>
                <div>
                  <strong>{THEMES[t.theme].label}</strong> <span>{t.count}×</span>
                </div>
                <div className="bar">
                  <div style={{ width: `${(t.cost / max) * 100}%` }} />
                </div>
                <div className="line">
                  {t.worst.map((m) => (
                    <button key={m.report.game.url + m.i} onClick={() => onOpen(m.report.game, m.i + 1)}>
                      {m.san} vs {m.report.game[m.report.side === 'white' ? 'black' : 'white'].username}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>When it happens</h2>
        <table className="stats">
          <thead>
            <tr>
              <th scope="col">Part of the game</th>
              <th scope="col">Accuracy</th>
              <th scope="col">Weak moves</th>
            </tr>
          </thead>
          <tbody>
            {r.phases.map((p) => (
              <tr key={p.name}>
                <th scope="row">
                  {p.name[0].toUpperCase() + p.name.slice(1)}
                  {r.phases.length > 1 && p === weakest && <b> Weakest</b>}
                </th>
                <td>{p.accuracy.toFixed(1)}</td>
                <td>{p.mistakes}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {r.clock && (
          <p>
            Of {plural(r.clock.total, 'weak move')} in timed games, {r.clock.rushed}{' '}
            {r.clock.rushed === 1 ? 'was' : 'were'} played quickly with plenty of time left, and {r.clock.trouble} in
            time trouble.
          </p>
        )}
      </section>

      <section>
        <h2>Your openings</h2>
        <p className="odds">Each opening you played, split by what your opponent chose. Wins count 1, draws ½.</p>
        {r.openings.map((o, i) => (
          <details className="course opening" key={o.side + o.name} open={i === 0}>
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
