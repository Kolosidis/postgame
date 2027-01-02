// How somebody plays, measured from the moves of their games alone. The same measure serves the player and the legends
// (scripts/legends.js), so the two can be compared.

import { VALUE } from '../chess/analysis.js';

const worth = (piece) => VALUE[piece.toLowerCase()] ?? 0;
const START = Object.fromEntries(
  [...'abcdefgh'].flatMap((file, i) => [
    [`${file}1`, 'RNBQKBNR'[i]],
    [`${file}2`, 'P'],
    [`${file}7`, 'P'],
    [`${file}8`, 'RNBQKBNR'[i]],
  ]),
);
const BEHIND = 2; // pawns
const FOR = 6; // half-moves in a row: longer than an exchange takes
const SHORTEST = 20; // half-moves

// The moves in a PGN, such as ['e4', 'e5', 'Nf3'], without its headers, clocks and comments.
export const sansOf = (pgn) =>
  pgn
    .slice(pgn.lastIndexOf(']\n') + 1)
    .replace(/\{[^}]*\}/g, ' ')
    .match(/O-O(?:-O)?[+#]?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?/g) ?? [];

export const pieceOf = (san) => (/^[KQRBN]/.test(san) ? san[0] : 'P');

// What each move captures, or ''. A piece that is taken is always the last one that came to its square.
export function capturesIn(sans) {
  const on = { ...START };
  return sans.map((san, i) => {
    if (san.startsWith('O-O')) {
      on[(san.startsWith('O-O-O') ? 'd' : 'f') + (i % 2 ? 8 : 1)] = 'R';
      return '';
    }
    const [, to, promoted] = /([a-h][1-8])(?:=([QRBN]))?[+#]?$/.exec(san);
    const piece = pieceOf(san);
    // En passant: a pawn takes on the square that the pawn beside it has just passed.
    const passed = piece === 'P' && 'd6 d3'.includes(`d${to[1]}`) && sans[i - 1] === to[0] + (to[1] === '6' ? 5 : 4);
    const taken = san.includes('x') ? (passed ? 'P' : (on[to] ?? 'P')) : '';
    on[to] = promoted ?? piece;
    return taken;
  });
}

// Who is ahead after each move, in pawns, seen from the side that moves on the even (0) or odd (1) half-moves.
export function balanceOf(sans, me, taken = capturesIn(sans)) {
  let balance = 0;
  return taken.map((piece, i) => {
    const promoted = /=([QRBN])/.exec(sans[i])?.[1];
    const gain = worth(piece) + (promoted ? worth(promoted) - 1 : 0);
    return (balance += i % 2 === me ? gain : -gain);
  });
}

// The least somebody was ahead in each stretch of moves that is too long for an exchange or a short sacrifice.
export const ROOK = 5;
export const LASTING = 6; // half-moves
export const lastingLead = (balance) =>
  balance.slice(LASTING - 1).map((_, i) => Math.min(...balance.slice(i, i + LASTING)));

// One game from one side: a number for each habit, or null where the game says nothing about it. Draws are left out:
// many of them are agreed early, which hides how somebody plays.
export function habitsOf(sans, side, result) {
  if (sans.length < SHORTEST || result === 'Drew') return null;
  const me = side === 'white' ? 0 : 1;
  const mine = sans.filter((_, i) => i % 2 === me);
  const share = (test) => mine.filter((san) => test.test(san)).length / mine.length;
  const castled = [0, 1].map((who) => sans.find((san, i) => i % 2 === who && san.startsWith('O-O'))?.slice(0, 5));
  const taken = capturesIn(sans);

  let behind = 0;
  let gave = false;
  balanceOf(sans, me, taken).forEach((balance) => {
    behind = balance <= -BEHIND ? behind + 1 : 0;
    gave ||= behind >= FOR;
  });
  const minors = mine.filter((san) => /^[NB]/.test(san));
  return {
    kingPawn: me === 0 ? +(sans[0] === 'e4') : null,
    gives: result === 'Won' ? +gave : null,
    checks: share(/[+#]$/),
    captures: share(/x/),
    length: Math.log(mine.length),
    queensOff: +(taken.slice(0, 40).filter((piece) => piece === 'Q').length >= 2),
    opposite: castled[0] && castled[1] ? +(castled[0].startsWith('O-O-O') !== castled[1].startsWith('O-O-O')) : null,
    pawns: share(/^[a-h]/),
    queen: share(/^Q/),
    knights: minors.length ? minors.filter((san) => san[0] === 'N').length / minors.length : null,
    longBishop: +mine.some((san) => (me ? /^B[bg]7/ : /^B[bg]2/).test(san)),
    castlesEarly: +mine.slice(0, 10).some((san) => san.startsWith('O-O')),
  };
}

// The average of each habit over many games.
export function averageOf(games) {
  const all = games.filter(Boolean);
  return Object.fromEntries(
    Object.keys(all[0] ?? {}).map((habit) => {
      const known = all.map((g) => g[habit]).filter((x) => x !== null);
      return [habit, known.length ? known.reduce((a, b) => a + b, 0) / known.length : null];
    }),
  );
}
