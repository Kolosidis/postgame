import { useEffect, useMemo, useRef, useState } from 'react';
import { legalMove } from '../chess/analysis.js';
import Board from '../components/Board.jsx';
import { MoveInput } from '../review/Retry.jsx';
import { useSettings } from '../lib/settings.js';
import { playMove } from '../lib/sound.js';
import Text from '../components/Text.jsx';
import { solution } from '../lib/train.js';
import { moveInWords } from '../lib/words.js';

// One puzzle: the player finds every move, the app plays the replies. `onAnswer` hears once whether the
// player got it right without a wrong move. `children` appear when it is solved.
export default function Puzzle({ puzzle, title, onAnswer, children }) {
  const { simple } = useSettings();
  const { start, moves, last } = useMemo(() => solution(puzzle), [puzzle]);
  const [at, setAt] = useState(0); // moves played, replies included
  const [other, setOther] = useState(null); // a checkmate other than the expected one
  const [misses, setMisses] = useState(0);
  const [flash, setFlash] = useState(null);
  const step = other ? undefined : moves[at];
  const turn = at % 2 === 0 && !!step;
  const white = start.split(' ')[1] === 'w';
  const answered = useRef(false);
  const answer = (right) => {
    if (!answered.current) {
      answered.current = true;
      onAnswer?.(right);
    }
  };
  useEffect(() => {
    if (at % 2 === 0 || !step) return;
    const t = setTimeout(() => {
      playMove(step.san);
      setAt(at + 1);
    }, 700);
    return () => clearTimeout(t);
  }, [at]);
  function onMove(uci) {
    const m = turn && legalMove(step.before, uci);
    if (!m) return false;
    const mate = m.san.endsWith('#');
    setFlash({ to: m.to, good: m.lan === step.lan || mate });
    if (m.lan !== step.lan && !mate) {
      setMisses(misses + 1);
      answer(false);
      return false;
    }
    playMove(m.san);
    setMisses(0);
    if (m.lan !== step.lan) setOther(m);
    if (mate || at + 1 === moves.length) answer(true);
    setAt(at + 1);
    return true;
  }
  const shown = other ?? moves[at - 1] ?? last;
  return (
    <>
      <section className="boardcol">
        <Board
          id="puzzle"
          fen={shown?.after ?? start}
          orientation={white ? 'white' : 'black'}
          playable={turn ? step.before : null}
          onMove={onMove}
          last={shown}
          flash={flash}
          arrows={turn && misses > 1 ? [step.lan] : []}
        />
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          <h2>
            {step ? (puzzle.ask ? 'Your turn' : `Find the best move for ${white ? 'White' : 'Black'}`) : 'Solved'}{' '}
            <small>{title}</small>
          </h2>
          {!step ? (
            puzzle.text && <Text>{puzzle.text}</Text>
          ) : misses ? (
            <p>
              {puzzle.ask ? 'Not that one.' : 'There is something better.'}{' '}
              {misses === 1
                ? `Hint: move the piece on ${step.from}.`
                : `Play ${simple ? moveInWords(step.san) : step.san}, shown by the arrow.`}
            </p>
          ) : (
            <p>{at ? 'Right. Now finish it.' : (puzzle.ask ?? 'Drag a piece, or tap it and then its square.')}</p>
          )}
          {turn && <MoveInput fen={step.before} label="Type a move" onMove={onMove} />}
          {!step && children}
        </div>
      </section>
    </>
  );
}
