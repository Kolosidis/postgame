import { useEffect, useMemo, useRef, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { CLASSES, explain, isBad, NAME, parseClocks, reviewGame } from './analysis.js';
import { analyseGame, evaluatePosition } from './engine.js';
import Explore from './Explore.jsx';
import Retry, { judge } from './Retry.jsx';
import { playMove } from './sound.js';
import { loadReview, saveReview } from './store.js';

export const COLORS = {
  brilliant: '#1fb8a6', great: '#5b9bd5', best: '#7fb04f', excellent: '#8fbc5f', good: '#93a68a', book: '#b08d6a',
  forced: '#8b93a3', inaccuracy: '#f0c04a', mistake: '#ee9443', miss: '#ee7b6b', blunder: '#e0483e',
};
export const BOARD = {
  darkSquareStyle: { backgroundColor: 'var(--sq-dark)' },
  lightSquareStyle: { backgroundColor: 'var(--sq-light)' },
  darkSquareNotationStyle: { color: 'var(--sq-light)' },
  lightSquareNotationStyle: { color: 'var(--sq-note)' },
};
export const Badge = ({ cls, ...rest }) => <span className={`badge ${cls}`} title={CLASSES[cls].label} {...rest} style={{ background: COLORS[cls], ...rest.style }}>{CLASSES[cls].icon}</span>;

export default function Review({ chess, pgn, side, url, share, start = 0 }) {
  const moves = useMemo(() => chess.history({ verbose: true }), [chess]);
  const headers = useMemo(() => chess.getHeaders(), [chess]);
  const [ply, setPly] = useState(() => Math.min(start, moves.length)); // number of moves played on the board
  const [preview, setPreview] = useState(null); // a step of an engine line
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] = useState(0);
  const id = url ?? moves[0].before + moves.map((m) => m.lan).join(' ');
  const [evals, setEvals] = useState(() => loadReview(id, moves.length + 1));
  const [retry, setRetry] = useState(null); // { i, status, san?, fen? } while re-solving moves[i]
  const [picked, setPicked] = useState(null); // square tapped while choosing a move
  const [trail, setTrail] = useState(null); // the player's own moves from this position, or null
  const [extra, setExtra] = useState({}); // engine results for positions outside the game, by FEN
  const [error, setError] = useState('');

  useEffect(() => {
    if (evals) return;
    const ctl = new AbortController();
    analyseGame(chess, setProgress, ctl.signal)
      .then((r) => {
        if (ctl.signal.aborted) return;
        saveReview(id, r);
        setEvals(r);
      })
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [chess, id, evals]);

  const review = useMemo(() => evals && reviewGame(moves, evals), [moves, evals]);
  const clocks = useMemo(() => parseClocks(pgn, headers.TimeControl, moves), [pgn, headers, moves]);
  const go = (n) => { setPreview(null); setRetry(null); setPicked(null); setTrail(null); setPly(Math.max(0, Math.min(moves.length, n))); };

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
  const practice = useMemo(() => {
    if (!review) return [];
    const mine = review.items.map((x, i) => ({ ...x, i })).filter((x) => isBad(x.cls) && moves[x.i].color === side[0]);
    const serious = mine.filter((x) => x.cls !== 'inaccuracy');
    return (serious.length ? serious : mine).map((x) => x.i);
  }, [review, moves, side]);
  const startRetry = (i) => { go(i); setRetry({ i, status: 'ask' }); };
  const nextPractice = (after) => {
    const i = practice.find((n) => n > after);
    return i === undefined ? null : () => startRetry(i);
  };
  const target = retry && moves[retry.i];
  const answer = useMemo(() => (retry ? explain(moves, evals, review.items, retry.i).best : null), [retry?.i, moves, evals, review]);

  function attempt(uci) {
    setPicked(null);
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
    judge(target, evals[pending.i], uci).then(settle, (e) => settle({ status: 'error', message: e.message }));
    return true;
  }
  // ponytail: always promotes to a queen on the board, unless the best move promotes to something
  // else. Typing the move (e8=N) covers the rest.
  function drop(from, to) {
    const piece = new Chess(retry ? target.before : here).get(from);
    const best = retry ? review.items[retry.i].best : '';
    const promotes = piece?.type === 'p' && /[18]/.test(to[1]);
    return (retry ? attempt : tryMove)(from + to + (promotes ? (best.startsWith(from + to) && best[4]) || 'q' : ''));
  }
  const asking = retry?.status === 'ask';

  // ---- Trying moves freely from any position ----
  const base = move ? move.after : moves[0].before;
  const known = (fen) => (fen === base ? evals?.[ply] : extra[fen]);
  const here = trail ? trail.at(-1)?.after ?? base : base;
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
    setPicked(null);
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
  const undo = () => { setPreview(null); setPicked(null); setTrail(trail.slice(0, -1)); };
  const free = !!review && !retry && !preview;
  const playable = asking ? target.before : free ? here : null; // the position a move can be made in
  const mine = (square) => !!playable && new Chess(playable).get(square)?.color === playable.split(' ')[1];
  function tap({ square }) {
    if (!playable) return;
    if (mine(square)) setPicked(square === picked ? null : square);
    else if (picked) drop(picked, square);
  }
  const hints = picked && playable ? new Chess(playable).moves({ square: picked, verbose: true }).map((m) => m.to) : [];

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
    ? [{ startSquare: item.best.slice(0, 2), endSquare: item.best.slice(2, 4), color: COLORS.best }] : [];
  // The board library leaves pieces unnamed and puts all 32 in the Tab order. Name them for screen
  // readers and skip them with Tab: typing a move is the keyboard way to play.
  const board = useRef(null);
  useEffect(() => {
    const label = () => board.current.querySelectorAll('[role=button]').forEach((el) => {
      const code = el.querySelector('[data-piece]')?.dataset.piece ?? el.dataset.piece;
      const square = el.closest('[data-square]')?.dataset.square;
      if (!code || !square) return;
      const name = `${code[0] === 'w' ? 'White' : 'Black'} ${NAME[code[1].toLowerCase()]} on ${square}`;
      if (el.ariaLabel !== name) el.ariaLabel = name;
      if (el.tabIndex !== -1) el.tabIndex = -1;
    });
    label();
    const watch = new MutationObserver(label);
    watch.observe(board.current, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  const top = orientation === 'white' ? 'b' : 'w';
  const score = (trail ? known(here) : evals?.[ply])?.score;

  return (
    <main className="review">
      <h1 className="unseen">{headers.White ?? 'White'} against {headers.Black ?? 'Black'}</h1>
      <section className="boardcol">
        <Player color={top} headers={headers} review={review} />
        <div className="boardrow">
          <div className="evalbar" role="img" aria-label={score ? `Evaluation ${score.text}` : 'Evaluation pending'}
            style={{ transform: orientation === 'black' ? 'rotate(180deg)' : undefined }}>
            <div style={{ height: `${score?.win ?? 50}%` }} />
          </div>
          <div className="board" ref={board}>
            <Chessboard options={{
              id: 'review',
              position,
              boardOrientation: orientation,
              allowDragging: !!playable,
              canDragPiece: ({ square }) => mine(square),
              onPieceDrop: ({ sourceSquare, targetSquare }) => !!targetSquare && targetSquare !== sourceSquare && drop(sourceSquare, targetSquare),
              onSquareClick: tap,
              allowDrawingArrows: false,
              arrows,
              animationDurationInMs: 180,
              ...BOARD,
              squareStyles: picked
                ? Object.fromEntries([[picked, { boxShadow: `inset 0 0 0 100px ${COLORS.best}80` }], ...hints.map((s) => [s, { boxShadow: `inset 0 0 0 4px ${COLORS.best}` }])])
                : shown && !retry ? Object.fromEntries([shown.from, shown.to].map((s) => [s, { boxShadow: `inset 0 0 0 100px ${tint}80` }])) : {},
            }} />
            {!retry && mark && <Badge cls={mark.cls} style={corner(shown.to, orientation)} />}
          </div>
        </div>
        <Player color={top === 'w' ? 'b' : 'w'} headers={headers} review={review} />
        {preview && (
          <p className="previewing">Viewing an engine line <button onClick={() => setPreview(null)}>{trail ? 'Back to your line' : 'Back to the game'}</button></p>
        )}
        <nav className="controls" aria-label="Move navigation">
          <button onClick={() => go(0)} aria-label="First position">«</button>
          <button onClick={() => go(ply - 1)} aria-label="Previous move">‹</button>
          <button onClick={() => go(ply + 1)} aria-label="Next move">›</button>
          <button onClick={() => go(moves.length)} aria-label="Last position">»</button>
          <button onClick={() => setFlipped(!flipped)}>Flip</button>
        </nav>
      </section>

      <section className="panel">
        {error && !trail && <p className="error" role="alert">{error}</p>}
        {!review && !error && (
          <div className="card">
            <label htmlFor="progress">Analysing the game… {Math.round(progress * 100)}%</label>
            <progress id="progress" value={progress} />
            <p className="odds">This usually takes under a minute. You can step through the moves while you wait.</p>
          </div>
        )}

        {review && retry && (
          <Retry key={retry.i} move={target} retry={retry} best={answer} onTry={attempt}
            onReset={() => setRetry({ i: retry.i, status: 'ask' })} onShow={() => go(retry.i + 1)} onNext={nextPractice(retry.i)} />
        )}
        {review && trail && (
          <Explore fen={here} trail={trail} score={score} verdict={verdict} error={error} best={known(here)?.lines[0]?.pv[0]} active={preview}
            onMove={tryMove} onUndo={undo} onClose={() => go(ply)} onPick={setPreview} />
        )}
        {review && !retry && !trail && (
          <div className="card coach" aria-live="polite" style={item && { '--tone': COLORS[item.cls] }}>
            {!item ? (
              <>
                <h2>Your review is ready</h2>
                <Overview moves={moves} review={review} headers={headers} />
                {clocks && <Pace moves={moves} items={review.items} clocks={clocks} color={side[0]} />}
                <div className="actions">
                  <button className="primary" onClick={() => go(1)}>Start review</button>
                  {practice.length > 0 && <button onClick={() => startRetry(practice[0])}>Practise {side === 'white' ? 'White' : 'Black'}’s mistakes ({practice.length})</button>}
                </div>
              </>
            ) : (
              <>
                <h2><Badge cls={item.cls} /> {move.san} {CLASSES[item.cls].phrase}<span className="score">{score.text}</span></h2>
                {isBad(item.cls) && <p className="odds">{move.color === 'w' ? 'White' : 'Black'}’s winning chances: {Math.round(item.winBefore)}% → {Math.round(item.winAfter)}%</p>}
                {clocks && <Clock clock={clocks[ply - 1]} bad={isBad(item.cls)} />}
                {isBad(item.cls) && <h3>Why it’s a problem</h3>}
                {notes.played.map((t) => <p key={t}>{t}</p>)}
                {notes.continuation && <Line title={isBad(item.cls) ? 'How it can go wrong' : 'What could come next'} steps={notes.continuation} active={preview} onPick={setPreview} />}
                {notes.best && item.cls !== 'book' && (
                  <>
                    <h3>{isBad(item.cls) ? `Better was ${notes.best.san}` : `The engine’s first choice was ${notes.best.san}`}</h3>
                    {notes.best.reasons.map((t) => <p key={t}>{t}</p>)}
                    <Line title={`How ${notes.best.san} could continue`} steps={notes.best.steps} active={preview} onPick={setPreview} />
                  </>
                )}
              </>
            )}
            <div className="actions">
              {nextKey(review.items, ply) !== null && <button className={item ? 'primary' : undefined} onClick={() => go(nextKey(review.items, ply))}>{item ? 'Next key moment' : 'Jump to first key moment'}</button>}
              {item && isBad(item.cls) && <button onClick={() => startRetry(ply - 1)}>Try it yourself</button>}
              <button onClick={() => { setPreview(null); setTrail([]); }}>Explore from here</button>
              {ply > 0 && practice.includes(ply - 1) && nextPractice(ply - 1) && <button onClick={nextPractice(ply - 1)}>Practise next mistake</button>}
            </div>
          </div>
        )}

        {review && <Graph evals={evals} items={review.items} ply={ply} onPick={go} />}
        <MoveList moves={moves} items={review?.items} ply={ply} onPick={go} />
        <div className="actions">
          <Share link={`${share}/${ply}`} />
          {url && <a href={url} target="_blank" rel="noreferrer">View this game on Chess.com</a>}
        </div>
      </section>
    </main>
  );
}

function Share({ link }) {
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

// Top-right corner of a square, as offsets within the board.
function corner(square, orientation) {
  const file = square.charCodeAt(0) - 97;
  const rank = +square[1] - 1;
  const white = orientation === 'white';
  const x = white ? file : 7 - file;
  const y = white ? 7 - rank : rank;
  return { left: `${Math.min((x + 1) * 12.5, 98)}%`, top: `${Math.max(y * 12.5, 2)}%` };
}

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

export const Line = ({ title, steps, active, onPick }) => (
  <div className="line">
    <small>{title} (select a move to see it)</small>
    {steps.map((s) => <button key={s.fen} aria-pressed={active?.fen === s.fen} onClick={() => onPick(s)}>{s.label}</button>)}
  </div>
);

function MoveList({ moves, items, ply, onPick }) {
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
              {items && <Badge cls={items[i].cls} />} {moves[i].san}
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
