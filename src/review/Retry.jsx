import { useState } from 'react';
import { Chess } from 'chess.js';
import { moveLoss, NAME, toMove } from '../chess/analysis.js';
import Text from '../components/Text.jsx';
import { useSettings } from '../lib/settings.js';
import { capital, moveInWords } from '../lib/words.js';
import { evaluatePosition } from '../chess/engine.js';

// Checks a tried move against the review. Resolves to { status, san, fen, reply?, chances? }.
export async function judge(move, before, uci) {
  const chess = new Chess(move.before);
  const m = chess.move(toMove(uci));
  const tried = { san: m.san, fen: m.after };
  if (uci === before.lines[0].pv[0] || chess.isCheckmate()) return { ...tried, status: 'best' };
  if (m.san === move.san) return { ...tried, status: 'same' };
  const after = await evaluatePosition(chess);
  if (moveLoss(move.color, before.score, after.score) <= 5) return { ...tried, status: 'good' };
  const reply = after.lines[0] && new Chess(m.after).move(after.lines[0].pv[0]).san;
  const win = after.score.win;
  return { ...tried, status: 'wrong', reply, chances: Math.round(move.color === 'w' ? win : 100 - win) };
}

// For keyboard users, and for anyone who thinks in notation.
export function MoveInput({ fen, label, onMove }) {
  function submit(e) {
    e.preventDefault();
    const input = e.target.elements.move;
    try {
      const m = new Chess(fen).move(input.value.trim());
      input.value = '';
      onMove(m.from + m.to + (m.promotion ?? ''));
    } catch {
      input.setCustomValidity('That is not a legal move here. Try something like Nf3 or e4.');
      input.reportValidity();
    }
  }
  return (
    <form className="type" onSubmit={submit}>
      <input
        name="move"
        aria-label={label}
        placeholder="Or type it, e.g. Nf3"
        autoComplete="off"
        required
        onInput={(e) => e.target.setCustomValidity('')}
      />
      <button>Try</button>
    </form>
  );
}

// `onHint(square)` is told where the piece to move stands, so the board can show it.
export default function Retry({ move, retry, best, onTry, onReset, onHint, onShow, onNext }) {
  const side = move.color === 'w' ? 'White' : 'Black';
  const { simple } = useSettings();
  const [hinted, setHinted] = useState(false);
  const say = (san) => (simple ? moveInWords(san) : san);
  const Say = (san) => (simple ? capital(moveInWords(san)) : san); // to begin a sentence
  const shown = retry.status === 'shown';
  const solved = retry.status === 'best' || retry.status === 'good';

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
