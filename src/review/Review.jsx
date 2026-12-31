import { useEffect, useMemo, useRef, useState } from 'react';
import { explain, isBad, legalMove, parseClocks, reviewGame } from '../chess/analysis.js';
import Back from '../components/Back.jsx';
import Board, { EvalBar } from '../components/Board.jsx';
import { openingName } from '../lib/chesscom.js';
import Explore from './Explore.jsx';
import { useMoveKeys } from '../lib/keys.js';
import { lessonFor } from '../content/lessons.js';
import { attackIn, takeaways } from '../chess/patterns.js';
import MoveControls from '../components/MoveControls.jsx';
import { COLORS } from '../components/ratings.jsx';
import { SummaryGhost } from '../components/PageGhost.jsx';
import Retry from '../components/Retry.jsx';
import Share from '../components/Share.jsx';
import { useAnalysis, useRetry, useTrail } from './reviewHooks.js';
import { Graph, LearnTab, More, MoveList, MoveNotes, Player, playerName, Ready } from './ReviewParts.jsx';
import { toBotRating } from '../chess/opponent.js';
import { START } from '../chess/position.js';
import { usePlayback } from '../lib/playback.js';
import { playRoute } from '../lib/route.js';
import { useSettings } from '../lib/settings.js';
import { SITES, siteOf } from '../lib/sites.js';
import { playMove } from '../lib/sound.js';
import { playedHere, saveGame } from '../lib/store.js';
import { useTitle } from '../lib/title.js';
import { recordGame, saveMistakes } from '../lib/train.js';
import { capital } from '../lib/words.js';

const PACE = 1200; // ms per move when the game plays by itself

const nextKey = (items, ply) => {
  const i = items.findIndex((x, n) => n >= ply && (isBad(x.cls) || x.cls === 'brilliant' || x.cls === 'great'));
  return i < 0 ? null : i + 1;
};

// The moves worth practising: serious mistakes by the player whose game this is, or inaccuracies if there is
// nothing worse. Beginner mode takes only the three that cost the most, in the order they happened.
function mistakesOf(moves, items, side, simple) {
  const mine = items.map((x, i) => ({ ...x, i })).filter((x) => isBad(x.cls) && moves[x.i].color === side[0]);
  const serious = mine.filter((x) => x.cls !== 'inaccuracy');
  const all = serious.length ? serious : mine;
  return (simple ? all.toSorted((a, b) => b.loss - a.loss).slice(0, 3) : all).map((x) => x.i).sort((a, b) => a - b);
}

