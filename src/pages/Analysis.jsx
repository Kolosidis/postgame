import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { CLASSES, isBad, isOver, legalMove, NAME, reviewGame, suggest } from '../chess/analysis.js';
import Board, { EvalBar } from '../components/Board.jsx';
import Select from '../components/Select.jsx';
import { evaluatePosition } from '../chess/engine.js';
import { castlingFor, EMPTY, ending, place, readFen, standing, START, withField } from '../chess/position.js';
import { Badge, COLORS } from '../components/ratings.jsx';
import { MoveInput } from '../review/Retry.jsx';
import { Line, Share } from '../review/ReviewParts.jsx';
import { usePieces } from '../components/pieces.jsx';
import { playRoute, positionRoute } from '../lib/route.js';
import { useSettings } from '../lib/settings.js';
import { playMove } from '../lib/sound.js';
import { useTitle } from '../lib/title.js';
import Text from '../components/Text.jsx';
import { capital, moveInWords } from '../lib/words.js';

// Kept while the page is open, so a look at another page does not lose the position.
let kept = { start: START, trail: [] };
const fenOf = ({ start, trail }) => trail.at(-1)?.after ?? start;

// Any position: what is the best move, why, and who is better? `text` is a position from a link.
export default function Analysis({ text }) {
  useTitle('Analysis');
  const { simple, deep } = useSettings();
  const [opened] = useState(() => {
    if (!text) return {};
    try {
      const fen = readFen(text);
      if (fen !== fenOf(kept)) kept = { start: fen, trail: [] };
      return {};
    } catch {
      return { error: 'The position in that link could not be read.' };
    }
  });
  const [game, setGame] = useState(kept); // { start, trail: moves played from there }
  const [setup, setSetup] = useState(null); // the position being set up, or null
  const [preview, setPreview] = useState(null); // a step of an engine line
  const [flipped, setFlipped] = useState(() => fenOf(kept).split(' ')[1] === 'b');
  const [evals, setEvals] = useState({}); // engine results by FEN
  const [deeper, setDeeper] = useState(null); // the position to look at for longer
  const [error, setError] = useState(opened.error ?? '');
  const [tries, setTries] = useState(0); // goes up to ask the engine again
  const { start, trail } = game;
  const here = fenOf(game);
  const last = trail.at(-1);
  const say = (san) => (simple ? moveInWords(san) : san);
  const Say = (san) => (simple ? capital(moveInWords(san)) : san);

  const change = (next) => {
    kept = next;
    setPreview(null);
    setError('');
    setGame(next);
  };
  // The address follows the board, so reload and Back find the same position.
  useEffect(() => history.replaceState(history.state, '', here === START ? '#/analysis' : positionRoute(here)), [here]);

  // A quick answer first, then the position before the last move (to rate it), then the longer look.
  const wantsDeep = (deep || deeper === here) && !evals[here]?.deep;
  const task = setup ? null : !evals[here] ? here : last && !evals[last.before] ? last.before : wantsDeep ? here : null;
  const level = task && evals[task] ? 'deep' : 'normal';
  useEffect(() => {
    if (!task) return;
    const ctl = new AbortController();
    evaluatePosition(new Chess(task), ctl.signal, level)
      .then(
        (r) =>
          !ctl.signal.aborted &&
          setEvals((x) => ({ ...x, [task]: { ...r, deep: level === 'deep' || !r.lines.length } })),
      )
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [task, level, tries]);

  const now = evals[here];
  const over = isOver(here, now);
  const best = useMemo(() => (now?.lines.length ? suggest(here, now, last) : null), [here, now, last]);
  const second = now?.lines[1] && { ...now.lines[1], san: new Chess(here).move(now.lines[1].pv[0]).san };
  // The last move, rated like a game move, with the one before it for context when that is known.
  const rating = useMemo(() => {
    if (!last || !now || !evals[last.before]) return null;
    const before = trail.at(-2);
    const list = before && evals[before.before] ? [before, last] : [last];
    return reviewGame(list, [...list.map((m) => evals[m.before]), now]).items.at(-1);
  }, [trail, now, evals]);

  function onMove(uci) {
    const m = !over && legalMove(here, uci);
    if (!m) return false;
    playMove(m.san);
    change({ start, trail: [...trail, m] });
    return true;
  }
  const orientation = flipped ? 'black' : 'white';
  const flip = <button onClick={() => setFlipped(!flipped)}>Flip</button>;

  if (setup)
    return (
      <Setup
        fen={setup}
        onChange={setSetup}
        orientation={orientation}
        flip={flip}
        onCancel={() => setSetup(null)}
        onDone={(fen) => {
          change({ start: fen, trail: [] });
          setSetup(null);
        }}
      />
    );
  return (
    <main className="review lesson">
      <Head />
      <section className="boardcol">
        <div className="boardrow">
          <EvalBar score={now?.score} orientation={orientation} />
          <Board
            id="analysis"
            fen={preview?.fen ?? here}
            orientation={orientation}
            playable={preview || over ? null : here}
            onMove={onMove}
            last={preview ?? last}
            tint={!preview && rating ? COLORS[rating.cls] : undefined}
            badge={preview ? null : rating?.cls}
            arrows={best && !preview ? [now.lines[0].pv[0]] : []}
          />
        </div>
        {preview && (
          <p className="previewing">
            Viewing an engine line <button onClick={() => setPreview(null)}>Back to your position</button>
          </p>
        )}
        <nav className="controls" aria-label="Board">
          <button disabled={!last} onClick={() => change({ start, trail: trail.slice(0, -1) })}>
            Undo
          </button>
          <button
            onClick={() => {
              setPreview(null);
              setSetup(withField(here, 3, '-'));
            }}
          >
            Set up
          </button>
          <button disabled={here === START} onClick={() => change({ start: START, trail: [] })}>
            Reset
          </button>
          {flip}
        </nav>
      </section>
      <section className="panel">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="card coach" aria-live="polite">
          {!now ? (
            <>
              <h2>{error ? 'No answer yet' : 'Looking for the best move…'}</h2>
              {error && (
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => {
                      setError('');
                      setTries(tries + 1);
                    }}
                  >
                    Try again
                  </button>
                </div>
              )}
            </>
          ) : best ? (
            <>
              <h2>
                Best move: {say(best.san)}
                {!simple && <span className="score">{now.score.text}</span>}
              </h2>
              <p>{standing(now.score)}</p>
              {best.reasons.map((t) => (
                <Text key={t}>{t}</Text>
              ))}
              <Line title="How it could continue" steps={best.steps} active={preview} onPick={setPreview} />
              {second && (
                <p className="odds">
                  Second choice: {say(second.san)}
                  {!simple && ` (${second.score.text})`}
                </p>
              )}
              <div className="actions">
                <button className="primary" onClick={() => onMove(now.lines[0].pv[0])}>
                  Play it
                </button>
                {!now.deep && (
                  <button disabled={wantsDeep} onClick={() => setDeeper(here)}>
                    {wantsDeep ? 'Looking deeper…' : 'Look deeper'}
                  </button>
                )}
                <a className="button" href={playRoute(here)}>
                  Play this against a bot
                </a>
              </div>
            </>
          ) : (
            <>
              <h2>Game over</h2>
              <p>{ending(new Chess(here))}</p>
            </>
          )}
        </div>
        {last && (
          <div className="card">
            {rating && (
              <p>
                <Badge cls={rating.cls} /> {Say(last.san)} {CLASSES[rating.cls].phrase}.
                {isBad(rating.cls) && ` Better was ${say(new Chess(last.before).move(rating.best).san)}.`}
              </p>
            )}
            <p className="odds">Moves so far: {trail.map((m) => say(m.san)).join(simple ? ', ' : ' ')}</p>
          </div>
        )}
        <div className="card">
          {best && (
            <MoveInput
              fen={here}
              label={`Type a move for ${here.split(' ')[1] === 'w' ? 'White' : 'Black'}`}
              onMove={onMove}
            />
          )}
          <Paste key={here} fen={here} onDone={(fen) => change({ start: fen, trail: [] })} />
        </div>
        <div className="actions">
          <Share link={positionRoute(here)} />
        </div>
        <p className="odds">
          For finished games, study and practice. Using an engine while you play someone else is cheating.
        </p>
      </section>
    </main>
  );
}

