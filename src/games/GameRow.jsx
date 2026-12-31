import { ChevronRight } from 'lucide-react';
import { openingName, viewFrom } from '../lib/chesscom.js';
import { dateText, endDay } from '../lib/periods.js';
import { hasReview } from '../lib/store.js';

export const Result = ({ result }) => (
  <span className={`result ${result}`}>{result === 'Drew' ? 'Drawn' : result}</span>
);

// One game in a list.
export default function GameRow({ game, user, current, onPick }) {
  const { side, foe, result } = viewFrom(game, user);
  const accuracy = game.accuracies?.[side];
  return (
    <li>
      <button aria-current={current || undefined} onClick={() => onPick(game)}>
        <Result result={result} />
        <span className="foe">
          <span>
            <i className={`chip ${side}`} title={`Played ${side}`} /> <span className="unseen">vs </span>
            <strong>{foe.username}</strong> <small>{foe.rating}</small>
          </span>
        </span>
        <span className="opening">{openingName(game.pgn)}</span>
        <small className="played">
          <span className="speed">{game.time_class}</span>, {dateText(endDay(game), 'short')}
          {accuracy !== undefined && <span title="Accuracy from Chess.com"> · {accuracy.toFixed(1)} accuracy</span>}
        </small>
        <span className="go">
          {hasReview(game.url) ? 'Reviewed' : <b>Review</b>} <ChevronRight size="1.1em" />
        </span>
      </button>
    </li>
  );
}
