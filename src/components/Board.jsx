import { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { NAME, SIDE } from '../chess/analysis.js';
import { usePieces } from './pieces.jsx';
import { Badge, COLORS } from './ratings.jsx';
import { useSettings } from '../lib/settings.js';

// Where a piece can go: a dot on empty squares, a ring around a piece it can take.
const DOT = { background: 'radial-gradient(circle, #0b3324a8 21%, transparent 23%)' };
const RING = { background: 'radial-gradient(circle, transparent 62%, #0b3324a8 64%)' };
const ARROW = '#ffb01f';
const HINT = '#ffd15cb0';

const LOOK = {
  darkSquareStyle: { backgroundColor: 'var(--sq-dark)' },
  lightSquareStyle: { backgroundColor: 'var(--sq-light)' },
  darkSquareNotationStyle: { color: 'var(--sq-light)' },
  lightSquareNotationStyle: { color: 'var(--sq-note)' },
};

// The square a dragged piece is let go on, or null beside the board. The library names the square it last drew the
// piece on (`drawn`), which is the one before when the piece is let go quickly. With the keyboard that one is right.
function releasedOn(board, drawn) {
  const e = window.event; // the library doesn't pass on the event that ended the drag
  if (e?.type !== 'pointerup') return drawn;
  const under = document.elementsFromPoint(e.clientX, e.clientY);
  return under.find((el) => el.dataset.square && board.contains(el))?.dataset.square ?? null;
}

// The one chessboard of the app. `playable` is the position a move can be made in (null: look only)
// and `onMove` gets the move as UCI ("e2e4"). `last` highlights a move, `badge` rates it.
// `flash` ({ to, good }, a new object each time) lights a square up green or red for a moment.
// `mark` is a square to point out: the piece a hint is about.
// With `onEdit(from, to)` pieces go anywhere instead: `from` is null for a tap, `to` null beside the board.
export default function Board({
  id,
  fen,
  orientation = 'white',
  playable = null,
  onMove,
  arrows = [],
  last,
  tint = '#ffd15c',
  badge,
  flash,
  mark,
  onEdit,
}) {
  const [picked, setPicked] = useState(null); // square tapped, or dragged from, while choosing a move
  const [promoting, setPromoting] = useState(''); // a pawn move ('e7e8') that waits for its new piece
  useEffect(() => {
    setPicked(null);
    setPromoting('');
  }, [fen, playable]);

  // The board library leaves pieces unnamed and puts all 32 in the Tab order. Name them for screen
  // readers and skip them with Tab: typing a move is the keyboard way to play.
  const box = useRef(null);
  useEffect(() => {
    const label = () =>
      box.current.querySelectorAll('[role=button]').forEach((el) => {
        const code = el.querySelector('[data-piece]')?.dataset.piece ?? el.dataset.piece;
        const square = el.closest('[data-square]')?.dataset.square;
        if (!code || !square) return;
        const name = `${SIDE[code[0]]} ${NAME[code[1].toLowerCase()]} on ${square}`;
        if (el.ariaLabel !== name) el.ariaLabel = name;
        if (el.tabIndex !== -1) el.tabIndex = -1;
      });
    label();
    const watch = new MutationObserver(label);
    watch.observe(box.current, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!flash) return;
    const color = flash.good ? '#3fae5a' : '#d9483b';
    box.current
      .querySelector(`[data-square="${flash.to}"]`)
      ?.animate([{ boxShadow: `inset 0 0 0 100px ${color}` }, { boxShadow: `inset 0 0 0 100px ${color}00` }], {
        duration: 700,
        easing: 'ease-in',
      });
  }, [flash]);

  const mine = (square) => !!playable && new Chess(playable).get(square)?.color === playable.split(' ')[1];
  function drop(from, to) {
    setPicked(null);
    if (!new Chess(playable).moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion))
      return onMove(from + to);
    setPromoting(from + to);
    return false; // the pawn waits on its square
  }
  function tap({ square }) {
    if (onEdit) return onEdit(null, square);
    if (!playable) return;
    if (mine(square)) setPicked(square === picked ? null : square);
    else if (picked) drop(picked, square);
  }
  const hints = picked && playable ? new Chess(playable).moves({ square: picked, verbose: true }) : [];

  return (
    <div className="board" ref={box}>
      <Chessboard
        options={{
          id,
          pieces: usePieces(),
          position: fen,
          boardOrientation: orientation,
          allowDragging: !!playable || !!onEdit,
          canDragPiece: ({ square }) => !!onEdit || mine(square),
          onPieceDrop: ({ sourceSquare, targetSquare: drawn }) => {
            const targetSquare = releasedOn(box.current, drawn);
            if (onEdit) {
              if (sourceSquare !== targetSquare) onEdit(sourceSquare, targetSquare);
              return true;
            }
            if (targetSquare && targetSquare !== sourceSquare) return drop(sourceSquare, targetSquare);
            setPicked(null);
            return false;
          },
          onPieceDrag: ({ square }) => {
            if (mine(square)) setPicked(square);
          },
          onPieceDragCancel: () => setPicked(null),
          onSquareClick: tap,
          allowDrawingArrows: false,
          arrows: arrows.map((a) => ({ startSquare: a.slice(0, 2), endSquare: a.slice(2, 4), color: ARROW })),
          animationDurationInMs: 180,
          showAnimations: !onEdit, // a placed piece is there at once
          ...LOOK,
          squareStyles: picked
            ? Object.fromEntries([
                [picked, { boxShadow: `inset 0 0 0 100px ${COLORS.brilliant}a0` }],
                ...hints.map((m) => [m.to, m.captured ? RING : DOT]),
              ])
            : mark
              ? { [mark]: { boxShadow: `inset 0 0 0 100px ${HINT}` } }
              : last
                ? Object.fromEntries([last.from, last.to].map((s) => [s, { boxShadow: `inset 0 0 0 100px ${tint}80` }]))
                : {},
        }}
      />
      {promoting && playable && (
        <Promotion
          color={playable.split(' ')[1]}
          onPick={(type) => {
            setPromoting('');
            if (type) onMove(promoting + type);
          }}
        />
      )}
      {badge && <Badge cls={badge} style={corner(last.to, orientation)} />}
    </div>
  );
}

