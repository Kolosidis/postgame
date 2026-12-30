import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { terminalEval } from './analysis.js';
import { BASICS, ENDGAMES, MOVES } from './basics.js';
import Board from './Board.jsx';
import { evaluatePosition } from './engine.js';
import Plan, { Done, PlanNext } from './Plan.jsx';
import Puzzle from './Puzzle.jsx';
import { levels, TOPICS, weakSpot } from './puzzles.js';
import Retry, { judge, MoveInput } from './Retry.jsx';
import { saveSettings, useSettings } from './settings.js';
import { playMove } from './sound.js';
import { answerCard, cardStats, dueCards, finish, finished, gameLog, openPosition, weeks } from './train.js';
import { useTitle } from './title.js';

const Puzzles = lazy(() => import('./Puzzles.jsx')); // brings its positions along
const Timed = lazy(() => import('./Timed.jsx')); // and so does this

const DAILY = 5;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const asMove = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });

export default function Train({ id }) {
  const basic = [...MOVES, ...BASICS].find((b) => b.id === id);
  const endgame = ENDGAMES.find((e) => e.id === id);
  if (id === 'practice') return <Practice />;
  if (id === 'done') return <Done />;
  if (id === 'rush' || id === 'squares') return <Suspense fallback={<main className="home"><p role="status">Loading…</p></main>}><Timed key={id} id={id} /></Suspense>;
  if (id === 'safe' || /^puzzles(-|$)/.test(id)) return <Suspense fallback={<main className="home"><p role="status">Loading…</p></main>}><Puzzles topic={id.replace(/^puzzles-?/, '')} /></Suspense>;
  if (basic) return <Basic key={id} lesson={basic} />;
  if (endgame) return <Endgame key={id} game={endgame} />;
  return <Index />;
}

