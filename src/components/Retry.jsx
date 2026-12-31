import { useState } from 'react';
import { Chess } from 'chess.js';
import { NAME, SIDE } from '../chess/analysis.js';
import { isSolved } from '../chess/judge.js';
import MoveInput from './MoveInput.jsx';
import Text from './Text.jsx';
import { useSay } from '../lib/say.js';

// A position from a game, to find the better move in. `retry` is how it is going: { status, ... } as `judge` gives it.
// `onHint(square)` is told where the piece to move stands, so the board can show it.
export default function Retry({ move, retry, best, onTry, onReset, onHint, onShow, onNext }) {
  const side = SIDE[move.color];
  const { simple, say, Say } = useSay();
  const [hinted, setHinted] = useState(false);
  const shown = retry.status === 'shown';
  const solved = isSolved(retry);

  const canHint = !solved && !shown && retry.status !== 'checking';
  const from = new Chess(move.before).move(best.san);

  return (
    <div className="card coach" aria-live="polite">
      <h2>{solved ? 'Solved' : shown ? `The answer: ${say(best.san)}` : `Find a better move for ${side}`}</h2>
      {retry.status === 'ask' && (
        <>
          <p>
            In the game {side} played {say(move.san)}. Drag a piece, or tap it and then tap where it should go.
          </p>
          <MoveInput fen={move.before} label="Type a move" onMove={onTry} />
        </>
      )}
      {retry.status === 'checking' && <p>Checking your move…</p>}
      {retry.status === 'error' && <p>{retry.message}</p>}
      {retry.status === 'same' && <p>{Say(retry.san)} is the move from the game. Look for something stronger.</p>}
      {retry.status === 'wrong' && (
        <p>
          {Say(retry.san)} isn’t it.{' '}
          {retry.reply &&
            `The strongest reply is ${say(retry.reply)}${simple ? '' : `, which leaves ${side} with a ${retry.chances}% chance of winning`}.`}
        </p>
      )}
      {retry.status === 'best' && <p>{Say(retry.san)} is the best move.</p>}
      {retry.status === 'good' && (
        <p>
          {Say(retry.san)} works well too. The engine’s first choice was {say(best.san)}.
        </p>
      )}
      {hinted && !solved && !shown && (
        <p>
          <strong>Hint:</strong> look at the {NAME[from.piece]} on {from.from}.
        </p>
      )}
      {(solved || shown) && best.reasons.map((t) => <Text key={t}>{t}</Text>)}
      <div className="actions">
        {['wrong', 'same', 'error'].includes(retry.status) && (
          <button className="primary" onClick={onReset}>
            Try again
          </button>
        )}
        {(solved || shown) && onNext && (
          <button className="primary" onClick={onNext}>
            Next mistake
          </button>
        )}
        {canHint && !hinted && (
          <button
            onClick={() => {
              setHinted(true);
              onHint(from.from);
              if (retry.status !== 'ask') onReset(); // back to the position the hint is about
            }}
          >
            Give me a hint
          </button>
        )}
        {onShow && <button onClick={onShow}>{solved ? 'See the full explanation' : 'Show the answer'}</button>}
      </div>
    </div>
  );
}
