import { useMemo } from 'react';
import Board from '../components/Board.jsx';
import { lastPosition } from '../chess/position.js';
import { openingName, viewFrom } from '../lib/chesscom.js';
import { Result } from './GameRow.jsx';
import { dateText, endDay } from '../lib/periods.js';
import { SITES, siteOf } from '../lib/sites.js';
import { hasReview } from '../lib/store.js';
import { capital, plural } from '../lib/words.js';

// The chosen game beside the list, where there is room for it.
export default function Preview({ game, user, onOpen }) {
  const { side, foe, result } = viewFrom(game, user);
  const { fen, last, moves } = useMemo(() => lastPosition(game), [game]);
  const accuracy = game.accuracies?.[side];
  return (
    <section className="preview" aria-label="Selected game">
      {/* A new board for each game: the pieces of one must not slide into the next. */}
      <Board key={game.url} id="preview" fen={fen} orientation={side} last={last} />
      <div className="about">
        <Result result={result} />
        <h3>against {foe.username}</h3>
        <small>Rated {foe.rating}</small>
        <p>
          <i className={`chip ${side}`} /> Played {capital(side)}
        </p>
        <p>{openingName(game.pgn)}</p>
        <small>
          <span className="speed">{game.time_class}</span>, {dateText(endDay(game))}
        </small>
        {accuracy !== undefined && <small>{accuracy.toFixed(1)} accuracy on Chess.com</small>}
        {moves > 0 && <small>Final position, after {plural(moves, 'move')}</small>}
      </div>
      <div className="actions">
        <button className="primary" onClick={() => onOpen(game, user)}>
          {hasReview(game.url) ? 'Open the review' : 'Review this game'}
        </button>
        <a className="button" href={game.url} target="_blank" rel="noreferrer">
          Open on {SITES[siteOf(game.url)].name}
        </a>
      </div>
    </section>
  );
}
