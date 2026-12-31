import { ChessBishop, ChessKing, ChessKnight, ChessPawn, ChessQueen, ChessRook } from 'lucide-react';
import { useSettings } from '../lib/settings.js';
import { moveInWords } from '../lib/words.js';

const ICONS = {
  king: ChessKing,
  queen: ChessQueen,
  rook: ChessRook,
  bishop: ChessBishop,
  knight: ChessKnight,
  pawn: ChessPawn,
};

// A move on a button. "2. Nf3" stays as it is, and in beginner mode it is "2. ", a picture of a knight and "to f3".
export default function San({ children: text }) {
  const { simple } = useSettings();
  if (!simple) return text;
  const san = /\S+$/.exec(text)[0];
  const words = moveInWords(san);
  return (
    <>
      {text.slice(0, -san.length)}
      <span className="san" role="img" aria-label={words}>
        {words.split(/(king|queen|rook|bishop|knight|pawn)/).map((part, i) => {
          const Icon = ICONS[part];
          return Icon ? <Icon key={i} /> : part;
        })}
      </span>
    </>
  );
}
