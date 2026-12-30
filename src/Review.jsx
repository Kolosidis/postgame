import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from 'lucide-react';
import Back from './Back.jsx';
import { CLASSES, explain, isBad, isOver, parseClocks, reviewGame, THEMES } from './analysis.js';
import Board, { EvalBar } from './Board.jsx';
import { Badge, COLORS } from './ratings.jsx';
import { lessonFor } from './lessons.js';
import { analyseGame, evaluatePosition } from './engine.js';
import Explore from './Explore.jsx';
import Retry, { judge } from './Retry.jsx';
import { BASICS } from './basics.js';
import { saveSettings, useSettings } from './settings.js';
import Text from './Text.jsx';
import { recordGame, saveMistakes } from './train.js';
import { capital, moveInWords } from './words.js';
import { openingName } from './chesscom.js';
import { takeaways } from './patterns.js';
import { playMove } from './sound.js';
import { playRoute } from './route.js';
import { SITES, siteOf } from './sites.js';
import { loadReview, playedHere, saveGame, saveReview } from './store.js';
import { useTitle } from './title.js';

export default function Review({ chess, pgn, side, url, source, share, start = 0 }) {
  const settings = useSettings();
  const { simple } = settings; // beginner mode
  const moves = useMemo(() => chess.history({ verbose: true }), [chess]);
  const headers = useMemo(() => chess.getHeaders(), [chess]);
  const named = (key) => (headers[key] && headers[key] !== '?' ? headers[key] : key);
  useTitle(`${named('White')} against ${named('Black')}`);
  const [ply, setPly] = useState(() => Math.min(start, moves.length)); // number of moves played on the board
  const [preview, setPreview] = useState(null); // a step of an engine line
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] = useState(0);
  const id = url ?? moves[0].before + moves.map((m) => m.lan).join(' ');
  const [evals, setEvals] = useState(() => loadReview(id, moves.length + 1));
  const [deep, setDeep] = useState(() => settings.deep); // how the next analysis runs
  const [retry, setRetry] = useState(null); // { i, status, san?, fen? } while re-solving moves[i]
  const [trail, setTrail] = useState(null); // the player's own moves from this position, or null
  const [extra, setExtra] = useState({}); // engine results for positions outside the game, by FEN
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0); // goes up to run a failed analysis again

  useEffect(() => {
    if (evals) return;
    const ctl = new AbortController();
    analyseGame(chess, setProgress, ctl.signal, deep ? 'deep' : 'normal')
      .then((r) => {
        if (ctl.signal.aborted) return;
        saveReview(id, r);
        setEvals(r);
      })
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [chess, id, evals, deep, tries]);

  // The normal review is still saved while a deep one runs, so stopping brings it straight back.
  const stopDeep = () => { setError(''); setProgress(0); setDeep(false); setEvals(loadReview(id, moves.length + 1)); };
  const review = useMemo(() => evals && reviewGame(moves, evals), [moves, evals]);
  const say = (san) => (simple ? moveInWords(san) : san);
  // Reviewed games feed the training pages, and so do games against the computer. Pasted games only when
  // asked: we can't tell who the player is.
  const [saved, setSaved] = useState(null);
  const record = { id, side, moves, evals, headers, route: share, ...review };
  useEffect(() => { if (review && url) { recordGame(record); saveGame(source); } else if (review && playedHere(moves, side)) setSaved(saveMistakes({ ...record, user: '' })); }, [review]);
  const clocks = useMemo(() => parseClocks(pgn, headers.TimeControl, moves), [pgn, headers, moves]);
  const go = (n) => { setPreview(null); setRetry(null); setTrail(null); setPly(Math.max(0, Math.min(moves.length, n))); };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = { ArrowLeft: ply - 1, ArrowRight: ply + 1, Home: 0, End: moves.length }[e.key];
      if (target === undefined) return;
      e.preventDefault();
      if (trail?.length && e.key === 'ArrowLeft') undo();
      else go(target);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const move = moves[ply - 1];
  const item = review?.items[ply - 1];
  const notes = useMemo(() => (review && ply ? explain(moves, evals, review.items, ply - 1) : null), [review, evals, moves, ply]);
  const orientation = (side === 'black') !== flipped ? 'black' : 'white';

  // Mistakes by the player whose game this is; inaccuracies only if there is nothing worse.
  const lesson = useMemo(() => lessonFor(moves, side), [moves, side]);
  const practice = useMemo(() => {
    if (!review) return [];
    const mine = review.items.map((x, i) => ({ ...x, i })).filter((x) => isBad(x.cls) && moves[x.i].color === side[0]);
    const serious = mine.filter((x) => x.cls !== 'inaccuracy');
    const all = serious.length ? serious : mine;
    // Beginner mode: only the three that cost the most, in the order they happened.
    return (simple ? all.toSorted((a, b) => b.loss - a.loss).slice(0, 3) : all).map((x) => x.i).sort((a, b) => a - b);
  }, [review, moves, side, simple]);
  const learned = useMemo(() => (review ? takeaways(moves, evals, review.items, practice) : []), [review, practice]);
  const key = !review ? null : simple ? (practice.find((i) => i >= ply) ?? -1) + 1 || null : nextKey(review.items, ply);
  const startRetry = (i) => { go(i); setRetry({ i, status: 'ask' }); };
  const nextPractice = (after) => {
    const i = practice.find((n) => n > after);
    return i === undefined ? null : () => startRetry(i);
  };
  const target = retry && moves[retry.i];
  const answer = useMemo(() => (retry ? explain(moves, evals, review.items, retry.i).best : null), [retry?.i, moves, evals, review]);

  function attempt(uci) {
    const chessNow = new Chess(target.before);
    const pending = { i: retry.i, status: 'checking', san: '', fen: target.before };
    try {
      pending.fen = chessNow.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).after;
    } catch {
      return false;
    }
    setRetry(pending);
    // Ignore the verdict if the player has moved on in the meantime.
    const settle = (result) => setRetry((r) => (r === pending ? { i: pending.i, ...result } : r));
    judge(target, evals[pending.i], uci).then((r) => settle({ ...r, flash: { to: uci.slice(2, 4), good: r.status === 'best' || r.status === 'good' } }), (e) => settle({ status: 'error', message: e.message }));
    return true;
  }
  const asking = retry?.status === 'ask';

  // ---- Trying moves freely from any position ----
  const base = move ? move.after : moves[0].before;
  const known = (fen) => (fen === base ? evals?.[ply] : extra[fen]);
  const here = trail ? trail.at(-1)?.after ?? base : base;
  const over = isOver(here, known(here));
  const missing = trail && [here, trail.at(-1)?.before].find((fen) => fen && !known(fen));
  useEffect(() => {
    if (!missing) return;
    const ctl = new AbortController();
    setError('');
    evaluatePosition(new Chess(missing), ctl.signal)
      .then((r) => !ctl.signal.aborted && setExtra((x) => ({ ...x, [missing]: r })))
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [missing]);

  // The last tried move, judged exactly like a game move (with the move before it for context).
  const verdict = useMemo(() => {
    const last = trail?.at(-1);
    if (!last || !known(last.before) || !known(last.after)) return null;
    const before = trail.at(-2) ?? move;
    const beforeEval = trail.length > 1 ? known(before.before) : ply > 0 ? evals[ply - 1] : null;
    const list = beforeEval ? [before, last] : [last];
    const scores = [...(beforeEval ? [beforeEval] : []), known(last.before), known(last.after)];
    const { items } = reviewGame(list, scores);
    return { item: items.at(-1), notes: explain(list, scores, items, list.length - 1) };
  }, [trail, extra, evals, ply]);

  function tryMove(uci) {
    if (over) return false;
    const board = new Chess(here);
    let m;
    try {
      m = board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    } catch {
      return false;
    }
    if (!trail?.length && m.lan === moves[ply]?.lan) go(ply + 1); // simply the next move of the game
    else { setPreview(null); setTrail([...(trail ?? []), m]); }
    return true;
  }
  const undo = () => { setPreview(null); setTrail(trail.slice(0, -1)); };
  const free = !!review && !retry && !preview;
  const playable = asking ? target.before : free && !over ? here : null; // the position a move can be made in

  const own = !preview && trail?.at(-1);
  const shown = preview ?? (own || move);
  const mark = preview ? null : own ? verdict?.item : item; // rating shown on the board
  const tint = mark ? COLORS[mark.cls] : '#e8b84a';

  // Sound for each new position, but not for the one the page opens on.
  const heard = useRef(null);
  const position = retry ? retry.fen ?? target.before : shown ? shown.fen ?? shown.after : moves[0].before;
  useEffect(() => {
    if (heard.current && heard.current !== position && shown && !retry) playMove(shown.san ?? shown.label);
    heard.current = position;
  }, [position]);
  const arrows = !retry && !preview && !trail && item && !item.isBest && item.cls !== 'book'
    ? [item.best] : [];
  const top = orientation === 'white' ? 'b' : 'w';
  const score = (trail ? known(here) : evals?.[ply])?.score;

  return (
    <main className="review">
      <h1 className="unseen">{named('White')} against {named('Black')}</h1>
      <section className="boardcol">
        <p className="back"><Back to="#/">All games</Back> <small>{openingName(pgn)}</small></p>
        <Player color={top} headers={headers} review={review} />
        <div className="boardrow">
          <EvalBar score={score} orientation={orientation} />
          <Board id="review" fen={position} orientation={orientation} playable={playable} onMove={retry ? attempt : tryMove}
            arrows={arrows} flash={retry?.flash} last={retry ? null : shown} tint={tint} badge={retry ? null : mark?.cls} />
        </div>
        <Player color={top === 'w' ? 'b' : 'w'} headers={headers} review={review} />
        {preview && (
          <p className="previewing">Viewing an engine line <button onClick={() => setPreview(null)}>{trail ? 'Back to your line' : 'Back to the game'}</button></p>
        )}
        <nav className="controls" aria-label="Move navigation">
          <button onClick={() => go(0)} aria-label="First position"><ChevronFirst /></button>
          <button onClick={() => go(ply - 1)} aria-label="Previous move"><ChevronLeft /></button>
          <button onClick={() => go(ply + 1)} aria-label="Next move"><ChevronRight /></button>
          <button onClick={() => go(moves.length)} aria-label="Last position"><ChevronLast /></button>
          <button onClick={() => setFlipped(!flipped)}>Flip</button>
        </nav>
      </section>

      <section className="panel">
        {error && !trail && <p className="error" role="alert">{error}</p>}
        {error && !review && (
          <div className="actions">
            <button className="primary" onClick={() => { setError(''); setProgress(0); setTries(tries + 1); }}>Try again</button>
            {deep && <button onClick={stopDeep}>Use the normal analysis</button>}
          </div>
        )}
        {!review && !error && (
          <div className="card">
            <label htmlFor="progress">Analysing the game… {Math.round(progress * 100)}%</label>
            <progress id="progress" value={progress} />
            <p className="odds">{deep ? 'A deep analysis can take a few minutes.' : 'This usually takes under a minute.'} You can step through the moves while you wait.</p>
            {deep && <div className="actions"><button onClick={stopDeep}>Stop and use the normal analysis</button></div>}
          </div>
        )}

        {review && retry && (
          <Retry key={retry.i} move={target} retry={retry} best={answer} onTry={attempt}
            onReset={() => setRetry({ i: retry.i, status: 'ask' })} onShow={() => go(retry.i + 1)} onNext={nextPractice(retry.i)} />
        )}
        {review && trail && (
          <Explore fen={here} over={over} trail={trail} score={score} verdict={verdict} error={error} best={known(here)?.lines[0]?.pv[0]} active={preview}
            onMove={tryMove} onUndo={undo} onClose={() => go(ply)} onPick={setPreview} />
        )}
        {review && !retry && !trail && (
          <div className="card coach" aria-live="polite" style={item && { '--tone': COLORS[item.cls] }}>
            {!item ? (
              <>
                <h2>Your review is ready</h2>
                <div className="actions">
                  <button className="primary" onClick={() => go(1)}>Start review</button>
                  {practice.length > 0 && <button onClick={() => startRetry(practice[0])}>Practise {side === 'white' ? 'White' : 'Black'}’s mistakes ({practice.length})</button>}
                </div>
                {!simple && <Overview moves={moves} review={review} headers={headers} />}
                <Takeaways list={learned} moves={moves} side={side} say={say} onPick={(i) => go(i + 1)} />
                <details>
                  <summary>{simple ? 'Accuracy and move ratings' : 'What do these ratings mean?'}</summary>
                  {simple && <Overview moves={moves} review={review} headers={headers} />}
                  <dl className="key">{Object.entries(CLASSES).map(([k, c]) => <div key={k}><dt><Badge cls={k} /> {c.label}</dt><dd>{c.about}</dd></div>)}</dl>
                  {!simple && <p>New to chess? <button onClick={() => saveSettings({ ...settings, simple: true })}>Turn on beginner mode</button></p>}
                </details>
                {clocks && !simple && <Pace moves={moves} items={review.items} clocks={clocks} color={side[0]} />}
                {lesson && <Learn lesson={lesson} />}
                {!url && practice.length > 0 && <button disabled={saved !== null} onClick={() => setSaved(saveMistakes({ ...record, user: '' }))}>{saved === null ? 'Save these mistakes for daily practice' : 'Saved in Train'}</button>}
              </>
            ) : (
              <>
                <h2><Badge cls={item.cls} /> {simple ? capital(say(move.san)) : move.san} {CLASSES[item.cls].phrase}{!simple && <span className="score">{score.text}</span>}</h2>
                {!simple && isBad(item.cls) && <p className="odds">{move.color === 'w' ? 'White' : 'Black'}’s winning chances: {Math.round(item.winBefore)}% → {Math.round(item.winAfter)}%</p>}
                {clocks && <Clock clock={clocks[ply - 1]} bad={isBad(item.cls)} />}
                {isBad(item.cls) && <h3>Why it’s a problem</h3>}
                {notes.played.map((t) => <Text key={t}>{t}</Text>)}
                {notes.idea && <p className="learn">This is about {BASICS.find((b) => b.id === notes.idea).name.toLowerCase()}. <a className="button" href={`#/train/${notes.idea}`}>Learn the idea</a></p>}
                {lesson?.ply === ply && <Learn lesson={lesson} />}
                {notes.continuation && <Line title={isBad(item.cls) ? 'How it can go wrong' : 'What could come next'} steps={notes.continuation} active={preview} onPick={setPreview} />}
                {notes.best && item.cls !== 'book' && (
                  <>
                    <h3>{isBad(item.cls) ? `Better was ${say(notes.best.san)}` : `The engine’s first choice was ${say(notes.best.san)}`}</h3>
                    {notes.best.reasons.map((t) => <Text key={t}>{t}</Text>)}
                    <Line title={`How ${say(notes.best.san)} could continue`} steps={notes.best.steps} active={preview} onPick={setPreview} />
                  </>
                )}
              </>
            )}
            <div className="actions">
              {!item && !evals[0].deep && <button onClick={() => { go(0); setProgress(0); setDeep(true); setEvals(null); }}>Analyse deeper</button>}
              {key !== null && !(simple && !item) && <button className={item ? 'primary' : undefined} onClick={() => go(key)}>{item ? 'Next key moment' : 'Jump to first key moment'}</button>}
              {item && isBad(item.cls) && <button onClick={() => startRetry(ply - 1)}>Try it yourself</button>}
              {item && !over && <button onClick={() => { setPreview(null); setTrail([]); }}>Explore from here</button>}
              {item && (isBad(item.cls) || !over) && <a className="button" href={playRoute(isBad(item.cls) ? move.before : move.after)}>{isBad(item.cls) ? 'Replay from here against the computer' : 'Play on against the computer'}</a>}
              {ply > 0 && practice.includes(ply - 1) && nextPractice(ply - 1) && <button onClick={nextPractice(ply - 1)}>Practise next mistake</button>}
            </div>
          </div>
        )}

        {review && <Graph evals={evals} items={review.items} ply={ply} onPick={go} />}
        <MoveList marked={simple && review ? practice : null} moves={moves} items={review?.items} ply={ply} onPick={go} />
        <div className="actions">
          <Share link={`${share}/${ply}`} />
          {url && <a className="button" href={url} target="_blank" rel="noreferrer">View this game on {SITES[siteOf(url)].name}</a>}
        </div>
      </section>
    </main>
  );
}

