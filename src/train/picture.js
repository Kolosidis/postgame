// The small board beside a lesson: the part of its position where the idea happens.
import { openPosition } from '../lib/train.js';

const FILES = 'abcdefgh';
const SIZE = 4; // squares along each side, more when the idea needs them
const REACH = 2; // how far the picture follows a piece that shows all its moves, at most
const point = (square) => [FILES.indexOf(square[0]), square[1] - 1];
const distance = ([a, b], [c, d]) => Math.max(Math.abs(a - c), Math.abs(b - d));
const limit = (n) => Math.max(0, Math.min(7, n));

// Returns the props of <Mini>. A lesson can name its own `picture`; else it is the first step with an arrow.
// An endgame has one position and no arrows: its picture shows every piece.
export function pictureOf({ steps, fen, picture }) {
  const step = picture ?? steps?.find((s) => s.arrows) ?? { fen };
  const board = openPosition(step.fen);
  const pieces = board
    .board()
    .flat()
    .filter(Boolean)
    .map((p) => point(p.square));
  const all = step.arrows ?? [];
  const start = all[0]?.slice(0, 2);
  const fan = all.length > 2 && all.every((a) => a.startsWith(start)); // everywhere a piece can go
  const arrows = fan ? all : all.slice(0, 1);
  const reach = Math.min(REACH, ...arrows.map((a) => distance(point(a.slice(0, 2)), point(a.slice(2, 4)))));
  const shown = fan
    ? [-reach, reach].map((n) => point(start).map((x) => limit(x + n)))
    : arrows.length
      ? [point(start), point(arrows[0].slice(2, 4))]
      : pieces;
  const [left, low] = [0, 1].map((i) => Math.min(...shown.map((p) => p[i])));
  const [right, high] = [0, 1].map((i) => Math.max(...shown.map((p) => p[i])));
  const size = Math.max(SIZE, right - left + 1, high - low + 1);

  // Of all the places where the idea fits, the one with the most pieces around it.
  let best = null;
  for (let x = Math.max(0, right - size + 1); x <= Math.min(left, 8 - size); x++)
    for (let y = Math.max(0, high - size + 1); y <= Math.min(low, 8 - size); y++) {
      const count = pieces.filter(([a, b]) => a >= x && a < x + size && b >= y && b < y + size).length;
      if (!best || count > best.count) best = { x, y, count };
    }
  return {
    fen: board.fen(),
    from: FILES[best.x] + (best.y + size),
    to: FILES[best.x + size - 1] + (best.y + 1),
    hot: fan ? undefined : arrows[0]?.slice(2, 4),
    arrows,
  };
}
