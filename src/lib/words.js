// Beginner mode: chess notation as words, and short definitions.
import { NAME } from '../chess/analysis.js';

const TOKEN =
  /(?<![\w=])(?:O-O-O|O-O|([KQRBN])[a-h]?[1-8]?(x?)([a-h][1-8])|[a-h](x)([a-h][1-8])(?:=([QRBN]))?|()()([a-h][18])=([QRBN]))([+#]?)/g;

function say(whole, piece, takes, to, pawnTakes, to2, promo2, _a, _b, to3, promo3, end) {
  const square = to ?? to2 ?? to3;
  const promo = promo2 ?? promo3;
  const text = whole.startsWith('O-O-O')
    ? 'castling long'
    : whole.startsWith('O-O')
      ? 'castling short'
      : `${piece ? NAME[piece.toLowerCase()] : 'pawn'} ${takes || pawnTakes ? 'takes on' : 'to'} ${square}${promo ? `, becoming a ${NAME[promo.toLowerCase()]}` : ''}`;
  return text + (end === '#' ? ' (checkmate)' : end === '+' ? ' (check)' : '');
}

// Moves inside a sentence. A bare "e4" stays: there it can be a square as well as a pawn move.
export const inWords = (text) => text.replace(TOKEN, say);
// One move on its own.
export function moveInWords(san) {
  return /^[a-h][1-8][+#]?$/.test(san)
    ? `pawn to ${san.slice(0, 2)}${san.endsWith('#') ? ' (checkmate)' : san.endsWith('+') ? ' (check)' : ''}`
    : inWords(san);
}
export const capital = (text) => text[0].toUpperCase() + text.slice(1);

// Each term as [pattern, meaning].
const TERMS = [
  ['pins|pinning|pinned|pin', 'A pinned piece cannot move without exposing a bigger piece behind it.'],
  ['skewers|skewering|skewer', 'An attack on a big piece that must move, so the piece behind it can be taken.'],
  [
    'uncovers an attack|uncovering an attack',
    'One piece moves out of the way and opens the line of another. Also called a discovered attack.',
  ],
  ['develops|developed|development', 'Bringing knights and bishops from their starting squares into play.'],
  [
    'castles|castle|castling long|castling short',
    'A special move of king and rook together. It hides the king and brings the rook into play.',
  ],
  ['recaptures|exchanges|exchange', 'Trading pieces: one side takes and the other takes back.'],
  ['passed pawn', 'A pawn with no enemy pawns in front of it or on the files beside it, so only pieces can stop it.'],
  ['doubled pawns', 'Two pawns of one side on the same file. They cannot protect each other.'],
  ['isolated pawn', 'A pawn with no friendly pawns on the files beside it, so only pieces can protect it.'],
  ['half-open', 'A file without your own pawns, but with an enemy pawn.'],
  ['[a-h]-file|file', 'One of the eight columns of the board, from a to h.'],
  ['promotes|promotion|becoming a queen', 'A pawn that reaches the last row becomes another piece, usually a queen.'],
  ['material', 'What the pieces are worth: pawn 1, knight and bishop 3, rook 5, queen 9.'],
  ['minor piece', 'A knight or a bishop.'],
  ['by force', 'The opponent has no good way to avoid it.'],
  ['opening theory', 'First moves that strong players have studied and agree on.'],
  ['centre', 'The squares d4, e4, d5 and e5. Pieces there reach the most of the board.'],
  ['stalemate', 'The side to move has no legal move but is not in check. The game is a draw.'],
];
const ANY = new RegExp(`\\b(${TERMS.map(([p]) => p).join('|')})\\b`, 'i');
// Splits a sentence at its first known term: [before, term, after, meaning], or null.
export function findTerm(text) {
  const m = ANY.exec(text);
  if (!m) return null;
  const meaning = TERMS.find(([p]) => new RegExp(`^(${p})$`, 'i').test(m[0]))[1];
  return [text.slice(0, m.index), m[0], text.slice(m.index + m[0].length), meaning];
}
export const percent = (share) => `${Math.round(share * 100)}%`;
// Points as they are written in chess: 7.5 is "7½".
export const halves = (n) => `${Math.floor(n) || (n % 1 ? '' : 0)}${n % 1 ? '½' : ''}`;
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Text as it is compared in a search: without capitals, accents and apostrophes.
export const plain = (text) => text.toLowerCase().replace(/[’']/g, '').normalize('NFD').replace(/\p{M}/gu, '');