export default function Review({ chess, pgn, side, url, source, share, start = 0 }) {
  const { simple, deep: startDeep } = useSettings(); // simple: beginner mode
  const moves = useMemo(() => chess.history({ verbose: true }), [chess]);
  const headers = useMemo(() => chess.getHeaders(), [chess]);
  const title = `${playerName(headers, 'White')} against ${playerName(headers, 'Black')}`;
  useTitle(title);
  const [ply, setPly] = useState(() => Math.min(start, moves.length)); // number of moves played on the board
  const [preview, setPreview] = useState(null); // a step of an engine line
  const [flipped, setFlipped] = useState(false);
  const [tab, setTab] = useState('main'); // main (the move on the board, or the summary before the first), summary, moves or learn

  const id = url ?? moves[0].before + moves.map((m) => m.lan).join(' ');
  const analysis = useAnalysis(chess, id, moves.length + 1, startDeep);
  const { evals } = analysis;
  const review = useMemo(() => evals && reviewGame(moves, evals), [moves, evals]);
  const again = useRetry(moves, evals, review?.items);
  const { retry } = again;
  const own = useTrail(moves, evals, ply);
  const { trail, here, over } = own;
  const show = (n) => {
    setTab((t) => (t === 'summary' ? 'main' : t));
    setPreview(null);
    again.stop();
    own.close();
    setPly(Math.max(0, Math.min(moves.length, n)));
  };
  const playback = usePlayback({
    at: ply,
    count: moves.length,
    show,
    pace: PACE,
    busy: !!(retry || trail || preview) || tab === 'summary',
  });
  const step = (n) => {
    playback.stop();
    show(n);
  };
  // The arrows keep the open tab; everything else that leads to a move shows what there is to say about it.
  const go = (n) => {
    step(n);
    setTab('main');
  };
  const undo = () => {
    setPreview(null);
    own.undo();
  };
  useMoveKeys(ply, moves.length, (n, key) => (trail?.length && key === 'ArrowLeft' ? undo() : step(n)));

  // Reviewed games feed the training pages, and so do games against bots. Pasted games only when
  // asked: we can't tell who the player is.
  const [saved, setSaved] = useState(false);
  const [hint, setHint] = useState(null); // { i, square } of the piece to move, for the mistake being practised
  const record = { id, side, moves, evals, headers, route: share, ...review };
  const keepMistakes = () => {
    saveMistakes({ ...record, user: '' });
    setSaved(true);
  };
  useEffect(() => {
    if (!review) return;
    if (url) {
      recordGame(record);
      saveGame(source);
    } else if (playedHere(moves, side)) {
      // Whole games only: a few moves, or another try at one position, would bend the charts.
      if (moves.length >= 20 && moves[0].before === START) recordGame({ ...record, user: '' });
      keepMistakes();
    }
  }, [review]);

  const move = moves[ply - 1];
  const item = review?.items[ply - 1];
  // Playing on from here: the player keeps their side, and the bot takes over at the opponent's rating. The player's
  // own weak move is taken back first.
  const redo = !!item && isBad(item.cls) && move?.color === side[0];
  const rival = headers[side === 'white' ? 'BlackElo' : 'WhiteElo'];
  const botRoute =
    move && playRoute(redo ? move.before : move.after, side, +rival > 0 ? toBotRating(+rival) : undefined);
  const notes = useMemo(
    () => (review && ply ? explain(moves, evals, review.items, ply - 1) : null),
    [review, evals, moves, ply],
  );
  const clocks = useMemo(() => parseClocks(pgn, headers.TimeControl, moves), [pgn, headers, moves]);
  const lesson = useMemo(() => lessonFor(moves, side), [moves, side]);
  const attack = useMemo(() => attackIn(moves), [moves]);
  const practice = useMemo(
    () => (review ? mistakesOf(moves, review.items, side, simple) : []),
    [review, moves, side, simple],
  );
  const learned = useMemo(
    () => (review ? takeaways(moves, evals, review.items, practice) : []),
    [review, evals, moves, practice],
  );
  const key = !review ? null : simple ? (practice.find((i) => i >= ply) ?? -1) + 1 || null : nextKey(review.items, ply);
  const practise = (i) => {
    setHint(null);
    go(i);
    again.ask(i);
  };
  const nextPractice = (after) => {
    const i = practice.find((n) => n > after);
    return i === undefined ? null : () => practise(i);
  };

  function tryMove(uci) {
    const m = !over && legalMove(here, uci);
    if (!m) return false;
    if (!trail?.length && m.lan === moves[ply]?.lan)
      go(ply + 1); // simply the next move of the game
    else {
      setPreview(null);
      own.add(m);
    }
    return true;
  }

  // What the board shows: a retry, a step of an engine line, the player's own move, or the game.
  const orientation = (side === 'black') !== flipped ? 'black' : 'white';
  const shown = preview ?? own.last ?? move;
  const noted = tab === 'main' && !!item; // the move is explained, not the whole game
  const whole = !item || tab === 'summary'; // what can be done with the whole game belongs here
  const better = noted && !!preview && preview === notes?.best?.steps[0]; // chosen on its card, which also leads back
  const mark = better ? { cls: 'best' } : preview ? null : own.last ? own.verdict?.item : item; // rating shown on the board
  const position = retry ? (retry.fen ?? again.target.before) : shown ? (shown.fen ?? shown.after) : moves[0].before;
  const asking = retry?.status === 'ask';
  const hinted = asking && hint?.i === retry.i ? hint.square : null;
  const free = !!review && !retry && !preview;
  const playable = asking ? again.target.before : free && !over ? here : null; // the position a move can be made in
  const arrows = !retry && !preview && !trail && item && !item.isBest && item.cls !== 'book' ? [item.best] : [];
  const score = own.result?.score;
  const reading = !!review && !retry && !trail;
  const opening = openingName(pgn);
  const list = { marked: simple && review ? practice : null, moves, items: review?.items, ply, onPick: go };
  const strip = <MoveList {...list} strip />;
  const graph = review && <Graph evals={evals} items={review.items} ply={ply} onPick={go} />;
  const links = (
    <>
      <Share link={`${share}/${ply}`} />
      {url && (
        <a className="button" href={url} target="_blank" rel="noreferrer">
          View this game on {SITES[siteOf(url)].name}
        </a>
      )}
    </>
  );

  // Sound for each new position, but not for the one the page opens on.
  const heard = useRef(null);
  useEffect(() => {
    if (heard.current && heard.current !== position && shown && !retry) playMove(shown.san ?? shown.label);
    heard.current = position;
  }, [position]);

  return (
    <main className="review game">
      <h1 className="unseen">{title}</h1>
      <section className="boardcol">
        <div className="back">
          <Back to="#/">All games</Back>
          <Player color="w" headers={headers} review={review} />
          <Player color="b" headers={headers} review={review} />
        </div>
        <div className="boardrow">
          <EvalBar score={score} orientation={orientation} />
          <Board
            id="review"
            fen={position}
            orientation={orientation}
            playable={playable}
            onMove={retry ? again.attempt : tryMove}
            arrows={arrows}
            flash={retry?.flash}
            mark={hinted}
            last={retry ? null : shown}
            tint={mark ? COLORS[mark.cls] : undefined}
            badge={retry ? null : mark?.cls}
          />
        </div>
        {preview && !better && (
          <p className="previewing">
            Viewing an engine line{' '}
            <button onClick={() => setPreview(null)}>{trail ? 'Back to your line' : 'Back to the game'}</button>
          </p>
        )}
        <MoveControls at={ply} count={moves.length} go={step} playback={playback}>
          <button onClick={() => setFlipped(!flipped)}>Flip</button>
        </MoveControls>
      </section>

      <section className={reading ? 'panel level' : 'panel'}>
        {!review && <Analysing {...analysis} />}
        {!review && !analysis.error && <SummaryGhost />}
        {review && retry && (
          <Retry
            key={retry.i}
            move={again.target}
            retry={retry}
            best={again.best}
            onTry={again.attempt}
            onReset={() => again.ask(retry.i)}
            onHint={(square) => setHint({ i: retry.i, square })}
            onShow={() => go(retry.i + 1)}
            onNext={nextPractice(retry.i)}
          />
        )}
        {review && trail && (
          <Explore
            fen={here}
            over={over}
            trail={trail}
            score={score}
            verdict={own.verdict}
            error={own.error}
            best={own.result?.lines[0]?.pv[0]}
            active={preview}
            onMove={tryMove}
            onUndo={undo}
            onClose={() => go(ply)}
            onPick={setPreview}
          />
        )}
        {reading && (
          <div className="fit">
            <div className="tabs">
              {[
                ['main', item ? 'This move' : 'Summary'],
                item && ['summary', 'Summary'],
                ['moves', 'Moves'],
                ['learn', 'Learn'],
              ]
                .filter(Boolean)
                .map(([name, label]) => (
                  <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>
                    {label}
                  </button>
                ))}
              {item && !simple && <strong className="score">{score.text}</strong>}
            </div>
            {(tab === 'main' || tab === 'summary') && (
              <>
                <div key={tab + ply} className="scroll" aria-live={playback.playing ? 'off' : 'polite'}>
                  {noted ? (
                    <MoveNotes
                      move={move}
                      item={item}
                      notes={notes}
                      opening={opening}
                      clock={clocks?.[ply - 1]}
                      lesson={lesson?.ply === ply ? lesson : null}
                      attack={attack?.i === ply - 1 ? attack : null}
                      preview={preview}
                      onPreview={setPreview}
                    />
                  ) : (
                    <Ready
                      moves={moves}
                      review={review}
                      headers={headers}
                      opening={opening}
                      clocks={clocks}
                      side={side}
                      learned={learned}
                      go={go}
                    />
                  )}
                </div>
                {graph}
                {noted && strip}
              </>
            )}
            {tab === 'moves' && <MoveList {...list} />}
            {tab === 'learn' && (
              <div className="scroll">
                <LearnTab moves={moves} review={review} headers={headers} lesson={lesson} attack={attack} />
              </div>
            )}
            <div className="actions">
              {!item && (
                <button className="primary" onClick={() => go(1)}>
                  Start review
                </button>
              )}
              {!item && practice.length > 0 && (
                <button onClick={() => practise(practice[0])}>
                  Practise {capital(side)}’s mistakes ({practice.length})
                </button>
              )}
              {item && key !== null && (
                <button className="primary" onClick={() => go(key)}>
                  Next key moment
                </button>
              )}
              {item && isBad(item.cls) && <button onClick={() => practise(ply - 1)}>Try it yourself</button>}
              <More key={ply}>
                {ply > 0 && practice.includes(ply - 1) && nextPractice(ply - 1) && (
                  <button onClick={nextPractice(ply - 1)}>Practise next mistake</button>
                )}
                {item && !over && (
                  <button
                    onClick={() => {
                      setPreview(null);
                      own.open();
                    }}
                  >
                    Explore from here
                  </button>
                )}
                {item && (redo || !over) && (
                  <a className="button" href={botRoute}>
                    {redo ? 'Replay from here' : 'Play on'} against a bot
                    {+rival > 0 && ` rated about ${toBotRating(+rival)}`}
                  </a>
                )}
                {!item && key !== null && !simple && <button onClick={() => go(key)}>Jump to first key moment</button>}
                {whole && !url && practice.length > 0 && (
                  <button disabled={saved} onClick={keepMistakes}>
                    {saved ? 'Saved in Train' : 'Save these mistakes for daily practice'}
                  </button>
                )}
                {whole && !evals[0].deep && (
                  <button
                    onClick={() => {
                      go(0);
                      analysis.deepen();
                    }}
                  >
                    Analyse deeper
                  </button>
                )}
                {links}
              </More>
            </div>
          </div>
        )}
        {!reading && (
          <>
            {graph}
            {review ? strip : <MoveList {...list} />}
            <div className="actions">{links}</div>
          </>
        )}
      </section>
    </main>
  );
}

// While the engine works on the game, or when it could not.
function Analysing({ error, deep, progress, again, stopDeep }) {
  if (error) {
    return (
      <>
        <p className="error" role="alert">
          {error}
        </p>
        <div className="actions">
          <button className="primary" onClick={again}>
            Try again
          </button>
          {deep && <button onClick={stopDeep}>Use the normal analysis</button>}
        </div>
      </>
    );
  }
  return (
    <div className="card">
      <label htmlFor="progress">Analysing the game… {Math.round(progress * 100)}%</label>
      <progress id="progress" value={progress} />
      <p className="odds">
        {deep ? 'A deep analysis can take a few minutes.' : 'This usually takes under a minute.'} You can step through
        the moves while you wait.
      </p>
      {deep && (
        <div className="actions">
          <button onClick={stopDeep}>Stop and use the normal analysis</button>
        </div>
      )}
    </div>
  );
}