// The few things worth remembering from the game, each with its moves and what to do about it.
function Takeaways({ list, moves, side, say, onPick }) {
  const who = side === 'white' ? 'White' : 'Black';
  if (!list.length) return <p>No real mistakes by {who} in this game. Well played!</p>;
  return (
    <>
      <h3>What {who} can learn from this game</h3>
      <ul className="takeaways">
        {list.map(({ theme, lesson, at }) => (
          <li key={theme}>
            <strong>{THEMES[theme].label}{at.length > 1 && ` (${at.length} times)`}</strong>
            <p>{THEMES[theme].tip}</p>
            <div className="line">{at.map((i) => <button key={i} onClick={() => onPick(i)}>Move {moves[i].before.split(' ')[5]}: {say(moves[i].san)}</button>)}</div>
            {lesson && <a className="button" href={`#/train/${lesson}`}>Short lesson: {BASICS.find((b) => b.id === lesson).name.toLowerCase()}</a>}
          </li>
        ))}
      </ul>
    </>
  );
}

// Points from a game to the lesson for its opening.
function Learn({ lesson: { lesson, ply, played, instead } }) {
  return (
    <p className="learn">
      {ply ? `On move ${Math.ceil(ply / 2)} you left the lesson’s line (${lesson.name}): ${played} instead of ${instead}.` : `Your opening: ${lesson.name}.`}{' '}
      <a className="button" href={`#/openings/${lesson.id}`}>Open the lesson</a>
    </p>
  );
}

