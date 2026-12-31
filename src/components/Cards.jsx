import { ArrowRight } from 'lucide-react';
import { CLASSES } from '../chess/analysis.js';
import { BOTS } from '../chess/opponent.js';
import { usePieces } from './pieces.jsx';
import { Badge } from './ratings.jsx';

// Part of a position as a small picture, from the square at the top left to the one at the bottom right.
// `hot` lights up a square, `arrows` is a list of moves, and `flip` shows it from Black’s side.
const FILES = 'abcdefgh';
export function Mini({ fen, from, to, hot, arrows = [], flip }) {
  const pieces = usePieces();
  const files = [...FILES].slice(FILES.indexOf(from[0]), FILES.indexOf(to[0]) + 1);
  const ranks = [8, 7, 6, 5, 4, 3, 2, 1].slice(8 - from[1], 9 - to[1]);
  if (flip) {
    files.reverse();
    ranks.reverse();
  }
  const rows = fen
    .split(' ')[0]
    .split('/')
    .map((r) => r.replace(/\d/g, (n) => '.'.repeat(n)));
  // Also right for squares outside the picture: such an arrow runs out of it.
  const way = flip ? -1 : 1;
  const middle = (square) => [
    (FILES.indexOf(square[0]) - FILES.indexOf(files[0])) * way + 0.5,
    (ranks[0] - square[1]) * way + 0.5,
  ];
  return (
    <span className="mini" aria-hidden="true" style={{ '--files': files.length }}>
      {ranks.flatMap((rank) =>
        files.map((file) => {
          const code = rows[8 - rank][FILES.indexOf(file)];
          const Piece = code !== '.' && pieces[(code < 'a' ? 'w' : 'b') + code.toUpperCase()];
          return (
            <span key={file + rank} className={shade(FILES.indexOf(file) + rank, file + rank === hot)}>
              {Piece && <Piece />}
            </span>
          );
        }),
      )}
      {arrows.length > 0 && (
        <svg className="arrows" viewBox={`0 0 ${files.length} ${ranks.length}`}>
          {arrows.map((a) => (
            <Arrow key={a} start={middle(a.slice(0, 2))} end={middle(a.slice(2, 4))} />
          ))}
        </svg>
      )}
    </span>
  );
}
const shade = (n, hot) => (hot ? 'hot' : n % 2 ? 'dark' : 'light');

function Arrow({ start: [ax, ay], end: [bx, by] }) {
  const length = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / length, (by - ay) / length];
  const at = (back, aside = 0) => `${bx - ux * back - uy * aside} ${by - uy * back + ux * aside}`;
  return (
    <>
      <path d={`M${ax + ux * 0.3} ${ay + uy * 0.3}L${at(0.6)}`} />
      <path className="tip" d={`M${at(0.25)}L${at(0.62, 0.22)}L${at(0.62, -0.22)}Z`} />
    </>
  );
}

// Six big squares with anything on them.
const Six = ({ children }) => (
  <span className="mini six" aria-hidden="true" style={{ '--files': 3 }}>
    {children.map((c, i) => (
      <span key={i} className={shade((i % 3) + (i > 2))}>
        {c}
      </span>
    ))}
  </span>
);

export function BotsArt() {
  const pieces = usePieces();
  const shown = [400, 1000, 1600, 2200, 3000].map((r) => BOTS.find((b) => b.rating === r));
  return (
    <Six>
      {[
        ...shown.map(({ rating, piece }) => {
          const Piece = pieces[`w${piece}`];
          return (
            <span key={rating} className="bot">
              <small>{rating}</small>
              <Piece />
            </span>
          );
        }),
        <b key="more">+{BOTS.length - shown.length}</b>,
      ]}
    </Six>
  );
}
export const MarksArt = () => (
  <Six>
    {['brilliant', 'great', 'best', 'inaccuracy', 'mistake', 'blunder'].map((cls) => (
      <span key={cls} className="mark">
        <Badge cls={cls} />
        <small>{CLASSES[cls].label}</small>
      </span>
    ))}
  </Six>
);
export const RushArt = () => (
  <Six>
    {['best', 'best', 'miss', 'best', 'best'].map((cls, i) => <Badge key={i} cls={cls} />).concat(<b key="t">3:00</b>)}
  </Six>
);
export const SquaresArt = () => (
  <Six>
    {['d5', 'e5', 'f5', 'd4', 'e4', 'f4'].map((s) => (
      <b key={s} className={s === 'e4' ? 'hot' : undefined}>
        {s}
      </b>
    ))}
  </Six>
);

// Links with a small tilted board on them: [address, picture, name, a line about it].
export const Cards = ({ items, slim }) => (
  <ul className={slim ? 'cards slim' : 'cards'}>
    {items.map(([to, art, name, about]) => (
      <li key={to}>
        <a href={to}>
          <span className="art">{art}</span>
          <span className="text">
            <strong>
              {name} <ArrowRight size="1.05em" />
            </strong>
            <span>{about}</span>
          </span>
        </a>
      </li>
    ))}
  </ul>
);
