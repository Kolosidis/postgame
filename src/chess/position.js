// Setting up a position by hand. A position is a FEN: one line of text that describes the board.
import { Chess, validateFen } from 'chess.js';

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const EMPTY = '8/8/8/8/8/8/8/8 w - - 0 1';
const loose = (fen) => new Chess(fen, { skipValidation: true });

// Castling rights that fit the pieces: king and rook still at home.
const HOME = { K: ['e1', 'h1', 'w'], Q: ['e1', 'a1', 'w'], k: ['e8', 'h8', 'b'], q: ['e8', 'a8', 'b'] };
export function castlingFor(fen) {
  const chess = loose(fen);
  const at = (square, type, color) => chess.get(square)?.type === type && chess.get(square).color === color;
  return Object.keys(HOME).filter((f) => at(HOME[f][0], 'k', HOME[f][2]) && at(HOME[f][1], 'r', HOME[f][2]));
}

// Changes one field of a FEN: 1 the side to move, 2 castling, 3 en passant.
export const withField = (fen, n, value) =>
  fen
    .split(' ')
    .map((f, i) => (i === n ? value : i === 3 ? '-' : f))
    .join(' ');

// Puts a piece ({ type, color }, or null to clear) on a square. A second king replaces the first.
export function place(fen, square, piece) {
  const chess = loose(fen);
  chess.remove(square);
  if (piece?.type === 'k') chess.findPiece(piece).forEach((s) => chess.remove(s));
  if (piece) chess.put(piece, square);
  return withField(chess.fen(), 3, '-');
}

// Checks a FEN, filling in missing fields. Returns the full FEN, or throws what is wrong in plain words.
export function readFen(text) {
  const [board, turn = 'w', castling = '-', passant = '-', half = '0', full = '1'] = text.trim().split(/\s+/);
  const count = (re) => (board.match(re) ?? []).length;
  if (!/^[1-8kqrbnp/]+$/i.test(board) || board.split('/').length !== 8)
    throw new Error('That is not a position. A FEN looks like this: 8/8/8/4k3/8/8/4P3/4K3 w - - 0 1');
  if (count(/K/g) !== 1 || count(/k/g) !== 1) throw new Error('Each side needs one king.');
  if (/^[^/]*p|p[^/]*$/i.test(board)) throw new Error('Pawns can’t stand on the first or last row.');
  if (count(/[A-Z]/g) > 16 || count(/[a-z]/g) > 16 || count(/P/g) > 8 || count(/p/g) > 8)
    throw new Error('One side has too many pieces: at most 16, with 8 pawns.');
  let fen = [board, turn, '-', passant, half, full].join(' ');
  if (!validateFen(fen).ok) fen = [board, turn, '-', '-', '0', '1'].join(' ');
  if (!validateFen(fen).ok) throw new Error('That position is not complete. Check that you copied all of it.');
  fen = fen.replace(
    ' - ',
    ` ${
      castlingFor(fen)
        .filter((f) => castling.includes(f))
        .join('') || '-'
    } `,
  );
  const other = turn === 'w' ? 'b' : 'w';
  if (loose(withField(fen, 1, other)).inCheck())
    throw new Error(
      `${other === 'w' ? 'White' : 'Black'} is in check, so it must be ${other === 'w' ? 'White' : 'Black'}’s move.`,
    );
  return fen;
}

// Who is better, in words. Scores are from White's side.
export function standing({ mate, win, cp }) {
  const side = win >= 50 ? 'White' : 'Black';
  const lead = Math.max(win, 100 - win);
  if (mate) return `${side} can force checkmate in ${Math.abs(mate)}.`;
  if (cp === null) return '';
  return lead < 55
    ? 'The position is about equal.'
    : `${side} is ${lead < 65 ? 'slightly better' : lead < 85 ? 'clearly better' : 'winning'}.`;
}
// How a finished game ended.
export function ending(chess) {
  if (chess.isCheckmate()) return `Checkmate. ${chess.turn() === 'w' ? 'Black' : 'White'} wins.`;
  if (chess.isStalemate()) return 'Stalemate: no legal move, and no check. The game is a draw.';
  return chess.isInsufficientMaterial()
    ? 'A draw: neither side has enough pieces left to give checkmate.'
    : 'The game is a draw.';
}

// The last position and move of a game from a chess site.
export function lastPosition(game) {
  const chess = new Chess();
  try {
    chess.loadPgn(game.pgn);
  } catch {
    return { fen: game.fen ?? START }; // Chess.com sends the last position too
  }
  const moves = chess.history({ verbose: true });
  return { fen: chess.fen(), last: moves.at(-1), moves: Math.ceil(moves.length / 2) };
}

// A move as people type it: "nf3", "NXD5", "G1F3" and "0-0" count too. Null if no legal move fits, or more than one.
// What is written exactly goes first, so "bxc3" is the pawn's move if there is one.
export function typedMove(fen, text) {
  const chess = new Chess(fen);
  try {
    const move = chess.move(text.trim());
    // chess.js takes "--" as a pass, and makes a knight when the new piece is left out.
    const unclear = move.san === '--' || (move.promotion && !/[qrbn]\W*$/i.test(text));
    return unclear ? null : move;
  } catch {
    const typed = plain(text);
    const fits = chess.moves({ verbose: true }).filter((m) => [m.san, m.lan].some((name) => plain(name) === typed));
    return fits.length === 1 ? fits[0] : null;
  }
}

// Without capitals, signs and the "x" of a capture, which people leave out.
const plain = (move) =>
  move
    .toLowerCase()
    .replaceAll('0', 'o')
    .replace(/[^a-w1-8]/g, '');