export function Share({ link }) {
  const [said, setSaid] = useState('');
  async function send() {
    const url = location.href.split('#')[0] + link;
    try {
      // Phones get their own share sheet; elsewhere the link is copied.
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Chess game review', url });
      else {
        await navigator.clipboard.writeText(url);
        setSaid('Link copied. It opens at this move.');
      }
    } catch (e) {
      if (e.name !== 'AbortError') setSaid(`Copy this link: ${url}`);
    }
  }
  useEffect(() => setSaid(''), [link]);
  return <><button onClick={send}>Share this position</button><span className="said" role="status">{said}</span></>;
}

const time = (s) => (s < 10 ? `${s.toFixed(1)}s` : s < 60 ? `${Math.floor(s)}s` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);

function Clock({ clock, bad }) {
  return (
    <p className="odds">
      Played in {time(clock.spent)} with {time(clock.left)} left.
      {bad && clock.pace === 'rushed' && ' There was time to look longer.'}
      {bad && clock.pace === 'trouble' && ' Time pressure probably played a part.'}
    </p>
  );
}

// How the clock and the mistakes went together for one player.
function Pace({ moves, items, clocks, color }) {
  const bad = clocks.filter((_, i) => moves[i].color === color && isBad(items[i].cls));
  const count = (pace) => bad.filter((c) => c.pace === pace).length;
  if (!bad.length) return null;
  return (
    <p>
      {color === 'w' ? 'White' : 'Black'} made {bad.length} weak {bad.length === 1 ? 'move' : 'moves'}: {count('rushed')} played
      quickly with plenty of time left, and {count('trouble')} in time trouble.
    </p>
  );
}

