// The computer players. `spread` is how many points of winning chances a move may cost and still be
// likely: a big spread plays almost anything, none always plays the best move.
export const OPPONENTS = [
  {
    id: 'new',
    name: 'First steps',
    about: 'Often leaves pieces unprotected. Good for a first game.',
    depth: 3,
    spread: 30,
  },
  { id: 'easy', name: 'Easy', about: 'Makes clear mistakes for you to find.', depth: 5, spread: 7 },
  { id: 'medium', name: 'Medium', about: 'Sensible moves, with a slip now and then.', depth: 7, spread: 2 },
  { id: 'hard', name: 'Hard', about: 'Rarely gives anything away.', depth: 9, spread: 1 },
  { id: 'full', name: 'Full strength', about: 'Stronger than any human. Good luck.', depth: 16, spread: 0 },
];

// Picks one of the engine's moves for `turn`. Moves that cost more are less likely.
export function choose(lines, turn, spread, random = Math.random) {
  const moves = lines
    .filter(Boolean)
    .map((l) => ({ uci: l.pv[0], win: turn === 'w' ? l.score.win : 100 - l.score.win }));
  if (!spread) return moves[0].uci;
  const top = Math.max(...moves.map((m) => m.win));
  const weights = moves.map((m) => Math.exp((m.win - top) / spread));
  let left = random() * weights.reduce((a, b) => a + b, 0);
  return (moves.find((_, i) => (left -= weights[i]) < 0) ?? moves[0]).uci;
}
