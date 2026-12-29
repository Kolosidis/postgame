import { Badge, COLORS, Line } from './Review.jsx';
import { MoveInput } from './Retry.jsx';
import { CLASSES, isBad } from './analysis.js';

// Free play from any position. `verdict` is null until the engine has judged the last move.
export default function Explore({ fen, trail, score, verdict, error, best, active, onMove, onUndo, onClose, onPick }) {
  const last = trail.at(-1);
  const side = fen.split(' ')[1] === 'w' ? 'White' : 'Black';
  const item = verdict?.item;
  return (
    <div className="card coach" aria-live="polite" style={item && { '--tone': COLORS[item.cls] }}>
      <h2>
        {item ? <><Badge cls={item.cls} /> {last.san} {CLASSES[item.cls].phrase}</> : last ? `You played ${last.san}` : 'Try your own moves'}
        {score && <span className="score">{score.text}</span>}
      </h2>
      {!last && <p>Move any piece on the board, for either side, and the engine will tell you what it thinks.</p>}
      {trail.length > 1 && <p className="odds">Your line: {trail.map((m) => m.san).join(' ')}</p>}
      {error ? <p>{error}</p> : !score ? <p>Checking this position…</p> : null}
      {verdict && (
        <>
          {isBad(item.cls) && <p className="odds">{last.color === 'w' ? 'White' : 'Black'}’s winning chances: {Math.round(item.winBefore)}% → {Math.round(item.winAfter)}%</p>}
          {verdict.notes.played.map((t) => <p key={t}>{t}</p>)}
          {verdict.notes.continuation && <Line title="The engine’s reply" steps={verdict.notes.continuation} active={active} onPick={onPick} />}
          {verdict.notes.best && item.cls !== 'book' && <p>The engine’s first choice was <strong>{verdict.notes.best.san}</strong>. {verdict.notes.best.reasons[0]}</p>}
        </>
      )}
      <MoveInput fen={fen} label={`Type a move for ${side}`} onMove={onMove} />
      <div className="actions">
        {best && <button onClick={() => onMove(best)}>Play the engine’s move</button>}
        {last && <button onClick={onUndo}>Undo</button>}
        <button onClick={onClose}>Back to the game</button>
      </div>
    </div>
  );
}
