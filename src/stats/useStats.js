import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { reviewGame } from '../chess/analysis.js';
import { dayOf, monthsOf, shift, within } from '../lib/periods.js';
import { hasReview, loadReview } from '../lib/store.js';
import { SERIOUS } from '../lib/train.js';
import { gamesOf, MOST } from '../recap/useRecap.js';

// The games of the last `days` days, newest first: { games, progress, error, again }. `months` are those the player
// has games in. What was read before an error is kept for the next try.
export function useGames(site, user, months, days) {
  const [state, setState] = useState({});
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!months) return;
    const ctl = new AbortController();
    const today = dayOf(new Date());
    const period = [shift(today, 1 - days), today];
    const read = async () => {
      const all = [];
      const wanted = monthsOf(months, period);
      for (const [i, month] of wanted.entries()) {
        setState({ days, progress: i / wanted.length });
        all.push(...(await gamesOf({ site, user }, month, ctl.signal, MOST)));
      }
      return all.filter((g) => within(g, period));
    };
    read().then(
      (games) => !ctl.signal.aborted && setState({ days, games }),
      (err) => !ctl.signal.aborted && setState({ days, error: err.message }),
    );
    return () => ctl.abort();
  }, [site, user, months, days, tries]);
  const again = () => {
    setState({});
    setTries(tries + 1);
  };
  return state.days === days ? { ...state, again } : { progress: 0 };
}

const LATEST = 50; // reviewed games: each takes some time to go through

// The moves of a reviewed game: [{ move, mine, accuracy, serious }].
function movesOf({ game, side }) {
  const chess = new Chess();
  chess.loadPgn(game.pgn);
  const moves = chess.history({ verbose: true });
  const evals = loadReview(game.url, moves.length + 1);
  if (!evals) return [];
  return reviewGame(moves, evals).items.map(({ accuracy, cls }, i) => ({
    move: Math.floor(i / 2) + 1,
    mine: moves[i].color === side[0],
    accuracy,
    serious: SERIOUS.includes(cls),
  }));
}

// The moves of those of the player's games that were reviewed in this browser: { games, moves }, or null at first.
export function useReviewed(views) {
  const [state, setState] = useState({});
  useEffect(() => {
    let left = false;
    const read = async () => {
      const reviewed = views.filter((g) => hasReview(g.game.url)).slice(-LATEST);
      const moves = [];
      for (const view of reviewed) {
        moves.push(...movesOf(view));
        await new Promise((r) => setTimeout(r)); // the page stays quick
        if (left) return;
      }
      setState({ views, games: reviewed.length, moves });
    };
    read();
    return () => {
      left = true;
    };
  }, [views]);
  return state.views === views ? state : null;
}
