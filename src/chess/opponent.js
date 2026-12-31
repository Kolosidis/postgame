// The bots. Ratings are approximate, on Chess.com's scale: see `strength`.
export const BOTS = [
  { rating: 400, piece: 'P', name: 'First steps', about: 'Often leaves pieces unprotected. Good for a first game.' },
  { rating: 600, piece: 'P', name: 'Easy', about: 'Makes clear mistakes for you to find.' },
  { rating: 800, piece: 'P', name: 'Learner', about: 'Finds simple captures, and still loses pieces.' },
  { rating: 1000, piece: 'N', name: 'Casual', about: 'Knows the basics, and still slips in most games.' },
  { rating: 1200, piece: 'N', name: 'Steady', about: 'Sensible moves, with a slip now and then.' },
  { rating: 1400, piece: 'N', name: 'Careful', about: 'Fewer slips, so you have to look for your chances.' },
  { rating: 1600, piece: 'B', name: 'Club player', about: 'Punishes simple mistakes and makes few of them.' },
  { rating: 1800, piece: 'B', name: 'Sharp', about: 'Rarely gives anything away.' },
  { rating: 2000, piece: 'B', name: 'Strong', about: 'Makes you earn every advantage.' },
  { rating: 2200, piece: 'R', name: 'Expert', about: 'You need a good plan and no slips.' },
  { rating: 2400, piece: 'R', name: 'Master', about: 'Turns a small mistake into a win.' },
  { rating: 3000, piece: 'Q', name: 'Full strength', about: 'Stronger than any human. Good luck.' },
];
// Games saved before the bots had ratings.
const OLD = { new: 400, easy: 700, medium: 1300, hard: 1600, full: 3000 };
export const ratingOf = (level) => OLD[level] ?? (Number.isFinite(level) ? level : null);
export const botOf = (rating) => BOTS.find((b) => b.rating === rating) ?? { rating, name: `Rated ${rating}` };
// Rounded to a hundred: the bots are not more exact than that.
export const toBotRating = (rating) => Math.min(3000, Math.max(200, Math.round(rating / 100) * 100));

// How to play at a rating: { spread } for `choose`, { elo } for the engine's own limit, or {} for its best.
// `spread` is how many points of winning chances a move may cost and still be likely.
// ponytail: approximate, expect to be off by 200 or so. Up to 1600 it is fitted to the accuracy of 2,220 Chess.com
// results. Above that the bots played each other, about 30 games a step, until 200 points gave about 200 points: the
// engine's 2300 plays like the bot of 1600. Its limit ends at 3190, so 2500 to 2800 play alike. Measure again if the
// search depth or the engine changes.
export function strength(rating) {
  if (rating >= 2900) return {};
  if (rating <= 1600) return { spread: Math.exp((1980 - rating) / 870) };
  return { elo: Math.min(3190, rating + 700) };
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
