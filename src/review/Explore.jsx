import { useSettings } from '../lib/settings.js';
import Text from '../components/Text.jsx';
import { capital, inWords, moveInWords } from '../lib/words.js';
import { Badge, COLORS } from '../components/ratings.jsx';
import { Line } from './ReviewParts.jsx';
import { MoveInput } from './Retry.jsx';
import { CLASSES, isBad } from '../chess/analysis.js';

// Free play from any position. `verdict` is null until the engine has judged the last move.
export default function Explore({
  fen,
  over,
  trail,
  score,
  verdict,
  error,
  best,
  active,
  onMove,
  onUndo,
  onClose,
  onPick,
}) {
  const { simple } = useSettings();
  const say = (san) => (simple ? moveInWords(san) : san);
  const last = trail.at(-1);
  const side = fen.split(' ')[1] === 'w' ? 'White' : 'Black';
  const item = verdict?.item;
  return (
    <div className="card coach" aria-live="polite" style={item && { '--tone': COLORS[item.cls] }}>
      <h2>
        {item ? (
          <>
            <Badge cls={item.cls} /> {simple ? capital(say(last.san)) : last.san} {CLASSES[item.cls].phrase}
          </>
        ) : last ? (
          `You played ${say(last.san)}`
        ) : (
          'Try your own moves'
        )}
        {score && !simple && <span className="score">{score.text}</span>}
      </h2>
      {!last && <p>Move any piece on the board, for either side, and the engine will tell you what it thinks.</p>}
      {trail.length > 1 && <p className="odds">Your line: {trail.map((m) => say(m.san)).join(simple ? ', ' : ' ')}</p>}
      {error ? <p>{error}</p> : !score ? <p>Checking this position…</p> : null}
      {verdict && (
        <>
          {!simple && isBad(item.cls) && (
            <p className="odds">
              {last.color === 'w' ? 'White' : 'Black'}’s winning chances: {Math.round(item.winBefore)}% →{' '}
              {Math.round(item.winAfter)}%
            </p>
          )}
          {verdict.notes.played.map((t) => (
            <Text key={t}>{t}</Text>
          ))}
          {verdict.notes.continuation && (
            <Line title="The engine’s reply" steps={verdict.notes.continuation} active={active} onPick={onPick} />
          )}
          {verdict.notes.best && item.cls !== 'book' && (
            <p>
              The engine’s first choice was <strong>{say(verdict.notes.best.san)}</strong>.{' '}
              {simple ? inWords(verdict.notes.best.reasons[0]) : verdict.notes.best.reasons[0]}
            </p>
          )}
        </>
      )}
      {over ? <p>The game is over here.</p> : <MoveInput fen={fen} label={`Type a move for ${side}`} onMove={onMove} />}
      <div className="actions">
        {best && <button onClick={() => onMove(best)}>Play the engine’s move</button>}
        {last && <button onClick={onUndo}>Undo</button>}
        <button onClick={onClose}>Back to the game</button>
      </div>
    </div>
  );
}