const nextKey = (items, ply) => {
  const i = items.findIndex((x, n) => n >= ply && (isBad(x.cls) || x.cls === 'brilliant' || x.cls === 'great'));
  return i < 0 ? null : i + 1;
};

function Player({ color, headers, review }) {
  const key = color === 'w' ? 'White' : 'Black';
  const elo = headers[`${key}Elo`];
  const accuracy = review?.accuracy[color];
  return (
    <div className="player">
      <i className={`chip ${key.toLowerCase()}`} />
      <strong>{headers[key] && headers[key] !== '?' ? headers[key] : key}</strong>
      {elo && <small>({elo})</small>}
      {accuracy != null && <span className="accuracy"><small>Accuracy</small> {accuracy.toFixed(1)}</span>}
    </div>
  );
}

export function Line({ title, steps, active, onPick }) {
  const { simple } = useSettings();
  return (
  <div className="line">
    <small>{title} (select a move to see it)</small>
    {steps.map((s) => <button key={s.fen} aria-pressed={active?.fen === s.fen} onClick={() => onPick(s)}>{simple ? s.label.replace(/\S+$/, moveInWords) : s.label}</button>)}
  </div>
  );
}

function MoveList({ marked, moves, items, ply, onPick }) {
  const current = useRef(null);
  useEffect(() => {
    // Scroll only the list itself, never the page.
    const el = current.current;
    const box = el?.closest('.moves');
    if (box) box.scrollTop = el.offsetTop - box.clientHeight / 2;
  }, [ply]);
  const rows = [];
  moves.forEach((m, i) => {
    if (m.color === 'w' || !rows.length) rows.push({ n: m.before.split(' ')[5], cells: m.color === 'b' ? [null] : [] });
    rows.at(-1).cells.push(i);
  });
  return (
    <ol className="moves">
      {rows.map((r) => (
        <li key={r.n}>
          <span>{r.n}.</span>
          {r.cells.map((i) => i === null ? <span key="gap">…</span> : (
            <button key={i} ref={i === ply - 1 ? current : null} aria-current={i === ply - 1 || undefined} onClick={() => onPick(i + 1)}>
              {items && (!marked || marked.includes(i)) && <Badge cls={items[i].cls} />} {moves[i].san}
            </button>
          ))}
        </li>
      ))}
    </ol>
  );
}