// Asks what a pawn becomes. `onPick` gets 'q', 'r', 'b' or 'n', or nothing when cancelled.
function Promotion({ color, onPick }) {
  const pieces = usePieces();
  const box = useRef(null);
  useEffect(() => {
    if (!box.current.open) box.current.showModal();
  }, []);
  return (
    <dialog
      className="promotion"
      ref={box}
      aria-label="Promote the pawn to"
      onCancel={(e) => {
        e.preventDefault();
        onPick();
      }}
      onClick={(e) => {
        if (e.target === box.current) onPick();
      }}
    >
      <div className="brushes">
        {[...'qrbn'].map((type) => {
          const Piece = pieces[color + type.toUpperCase()];
          return (
            <button key={type} aria-label={NAME[type]} onClick={() => onPick(type)}>
              <Piece />
            </button>
          );
        })}
      </div>
    </dialog>
  );
}

// White's share of the winning chances, beside the board, with the number at the end of whoever is ahead.
export function EvalBar({ score, orientation }) {
  const { simple } = useSettings(); // beginner mode hides evaluation numbers
  const ahead = (score?.win ?? 50) >= 50 ? 'white' : 'black';
  return (
    <div
      className={`evalbar ${orientation}`}
      role="img"
      aria-label={score ? `Evaluation ${score.text}` : 'Evaluation pending'}
    >
      <div style={{ height: `${score?.win ?? 50}%` }} />
      {score && !simple && <span className={ahead}>{score.text}</span>}
    </div>
  );
}

// Top-right corner of a square, as offsets within the board.
function corner(square, orientation) {
  const file = square.charCodeAt(0) - 97;
  const rank = +square[1] - 1;
  const white = orientation === 'white';
  const x = white ? file : 7 - file;
  const y = white ? 7 - rank : rank;
  return { left: `${Math.min((x + 1) * 12.5, 98)}%`, top: `${Math.max(y * 12.5, 2)}%` };
}
