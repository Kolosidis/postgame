// The bots. Ratings are approximate, on Chess.com's scale: see `strength`.
export const BOTS = [
  { rating: 400, piece: 'P', name: 'First steps', about: 'Often leaves pieces unprotected. Good for a first game.' },
  { rating: 700, piece: 'P', name: 'Easy', about: 'Makes clear mistakes for you to find.' },
  { rating: 1000, piece: 'N', name: 'Casual', about: 'Knows the basics, and still slips in most games.' },
  { rating: 1300, piece: 'N', name: 'Steady', about: 'Sensible moves, with a slip now and then.' },
  { rating: 1600, piece: 'B', name: 'Club player', about: 'Punishes simple mistakes and makes few of them.' },
  { rating: 1900, piece: 'B', name: 'Sharp', about: 'Rarely gives anything away.' },
  { rating: 2200, piece: 'R', name: 'Expert', about: 'You need a good plan and no slips.' },
  { rating: 3000, piece: 'Q', name: 'Full strength', about: 'Stronger than any human. Good luck.' },
];
// Games saved before the bots had ratings.
const OLD = { new: 400, easy: 700, medium: 1300, hard: 1600, full: 3000 };
export const ratingOf = (level) => OLD[level] ?? (Number.isFinite(level) ? level : null);
export const botOf = (rating) => BOTS.find((b) => b.rating === rating) ?? { rating, name: `Rated ${rating}` };
export const toBotRating = (rating) => Math.min(3000, Math.max(200, Math.round(rating)));

// How to play at a rating: { spread } for `choose`, { elo } for the engine's own limit, or {} for its best.
// `spread` is how many points of winning chances a move may cost and still be likely.
// ponytail: fitted to a few hundred games: the weaker bots' accuracy in their own games against that of 2,220
// Chess.com results, the stronger ones by playing each other. Expect to be off by 200 or so; refit both lines
// if the search depth or the engine changes.
export function strength(rating) {
  if (rating >= 2900) return {};
  if (rating <= 1600) return { spread: Math.exp((1980 - rating) / 870) };
  return { elo: Math.min(3190, Math.round(2540 + (rating - 1600) * 0.78)) };
}

// Picks one of the engine's moves for `turn`. Moves that cost more are less likely.
export function choose(lines, turn, spread, random = Math.random) {
  const moves = lines
    .filter(Boolean)
    .map((l) => ({ uci: l.pv[0], win: turn === 'w' ? l.score.win : 100 - l.score.win }));
  const top = Math.max(...moves.map((m) => m.win));
  const weights = moves.map((m) => Math.exp((m.win - top) / spread));
  let left = random() * weights.reduce((a, b) => a + b, 0);
  return (moves.find((_, i) => (left -= weights[i]) < 0) ?? moves[0]).uci;
}