// White's winning chances over the game. The move list carries the same data for screen readers.
function Graph({ evals, items, ply, onPick }) {
  const last = evals.length - 1;
  const x = (i) => (i / last) * 100;
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    onPick(Math.round(((e.clientX - box.left) / box.width) * last));
  };
  return (
    <div className="graph" onClick={pick} aria-hidden="true" title="White’s winning chances. Click to jump.">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon points={`0,100 ${evals.map((e, i) => `${x(i)},${100 - e.score.win}`).join(' ')} 100,100`} />
        <line x1="0" x2="100" y1="50" y2="50" />
        <line className="now" x1={x(ply)} x2={x(ply)} y1="0" y2="100" />
      </svg>
      {items.map((it, i) => (isBad(it.cls) && it.cls !== 'inaccuracy') || it.cls === 'brilliant' || it.cls === 'great'
        ? <i key={i} style={{ left: `${x(i + 1)}%`, top: `${100 - evals[i + 1].score.win}%`, background: COLORS[it.cls] }} /> : null)}
    </div>
  );
}

// Both players side by side: accuracy, then only the move ratings that occurred.
function Overview({ moves, review, headers }) {
  const count = (cls, color) => review.items.filter((it, i) => it.cls === cls && moves[i].color === color).length;
  const rows = Object.keys(CLASSES).map((c) => [c, count(c, 'w'), count(c, 'b')]).filter(([, w, b]) => w + b);
  const name = (key) => (headers[key] && headers[key] !== '?' ? headers[key] : key);
  return (
    <table className="summary">
      <thead><tr><td /><th scope="col">{name('White')}</th><th scope="col">{name('Black')}</th></tr></thead>
      <tbody>
        <tr className="big"><th scope="row">Accuracy</th><td>{review.accuracy.w?.toFixed(1)}</td><td>{review.accuracy.b?.toFixed(1) ?? '–'}</td></tr>
        {rows.map(([c, w, b]) => (
          <tr key={c} style={{ '--tone': COLORS[c] }}><th scope="row"><Badge cls={c} /> {CLASSES[c].label}</th><td>{w}</td><td>{b}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
