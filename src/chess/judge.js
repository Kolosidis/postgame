import { Chess } from 'chess.js';
import { moveLoss, toMove } from './analysis.js';
import { evaluatePosition } from './engine.js';

// Checks a tried move against the review. Resolves to { status, san, fen, reply?, chances? }.
export async function judge(move, before, uci) {
  const chess = new Chess(move.before);
  const m = chess.move(toMove(uci));
  const tried = { san: m.san, fen: m.after };
  if (uci === before.lines[0].pv[0] || chess.isCheckmate()) return { ...tried, status: 'best' };
  if (m.san === move.san) return { ...tried, status: 'same' };
  const after = await evaluatePosition(chess);
  if (moveLoss(move.color, before.score, after.score) <= 5) return { ...tried, status: 'good' };
  const reply = after.lines[0] && new Chess(m.after).move(after.lines[0].pv[0]).san;
  const win = after.score.win;
  return { ...tried, status: 'wrong', reply, chances: Math.round(move.color === 'w' ? win : 100 - win) };
}

// Is the exercise solved with that result?
export const isSolved = ({ status }) => status === 'best' || status === 'good';