const Head = () => (
  <div className="lessonhead">
    <h1>Analysis</h1>
  </div>
);

// Shows the position as text, to copy or to replace.
function Paste({ fen, onDone }) {
  const [problem, setProblem] = useState('');
  function submit(e) {
    e.preventDefault();
    try {
      onDone(readFen(e.target.elements.fen.value));
    } catch (err) {
      setProblem(err.message);
    }
  }
  return (
    <form className="fen" onSubmit={submit}>
      <label htmlFor="fen">Position as text (FEN)</label>
      <div className="type">
        <input
          id="fen"
          name="fen"
          defaultValue={fen}
          required
          maxLength={120}
          autoComplete="off"
          spellCheck="false"
          onFocus={(e) => e.target.select()}
        />
        <button>Load</button>
      </div>
      {problem && <p role="alert">{problem}</p>}
    </form>
  );
}

const RIGHTS = { K: 'White, king’s side', Q: 'White, queen’s side', k: 'Black, king’s side', q: 'Black, queen’s side' };

function Setup({ fen, onChange, orientation, flip, onDone, onCancel }) {
  const pieces = usePieces();
  const [brush, setBrush] = useState('wP'); // the piece to place; '' removes
  const [, turn, rights] = fen.split(' ');
  const possible = castlingFor(fen);
  let ready = null;
  let problem = '';
  try {
    ready = readFen(fen);
  } catch (e) {
    problem = e.message;
  }
  function edit(from, to) {
    if (!from) {
      const same = new Chess(fen, { skipValidation: true }).get(to);
      const piece = brush && { color: brush[0], type: brush[1].toLowerCase() };
      // The same piece again takes it away.
      onChange(place(fen, to, piece && !(same?.type === piece.type && same.color === piece.color) ? piece : null));
      return;
    }
    const piece = new Chess(fen, { skipValidation: true }).get(from);
    const without = place(fen, from, null);
    onChange(to ? place(without, to, piece) : without); // dropped beside the board: gone
  }
  const allow = (flag, on) =>
    onChange(
      withField(
        fen,
        2,
        Object.keys(RIGHTS)
          .filter((f) => (f === flag ? on : rights.includes(f)))
          .join('') || '-',
      ),
    );
  return (
    <main className="review lesson">
      <Head />
      <section className="boardcol">
        <Board id="setup" fen={fen} orientation={orientation} onEdit={edit} />
        <div className="brushes" role="group" aria-label="Piece to place">
          {['w', 'b'].flatMap((c) =>
            [...'KQRBNP'].map((t) => {
              const Piece = pieces[c + t];
              return (
                <button
                  key={c + t}
                  aria-pressed={brush === c + t}
                  aria-label={`${c === 'w' ? 'White' : 'Black'} ${NAME[t.toLowerCase()]}`}
                  onClick={() => setBrush(c + t)}
                >
                  <Piece />
                </button>
              );
            }),
          )}
        </div>
        <nav className="controls" aria-label="Board">
          <button aria-pressed={!brush} onClick={() => setBrush('')}>
            Eraser
          </button>
          <button onClick={() => onChange(EMPTY)}>Clear</button>
          <button onClick={() => onChange(START)}>Start position</button>
          {flip}
        </nav>
      </section>
      <section className="panel">
        <div className="card">
          <h2>Set up a position</h2>
          <p>
            Pick a piece below the board, then tap the squares it should stand on. Drag a piece to move it, or off the
            board to remove it.
          </p>
          <label className="turn">
            Next to move
            <Select
              label="Next to move"
              options={{ w: 'White', b: 'Black' }}
              value={turn}
              onChange={(v) => onChange(withField(fen, 1, v))}
            />
          </label>
          {possible.length > 0 && (
            <fieldset>
              <legend>Can still castle</legend>
              {possible.map((f) => (
                <label key={f}>
                  <input type="checkbox" checked={rights.includes(f)} onChange={(e) => allow(f, e.target.checked)} />{' '}
                  {RIGHTS[f]}
                </label>
              ))}
            </fieldset>
          )}
          <p role="status">{problem}</p>
          <div className="actions">
            <button className="primary" disabled={!ready} onClick={() => onDone(ready)}>
              Find the best move
            </button>
            <button onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </section>
    </main>
  );
}