function Index() {
  useTitle('Train');
  const settings = useSettings();
  const due = dueCards().length;
  const stats = cardStats();
  const done = finished();
  const list = (items) => (
    <ul className="lessons">
      {items.map((x) => (
        <li key={x.id}>
          <a href={`#/train/${x.id}`}>
            <span className="foe"><strong>{x.name}</strong><span>{x.about}</span></span>
            <span className="meta">{done[x.id] && <b>Done</b>}</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <main className="home openings">
      <div className="start">
        <h1>Train</h1>
        <p className="lead">Practise your own mistakes, learn the ideas behind them, and finish the games you are winning.</p>
        <label className="toggle"><input type="checkbox" checked={settings.simple} onChange={(e) => saveSettings({ ...settings, simple: e.target.checked })} /> <span><strong>Beginner mode</strong> Moves in words, no engine numbers, and only the three moments that matter most in each game.</span></label>
      </div>
      <section>
        <h2>Today’s plan</h2>
        <Plan />
      </section>
      <section>
        <h2>Practise and play</h2>
        <ul className="lessons">
          {[['#/train/puzzles', 'Puzzles', 'Thousands of positions from real games, by topic or mixed.'],
            ['#/train/safe', 'Is this move safe?', 'Spot the move that loses a piece, before you play it.'],
            ['#/train/rush', 'Puzzle rush', 'As many puzzles as you can in three minutes.'],
            ['#/train/squares', 'Find the square', 'Learn names like e4 and f7, one minute at a time.'],
            ['#/play', 'Play the computer', 'Five levels, from first steps to full strength. Review the game afterwards.']].map(([to, name, about]) => (
            <li key={to}><a href={to}><span className="foe"><strong>{name}</strong><span>{about}</span></span></a></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>From your own games</h2>
        <div className="card daily">
          {due > 0 ? (
            <>
              <p><strong>{plural(due, 'position')} ready.</strong> Find the move you missed in the game.</p>
              <a className="button primary" href="#/train/practice">Practise {Math.min(DAILY, due)} now</a>
            </>
          ) : stats.total ? (
            <>
              <p><strong>Nothing left for today.</strong> {stats.next === null ? 'You have learned every position. Review more games to add new ones.' : `The next one comes back ${stats.next === 1 ? 'tomorrow' : `in ${stats.next} days`}. Reviewing more games adds new ones.`}</p>
              <a className="button" href="#/">Review a game</a>
            </>
          ) : (
            <>
              <p>Review one of your games, and the positions where you went wrong will wait for you here.</p>
              <a className="button primary" href="#/">Pick a game</a>
            </>
          )}
          {stats.total > 0 && <p className="odds">{plural(stats.total, 'position')} saved, {stats.learned} learned. Solve one six times in a row and it counts as learned.</p>}
        </div>
      </section>
      <section>
        <h2>Lessons</h2>
        {[['How the pieces move', 'The rules, one piece at a time.', MOVES], ['The basics', 'The ideas behind most mistakes.', BASICS], ['Endgames against the engine', 'Finish the games you are winning.', ENDGAMES]].map(([name, about, items]) => {
          const n = items.filter((x) => done[x.id]).length;
          // Open while under way. A new player in beginner mode starts with the rules.
          const open = (n > 0 && n < items.length) || (items === MOVES && settings.simple && !n);
          return (
            <details key={name} className="course" open={open}>
              <summary><strong>{name}</strong> <small>{n === items.length ? 'All done' : `${n} of ${items.length} done`}</small><span>{about}</span></summary>
              {list(items)}
            </details>
          );
        })}
      </section>
      <section>
        <h2>Your progress</h2>
        <Week />
        <Progress />
        <PuzzleLevel />
      </section>
    </main>
  );
}

const Head = ({ children }) => (
  <div className="lessonhead">
    <p className="back"><a href="#/train">← Train</a></p>
    <h1>{children}</h1>
  </div>
);

// ---------- Practice from the player's own games ----------

function Practice() {
  useTitle('Practice');
  const [cards, setCards] = useState(() => dueCards().slice(0, DAILY));
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const card = cards[at];
  const next = (solved) => { answerCard(card.id, solved); if (solved) setRight(right + 1); };
  if (!card) {
    const more = dueCards().length;
    const again = `Practise ${Math.min(DAILY, more)} more`;
    return (
      <main className="home">
        <div className="start">
          <p className="back"><a href="#/train">← Train</a></p>
          <h1>{cards.length ? 'Done for now' : 'Nothing to practise today'}</h1>
          <p>{cards.length ? `You solved ${right} of ${cards.length} at the first try. The ones you missed come back tomorrow.` : 'Review a game to add new positions.'}</p>
          <PlanNext kind="mistakes" more={again} next={more > 0 ? { label: again, onClick: () => { setCards(dueCards().slice(0, DAILY)); setAt(0); setRight(0); } } : undefined}>
            <a className="button" href="#/">Review a game</a>
          </PlanNext>
        </div>
      </main>
    );
  }
  return (
    <main className="review lesson">
      <Head>Your own mistakes <small>{at + 1} of {cards.length}</small></Head>
      <Card key={card.id} card={card} onAnswer={next} onNext={() => setAt(at + 1)} isLast={at + 1 === cards.length} />
    </main>
  );
}

function Card({ card, onAnswer, onNext, isLast }) {
  const [state, setState] = useState({ status: 'ask' });
  const answered = useRef(false);
  // Only the first answer counts.
  const settle = (solved) => { if (!answered.current) { answered.current = true; onAnswer(solved); } };
  const { move, before, best } = card;
  function attempt(uci) {
    let m;
    try { m = new Chess(move.before).move(asMove(uci)); } catch { return false; }
    playMove(m.san);
    const pending = { status: 'checking', san: m.san, fen: m.after };
    setState(pending);
    const show = (r) => setState((s) => {
      if (s !== pending) return s;
      return r;
    });
    judge(move, before, uci).then((r) => { const good = r.status === 'best' || r.status === 'good'; settle(good); show({ ...r, flash: { to: uci.slice(2, 4), good } }); }, (e) => show({ status: 'error', message: e.message }));
    return true;
  }
  const shown = state.status === 'shown';
  const over = shown || state.status === 'best' || state.status === 'good';
  return (
    <>
      <section className="boardcol">
        <Board id="practice" fen={state.fen ?? move.before} orientation={move.color === 'w' ? 'white' : 'black'} playable={state.status === 'ask' ? move.before : null} onMove={attempt} flash={state.flash}
          arrows={shown ? [before.lines[0].pv[0]] : []} />
      </section>
      <section className="panel">
        <Retry move={move} retry={state} best={best} onTry={attempt} onReset={() => setState({ status: 'ask' })} onHint={() => settle(false)}
          onShow={over ? undefined : () => { settle(false); setState({ status: 'shown' }); }} />
        {over && (
          <PlanNext kind="mistakes" next={{ label: isLast ? 'See the result' : 'Next position', onClick: onNext }} more={isLast ? 'See the result' : 'More of my mistakes'}>
            <a className="button" href={card.route}>See it in the game</a>
            {card.idea && <a className="button" href={`#/train/${card.idea}`}>Learn the idea: {BASICS.find((b) => b.id === card.idea).name.toLowerCase()}</a>}
          </PlanNext>
        )}
      </section>
    </>
  );
}

// ---------- The basics: a few pictures, then puzzles ----------

function Basic({ lesson }) {
  useTitle(lesson.name);
  const [at, setAt] = useState(0);
  const { steps, puzzles } = lesson;
  const total = steps.length + puzzles.length;
  const step = steps[at];
  const puzzle = puzzles[at - steps.length];
  const course = MOVES.includes(lesson) ? MOVES : BASICS;
  const following = course[course.indexOf(lesson) + 1] ?? (course === MOVES ? BASICS[0] : undefined);
  useEffect(() => { if (at === total) finish(lesson.id); }, [at]);
  const fen = useMemo(() => step && openPosition(step.fen).fen(), [step]);
  return (
    <main className="review lesson">
      <Head>{lesson.name}</Head>
      {puzzle ? (
        <Puzzle key={at} puzzle={puzzle} title={`Puzzle ${at - steps.length + 1} of ${puzzles.length}`}>
          <div className="actions"><button className="primary" onClick={() => setAt(at + 1)}>{at + 1 < total ? 'Next puzzle' : 'Finish'}</button></div>
        </Puzzle>
      ) : (
        <>
          <section className="boardcol"><Board id="basic" fen={fen ?? openPosition(steps[0].fen).fen()} arrows={step?.arrows} /></section>
          <section className="panel">
            <div className="card coach" aria-live="polite">
              {step ? (
                <>
                  <h2>The idea <small>{at + 1} of {steps.length}</small></h2>
                  <p>{step.text}</p>
                  <div className="actions">
                    <button className="primary" onClick={() => setAt(at + 1)}>{at + 1 < steps.length ? 'Next' : 'Try it yourself'}</button>
                    {at > 0 && <button onClick={() => setAt(at - 1)}>Back</button>}
                  </div>
                </>
              ) : (
                <>
                  <h2>Lesson finished</h2>
                  <p>{course === MOVES ? 'One more thing you know about the game.' : `Now look for ${lesson.name.toLowerCase()} in your own games.`}</p>
                  <div className="actions">
                    {following && <a className="button primary" href={`#/train/${following.id}`}>Next: {following.name}</a>}
                    {TOPICS[lesson.id] && <a className="button" href={`#/train/puzzles-${lesson.id}`}>More puzzles like these</a>}
                    <button onClick={() => setAt(0)}>Start again</button>
                  </div>
                </>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

// ---------- Endgames against the engine ----------

const HOLD = 12; // moves to survive when the goal is a draw
const has = (fen, pieces) => [...fen.split(' ')[0]].some((c) => pieces.includes(c));

function Endgame({ game }) {
  useTitle(game.name);
  const [line, setLine] = useState([]); // moves played, both sides
  const [state, setState] = useState('play'); // 'play', 'wait', 'won', 'lost' or 'error'
  const [why, setWhy] = useState('');
  const [hint, setHint] = useState(null);
  const ctl = useRef(null);
  useEffect(() => () => ctl.current?.abort(), []);
  // One question to the engine at a time, so a late hint never lands on a newer position.
  const begin = () => { ctl.current?.abort(); return (ctl.current = new AbortController()).signal; };
  const color = game.fen.split(' ')[1];
  const last = line.at(-1);
  const fen = last?.after ?? game.fen;
  const mine = line.filter((m) => m.color === color).length;
  const win = (text) => { finish(game.id); setWhy(text); setState('won'); };
  const lose = (text) => { setWhy(text); setState('lost'); };

  // Has the game ended, or has the goal slipped away? Every goal is judged from White's winning chances.
  function verdict(m, score, played) {
    const chess = new Chess(m.after);
    if (chess.isCheckmate()) return m.color === color ? win(`Checkmate in ${plural(played, 'move')}.`) : lose('That was checkmate.');
    if (game.goal === 'draw') {
      if (chess.isDraw() || !has(m.after, 'PQR')) win('The game is a draw. You saved it.');
      else if (score.win > 80) lose('Now White wins. Stay in front of the pawn, and keep one square between the kings.');
      else if (played >= HOLD) win(`You held on for ${HOLD} moves. White cannot make progress.`);
      else return false;
      return true;
    }
    if (chess.isStalemate()) return lose('Stalemate: Black has no move but is not in check, so it is a draw. Always leave the king a square.');
    if (chess.isDraw() || !has(m.after, 'PQR')) return lose('Now it is a draw: there is not enough left to win.');
    if (game.goal === 'promote' && m.promotion) return score.win > 80 ? win('The pawn became a queen. From here you know how to win.') : lose('The new queen can be taken.');
    if (game.goal === 'promote' && score.win < 80) return lose('That lets the win go. Black can now stop the pawn.');
    return false;
  }

  async function onMove(uci) {
    if (state !== 'play') return false;
    let m;
    try { m = new Chess(fen).move(asMove(uci)); } catch { return false; }
    playMove(m.san);
    const now = [...line, m];
    setLine(now);
    setHint(null);
    setState('wait');
    const signal = begin();
    try {
      const chess = new Chess(m.after);
      const [r] = await Promise.all([evaluatePosition(chess, signal), new Promise((done) => setTimeout(done, 500))]);
      if (signal.aborted) return;
      if (verdict(m, r.score, mine + 1) !== false) return;
      const reply = chess.move(asMove(r.lines[0].pv[0]));
      playMove(reply.san);
      setLine([...now, reply]);
      const over = terminalEval(chess);
      if (verdict(reply, over?.score ?? r.score, mine + 1) === false) setState('play');
    } catch (e) {
      if (!signal.aborted) { setWhy(e.message); setState('error'); }
    }
  }
  // Takes back the player's last move, and the reply if there was one.
  function undo() {
    ctl.current?.abort();
    setLine(line.slice(0, line.findLastIndex((m) => m.color === color)));
    setHint(null);
    setState('play');
  }
  function restart() { ctl.current?.abort(); setLine([]); setHint(null); setState('play'); }
  async function help() {
    const signal = begin();
    try {
      const r = await evaluatePosition(new Chess(fen), signal);
      if (!signal.aborted) setHint(r.lines[0].pv[0]);
    } catch (e) {
      if (!signal.aborted) { setWhy(e.message); setState('error'); }
    }
  }
  const following = ENDGAMES[ENDGAMES.indexOf(game) + 1];
  const goal = { mate: 'Give checkmate.', promote: 'Turn the pawn into a queen.', draw: `Do not let the pawn through. Hold for ${HOLD} moves.` }[game.goal];
  return (
    <main className="review lesson">
      <Head>{game.name}</Head>
      <section className="boardcol">
        <Board id="endgame" fen={fen} orientation={color === 'w' ? 'white' : 'black'} playable={state === 'play' ? fen : null} onMove={(u) => { onMove(u); return true; }} last={last} arrows={hint ? [hint] : []} />
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          <h2>{{ play: 'Your move', wait: 'The engine is thinking…', won: 'Well done', lost: 'Not quite', error: 'Something went wrong' }[state]} <small>{mine > 0 && plural(mine, 'move')}</small></h2>
          <p>{state === 'play' || state === 'wait' ? `You play ${color === 'w' ? 'White' : 'Black'}. ${goal}` : why}</p>
          {state === 'play' && <MoveInput fen={fen} label="Type a move" onMove={onMove} />}
          {state === 'won' ? (
            <PlanNext kind="endgame" next={following && { label: `Next: ${following.name}`, href: `#/train/${following.id}` }} more={`More endgames: ${following?.name.toLowerCase()}`}>
              <button onClick={restart}>Start again</button>
            </PlanNext>
          ) : <div className="actions">
            {(state === 'lost' || state === 'error') && <button className="primary" onClick={undo}>Take that move back</button>}
            {state === 'play' && <button onClick={help}>Show me a good move</button>}
            {state === 'play' && mine > 0 && <button onClick={undo}>Take back</button>}
            {line.length > 0 && <button onClick={restart}>Start again</button>}
          </div>}
        </div>
        <div className="card">
          <h2>How to do it</h2>
          <ol className="tips">{game.tips.map((t) => <li key={t}>{t}</li>)}</ol>
        </div>
      </section>
    </main>
  );
}

// ---------- Progress ----------

// The last seven days next to the seven before, and one thing to work on.
function Week() {
  const [now, before] = weeks();
  const spot = weakSpot();
  if (!now && !before) return null;
  const change = now && before && now.accuracy - before.accuracy;
  return (
    <div className="card progress">
      <h3>Your last seven days</h3>
      {now ? (
        <p><strong>{plural(now.games, 'game')} reviewed, {now.accuracy.toFixed(1)} average accuracy.</strong> {before && (Math.abs(change) < 1 ? 'About the same as the week before. ' : `That is ${Math.abs(change).toFixed(1)} ${change > 0 ? 'better' : 'lower'} than the week before. `)}You made {now.serious.toFixed(1)} serious mistakes a game{before && `, against ${before.serious.toFixed(1)}`}.</p>
      ) : <p>No games from this week reviewed yet. The week before you averaged {before.accuracy.toFixed(1)} accuracy.</p>}
      {spot && <p>One thing to work on: <strong>{TOPICS[spot].name.toLowerCase()}</strong>.</p>}
      <div className="actions">
        {spot && <a className="button primary" href={`#/train/puzzles-${spot}`}>Practise {TOPICS[spot].name.toLowerCase()}</a>}
        <a className={spot ? 'button' : 'button primary'} href="#/">Review a game</a>
      </div>
    </div>
  );
}

// The level of the puzzle trainer, day by day.
function PuzzleLevel() {
  const days = levels().slice(-30);
  if (!days.length) return null;
  const now = days.at(-1)[1];
  if (days.length < 2) return <div className="card progress"><h3>Puzzle level</h3><p>Your level is {now}. The chart starts on your second day of puzzles.</p></div>;
  const all = days.map(([, level]) => level);
  const [low, high] = [Math.floor(Math.min(...all) / 100) * 100, Math.ceil((Math.max(...all) + 1) / 100) * 100];
  const x = (i) => ((i + 0.5) / days.length) * 100;
  const y = (level) => 100 - ((level - low) / (high - low)) * 100;
  const tip = ([day, level]) => `${new Date(day * 86400000).toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' })}: level ${level}`;
  return (
    <div className="card progress">
      <h3>Puzzle level</h3>
      <p>Now {now}. The highest was {Math.max(...all)}.</p>
      <div className="chart">
        <span className="top-label">{high}</span><span className="low-label">{low}</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={days.map(([, level], i) => `${x(i)},${y(level)}`).join(' ')} /></svg>
        {days.map((d, i) => <a key={d[0]} href="#/train/puzzles" className={i < days.length / 3 ? 'left' : i > (days.length * 2) / 3 ? 'right' : 'mid'} aria-label={tip(d)} data-tip={tip(d)}><i style={{ top: `${y(d[1])}%` }} /></a>)}
      </div>
    </div>
  );
}

const mean = (list) => list.reduce((t, x) => t + x, 0) / list.length;

function Progress() {
  const log = gameLog();
  const games = log.slice(-30);
  if (games.length < 3) return <p className="lead">Review {games.length ? `${3 - games.length} more of your games` : 'three of your games'} to see a chart of your accuracy and mistakes. <strong>Patterns</strong>, next to your game list, reviews 10 or 20 at once.</p>;
  const half = Math.min(10, Math.floor(games.length / 2));
  const [old, recent] = [games.slice(-2 * half, -half), games.slice(-half)];
  const change = mean(recent.map((g) => g.accuracy)) - mean(old.map((g) => g.accuracy));
  const low = Math.min(80, Math.floor(Math.min(...games.map((g) => g.accuracy)) / 10) * 10);
  const most = Math.max(1, ...games.map((g) => g.serious));
  const x = (i) => ((i + 0.5) / games.length) * 100;
  const y = (a) => 100 - ((a - low) / (100 - low)) * 100;
  const date = (g) => g.date.split(' ')[0].replaceAll('.', '-');
  const tip = (g) => `${g.result} against ${g.foe}, ${date(g)}: accuracy ${g.accuracy.toFixed(1)}, ${plural(g.serious, 'serious mistake')}`;
  const at = (i) => (i < games.length / 3 ? 'left' : i > (games.length * 2) / 3 ? 'right' : 'mid');
  return (
    <div className="card progress">
      {half >= 3 && <p><strong>{Math.abs(change) < 1 ? 'About the same as before.' : change > 0 ? 'You are improving.' : 'A little lower than before.'}</strong> Your last {half} games averaged {mean(recent.map((g) => g.accuracy)).toFixed(1)} accuracy, the {half} before them {mean(old.map((g) => g.accuracy)).toFixed(1)}.</p>}
      <h3>Accuracy per game</h3>
      <div className="chart">
        <span className="top-label">100</span><span className="low-label">{low}</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={games.map((g, i) => `${x(i)},${y(g.accuracy)}`).join(' ')} /></svg>
        {games.map((g, i) => <a key={g.route} href={g.route} className={at(i)} aria-label={tip(g)} data-tip={tip(g)}><i style={{ top: `${y(g.accuracy)}%` }} /></a>)}
      </div>
      <h3>Serious mistakes per game</h3>
      <div className="chart bars" aria-hidden="true">
        <span className="top-label">{most}</span><span className="low-label">0</span>
        {games.map((g, i) => <a key={g.route} href={g.route} tabIndex={-1} className={at(i)} data-tip={tip(g)}><i style={{ height: `${(g.serious / most) * 100}%` }} /></a>)}
      </div>
      <p className="odds">Oldest on the left, newest on the right. Pick a game to open its review.</p>
      <details>
        <summary>Show as a table</summary>
        <table className="stats">
          <thead><tr><th scope="col">Game</th><th scope="col">Accuracy</th><th scope="col">Serious mistakes</th></tr></thead>
          <tbody>{games.toReversed().map((g) => <tr key={g.route}><th scope="row"><a href={g.route}>{g.result} vs {g.foe}</a> <small>{date(g)}</small></th><td>{g.accuracy.toFixed(1)}</td><td>{g.serious}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}
