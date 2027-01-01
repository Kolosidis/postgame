import { START } from './position.js';
const LEAST = 10; // moves by each player: shorter games say too little
const toFifty = (rating) => Math.round(rating / 50) * 50; // it is not more exact than that

// About which rating a player played like in one game, or null when that can't be told. It starts at the average
// rating of both players, and moves by how unusual the accuracy is at that level in a game of this length: 250 points
// for a score that one game in six reaches.
// ponytail: fitted to 11,000 Lichess results rated 600 to 2800. The usual accuracy is raised by 2 points for this
// app's engine, measured on 94 results from both sites. Measure again if the search depth or `reviewGame` changes.
export function playedLike(color, { accuracy, headers, moves }) {
  const level = (+headers.WhiteElo + +headers.BlackElo) / 2;
  const count = Math.floor(moves.length / 2);
  if (!(level > 0) || count < LEAST || moves[0].before !== START) return null;
  const above = (level - 1500) / 1000;
  const usual = 70.9 + 7.35 * above;
  const swing = (10 + 60 / count) * (1 - 0.2 * above); // strong players are steadier
  const rating = level + (250 * (accuracy[color] - usual)) / swing;
  return Math.max(100, toFifty(rating));
}

// The average over the last 20 of these games that have such a rating, or null when they are too few to say.
export function usualLevel(games) {
  const levels = games
    .map((g) => g.like)
    .filter(Boolean)
    .slice(-20);
  if (levels.length < 5) return null;
  return { games: levels.length, rating: toFifty(levels.reduce((a, b) => a + b) / levels.length) };
}
