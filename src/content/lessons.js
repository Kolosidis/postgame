// Opening lessons. Each move is [SAN, why it is played, squares for arrows ("f3e5")].
// `starts` are the move orders that identify the opening in a real game (matched by position).
import { Chess } from 'chess.js';
import { BLACK } from './black-openings.js';
import { epd } from './book.js';
import { MORE } from './more-openings.js';
import { MORE_VARIATIONS } from './more-variations.js';
import { VARIATIONS } from './variations.js';
import { WHITE } from './white-openings.js';

const FIRST = [
  {
    id: 'italian-game',
    name: 'Italian Game',
    side: 'white',
    group: 'For White',
    level: 'Easy to start',
    suits: 'You like quick development and an early eye on the enemy king.',
    starts: ['e4 e5 Nf3 Nc6 Bc4'],
    moves: [
      ['e4', 'Takes space in the centre and opens the way for the queen and the bishop on f1.'],
      ['e5', 'Black claims an equal share of the centre.'],
      ['Nf3', 'Develops a knight and attacks the pawn on e5.', ['f3e5']],
      ['Nc6', 'Develops a knight and protects the pawn.', ['c6e5']],
      ['Bc4', 'Aims at f7, the weakest point near the black king: only the king protects it.', ['c4f7']],
      ['Bc5', 'Black does the same, looking at f2.', ['c5f2']],
      ['c3', 'Prepares to push a pawn to d4. It also gives the bishop a retreat square on c2.', ['c3d4']],
      ['Nf6', 'Develops and attacks the pawn on e4.', ['f6e4']],
      ['d3', 'Protects e4 and keeps everything solid. The push to d4 can wait.', ['d3e4']],
      ['d6', 'Protects e5 and opens the way for the bishop on c8.', ['d6e5']],
      ['O-O', 'The king is safe and the rook joins the game.'],
      ['O-O', 'Black castles too.'],
      ['Re1', 'Supports e4 and frees f1, so the other knight can travel d2, f1, g3.', ['e1e4', 'd2f1', 'f1g3']],
      ['a6', 'Makes a retreat square on a7 for the bishop.', ['c5a7']],
    ],
    plans: {
      white: 'Bring the knight from b1 to g3 by way of d2 and f1. Play h3 to keep a bishop out of g4, then push d4 when it is well supported.',
      black: 'Drop the bishop back to a7, finish developing, and look for the right moment to push the d-pawn to d5.',
    },
    traps: [
      {
        name: 'The Fried Liver Attack',
        kind: 'Use it',
        moves: [
          ['e4', ''], ['e5', ''], ['Nf3', ''], ['Nc6', ''], ['Bc4', ''],
          ['Nf6', 'Black plays the knight first instead of the bishop.'],
          ['Ng5', 'Knight and bishop both attack f7.', ['g5f7', 'c4f7']],
          ['d5', 'Black blocks the bishop. This is the right reply.'],
          ['exd5', 'White takes the pawn.'],
          ['Nxd5', 'Natural, but a mistake. Moving the knight to a5 to hit the bishop is better.'],
          ['Nxf7', 'White gives up the knight to pull the king out.'],
          ['Kxf7', 'Black takes, because the knight attacks the queen and the rook.'],
          ['Qf3+', 'Check, and a second attacker on the knight on d5. The black king is stuck in the open.', ['f3f7', 'f3d5', 'c4d5']],
        ],
      },
      {
        name: 'The greedy knight',
        kind: 'Avoid it',
        moves: [
          ['e4', ''], ['e5', ''], ['Nf3', ''], ['Nc6', ''], ['Bc4', ''],
          ['Nd4', 'An odd move that invites White to take the pawn on e5.'],
          ['Nxe5', 'Tempting, but it gives Black what they want. Simply taking the knight on d4 is good for White.'],
          ['Qg5', 'Attacks the knight on e5 and the pawn on g2 at once.', ['g5e5', 'g5g2']],
          ['Nxf7', 'It hits the queen and the rook, but this is the losing move. White had to take on f7 with the bishop.'],
          ['Qxg2', 'Now the rook on h1 is attacked.', ['g2h1']],
          ['Rf1', 'Saves the rook.'],
          ['Qxe4+', 'Check.'],
          ['Be2', 'The bishop blocks, and takes away the king’s last square.'],
          ['Nf3#', 'Checkmate. The bishop cannot take the knight because it is pinned to the king.', ['f3e1', 'e4e1']],
        ],
      },
    ],
  },
  {
    id: 'london-system',
    name: 'London System',
    side: 'white',
    group: 'For White',
    level: 'Easy to start',
    suits: 'You want one solid setup that works against almost anything.',
    starts: ['d4 d5 Bf4', 'd4 Nf6 Bf4', 'd4 e6 Bf4', 'd4 g6 Bf4', 'd4 c5 Bf4', 'd4 d6 Bf4', 'd4 d5 Nf3 Nf6 Bf4', 'd4 Nf6 Nf3 e6 Bf4', 'd4 Nf6 Nf3 g6 Bf4', 'd4 d5 Nf3 e6 Bf4', 'd4 Nf6 Nf3 d6 Bf4', 'd4 d5 Nf3 c5 Bf4', 'd4 d5 Nf3 Nc6 Bf4'],
    moves: [
      ['d4', 'Takes the centre. This pawn is already protected by the queen.', ['d1d4']],
      ['d5', 'Black takes an equal share.'],
      ['Bf4', 'The key move of the London. The bishop comes out before e3 would shut it in.', ['c1f4']],
      ['Nf6', 'Develops and controls e4.', ['f6e4']],
      ['e3', 'Supports d4 and opens the way for the other bishop.', ['e3d4']],
      ['c5', 'Black attacks the centre from the side.', ['c5d4']],
      ['c3', 'Holds the centre: if Black takes on d4, a pawn can take back.', ['c3d4']],
      ['Nc6', 'Adds pressure on d4.', ['c6d4']],
      ['Nd2', 'This knight goes to d2, because the c-pawn already uses c3. It also watches e4.', ['d2e4']],
      ['e6', 'Supports d5 and lets the bishop on f8 out.'],
      ['Ngf3', 'Develops and prepares a jump to e5.', ['f3e5']],
      ['Bd6', 'Offers to trade off White’s best bishop.', ['d6f4']],
      ['Bg3', 'Keeps the tension. If Black takes, White takes back with the h-pawn and opens a line for the rook.', ['h2g3', 'h1h7']],
      ['O-O', 'Black castles.'],
      ['Bd3', 'The last piece of the setup. The bishop looks straight at h7.', ['d3h7']],
    ],
    plans: {
      white: 'Put a knight on e5, support it with the f-pawn, and attack on the king’s side. If that is not possible, prepare the push e4.',
      black: 'Play b6 and bring the bishop to b7, or put the queen on b6 to press on b2. Look for the push e5.',
    },
    traps: [
      {
        name: 'The hungry queen',
        kind: 'Use it',
        moves: [
          ['d4', ''], ['d5', ''], ['Bf4', ''],
          ['c5', 'Black attacks the centre at once.'],
          ['e3', ''],
          ['Qb6', 'Attacks the pawn on b2, which the bishop no longer protects.', ['b6b2']],
          ['Nc3', 'White ignores the threat and attacks d5.', ['c3d5']],
          ['Qxb2', 'Black takes the pawn. This is the mistake.'],
          ['Nxd5', 'Now the knight threatens to jump to c7 with check, hitting the king and the rook.', ['d5c7', 'f4c7']],
        ],
      },
    ],
  },
  {
    id: 'queens-gambit',
    name: 'Queen’s Gambit',
    side: 'white',
    group: 'For White',
    level: 'Medium',
    suits: 'You enjoy steady pressure and a clear long-term plan.',
    starts: ['d4 d5 c4', 'd4 e6 c4 d5', 'd4 Nf6 c4 e6 Nc3 d5', 'd4 Nf6 c4 e6 Nf3 d5'],
    moves: [
      ['d4', 'Takes the centre.'],
      ['d5', 'Black takes an equal share.'],
      ['c4', 'Offers a side pawn to pull Black’s d-pawn away from the centre. White can usually win it back.', ['c4d5']],
      ['e6', 'Black declines and supports d5 instead.', ['e6d5']],
      ['Nc3', 'Develops and adds pressure on d5.', ['c3d5']],
      ['Nf6', 'Protects d5 again.', ['f6d5']],
      ['cxd5', 'The Exchange Variation. It settles the centre and gives White an easy plan.'],
      ['exd5', 'Black takes back and frees the bishop on c8.', ['c8g4']],
      ['Bg5', 'Pins the knight on f6 to the queen.', ['g5f6', 'f6d8']],
      ['Be7', 'Breaks the pin.'],
      ['e3', 'Supports d4 and opens the way for the bishop on f1.'],
      ['c6', 'Makes d5 rock solid.', ['c6d5']],
      ['Bd3', 'Takes the best diagonal, before Black’s bishop can use f5.', ['d3f5', 'd3h7']],
      ['Nbd7', 'Develops and supports the other knight.', ['d7f6']],
      ['Qc2', 'Joins the bishop on the line to h7.', ['c2h7']],
      ['O-O', 'Black castles.'],
      ['Nf3', 'Finishes development. White is ready to castle.'],
    ],
    plans: {
      white: 'Push the b-pawn to b4 and b5 to attack c6. When pawns are traded, Black is left with a weak pawn to defend. This is called the minority attack.',
      black: 'Put a rook on e8 and a knight on f8 or e4, and look for play against the white king.',
    },
    traps: [
      {
        name: 'Holding on to the pawn',
        kind: 'Use it',
        moves: [
          ['d4', ''], ['d5', ''], ['c4', ''],
          ['dxc4', 'Black accepts the pawn. That is fine, if Black does not try to keep it.'],
          ['e3', 'Opens the bishop’s way to c4.', ['f1c4']],
          ['b5', 'Black tries to keep the extra pawn. This is the mistake.', ['b5c4']],
          ['a4', 'Attacks the pawn chain at once.', ['a4b5']],
          ['c6', 'Protects b5.'],
          ['axb5', ''],
          ['cxb5', ''],
          ['Qf3', 'The queen attacks the rook on a8 and nothing can protect it well. White wins material.', ['f3a8']],
        ],
      },
      {
        name: 'The Elephant Trap',
        kind: 'Avoid it',
        moves: [
          ['d4', ''], ['d5', ''], ['c4', ''], ['e6', ''], ['Nc3', ''], ['Nf6', ''], ['Bg5', ''],
          ['Nbd7', 'Black seems to forget about the pawn on d5.'],
          ['cxd5', ''],
          ['exd5', ''],
          ['Nxd5', 'White thinks the knight on f6 is pinned. This is the mistake.'],
          ['Nxd5', 'It takes anyway, and gives up the queen.'],
          ['Bxd8', 'White wins the queen…'],
          ['Bb4+', '…but this check can only be blocked by the white queen.', ['b4e1']],
          ['Qd2', 'Forced.'],
          ['Bxd2+', 'Black wins the queen back.'],
          ['Kxd2', ''],
          ['Kxd8', 'Count the pieces: Black is a knight ahead for one pawn.'],
        ],
      },
    ],
  },
  {
    id: 'caro-kann',
    name: 'Caro-Kann Defence',
    side: 'black',
    group: 'For Black, against 1. e4',
    level: 'Easy to start',
    suits: 'You like a solid position with few weaknesses.',
    starts: ['e4 c6'],
    moves: [
      ['e4', 'White takes the centre.'],
      ['c6', 'Prepares d5. If White takes there, a pawn can take back.', ['c6d5']],
      ['d4', 'White builds a full pawn centre.'],
      ['d5', 'Challenges the centre at once.', ['d5e4']],
      ['Nc3', 'Protects e4.', ['c3e4']],
      ['dxe4', 'Trades one centre pawn, so White’s centre is smaller.'],
      ['Nxe4', 'White takes back with the knight.'],
      ['Bf5', 'The point of the opening: the bishop comes out before e6 would shut it in. It also attacks the knight.', ['f5e4']],
      ['Ng3', 'The knight moves away and attacks the bishop.', ['g3f5']],
      ['Bg6', 'The bishop steps back and stays on its good diagonal.'],
      ['h4', 'Threatens to trap the bishop by pushing to h5.', ['h4h5', 'h5g6']],
      ['h6', 'Gives the bishop a safe square on h7. Do not forget this move.', ['g6h7']],
      ['Nf3', 'Develops and looks at e5.', ['f3e5']],
      ['Nd7', 'Keeps the white knight out of e5.', ['d7e5']],
      ['h5', 'Gains space.'],
      ['Bh7', 'The bishop uses the square made for it.'],
      ['Bd3', 'White offers to trade Black’s good bishop.', ['d3h7']],
      ['Bxd3', 'Black accepts.'],
      ['Qxd3', 'White takes back.'],
      ['e6', 'Opens the way for the last bishop. Black has a solid position without weaknesses.', ['f8d6']],
    ],
    plans: {
      white: 'Castle on the queen’s side and use the extra space to attack on the king’s side.',
      black: 'Develop with Nf6 and Be7 or Bd6, castle, and later push c5 to attack White’s centre.',
    },
    traps: [
      {
        name: 'The smothered mate',
        kind: 'Avoid it',
        moves: [
          ['e4', ''], ['c6', ''], ['d4', ''], ['d5', ''], ['Nc3', ''], ['dxe4', ''], ['Nxe4', ''],
          ['Nd7', 'A good move, but it takes a square away from the king.'],
          ['Qe2', 'Looks strange, but the queen now lines up with the black king.', ['e2e8']],
          ['Ngf6', 'The most natural move on the board, and it loses at once. First e6 was needed.'],
          ['Nd6#', 'Checkmate. The pawn on e7 cannot take, because it is pinned to the king by the queen.', ['d6e8', 'e2e7']],
        ],
      },
    ],
  },
  {
    id: 'sicilian-defence',
    name: 'Sicilian Defence',
    side: 'black',
    group: 'For Black, against 1. e4',
    level: 'Harder',
    suits: 'You want active, unbalanced games and don’t mind learning some theory.',
    starts: ['e4 c5'],
    moves: [
      ['e4', 'White takes the centre.'],
      ['c5', 'Controls d4 from the side, instead of copying White.', ['c5d4']],
      ['Nf3', 'Develops and prepares d4.', ['f3d4']],
      ['d6', 'Controls e5, so White cannot push there easily.', ['d6e5']],
      ['d4', 'Opens the centre.'],
      ['cxd4', 'Trades a side pawn for a centre pawn. This is the big idea of the Sicilian.'],
      ['Nxd4', 'White takes back.'],
      ['Nf6', 'Develops and attacks e4.', ['f6e4']],
      ['Nc3', 'Protects e4.', ['c3e4']],
      ['a6', 'The Najdorf Variation. It keeps White’s pieces out of b5 and prepares b5 for Black.', ['a6b5']],
      ['Be2', 'A calm choice. White prepares to castle.'],
      ['e5', 'Takes space and pushes the knight away.', ['e5d4']],
      ['Nb3', 'The knight steps back.'],
      ['Be7', 'Prepares to castle.'],
      ['O-O', 'White castles.'],
      ['O-O', 'Black castles. The pawn on d6 needs care, but Black’s pieces will be active.'],
    ],
    plans: {
      white: 'Control d5 and put a piece there. Pressing on the pawn on d6 is the other target.',
      black: 'Play Be6 and Nbd7, put a rook on the open c-file, and aim for the freeing push d5.',
    },
    traps: [
      {
        name: 'The Siberian Trap',
        kind: 'Use it',
        moves: [
          ['e4', ''], ['c5', ''],
          ['d4', 'White offers a pawn: the Smith-Morra Gambit.'],
          ['cxd4', ''],
          ['c3', ''],
          ['dxc3', 'Black accepts.'],
          ['Nxc3', ''], ['Nc6', ''], ['Nf3', ''], ['e6', ''], ['Bc4', ''],
          ['Qc7', 'The queen looks towards h2.', ['c7h2']],
          ['O-O', ''],
          ['Nf6', ''],
          ['Qe2', 'Natural, but it walks into the idea.'],
          ['Ng4', 'Now queen and knight both look at h2.', ['g4h2', 'c7h2']],
          ['h3', 'White tries to chase the knight away. This is the mistake.'],
          ['Nd4', 'Attacks the queen and removes the defender of h2. If the knight takes, Black plays Qh2 checkmate.', ['d4e2', 'd4f3', 'c7h2']],
        ],
      },
    ],
  },
  {
    id: 'queens-gambit-declined',
    name: 'Queen’s Gambit Declined',
    side: 'black',
    group: 'For Black, against 1. d4',
    level: 'Medium',
    suits: 'You like a classical, dependable answer to the queen’s pawn.',
    starts: ['d4 d5 c4 e6', 'd4 Nf6 c4 e6 Nc3 d5', 'd4 Nf6 c4 e6 Nf3 d5'],
    moves: [
      ['d4', 'White takes the centre.'],
      ['d5', 'Black takes an equal share.'],
      ['c4', 'White attacks d5 from the side.', ['c4d5']],
      ['e6', 'Supports d5. The centre stays strong, but the bishop on c8 has to wait.', ['e6d5']],
      ['Nc3', 'More pressure on d5.', ['c3d5']],
      ['Nf6', 'More support for d5.', ['f6d5']],
      ['Bg5', 'Pins the knight to the queen.', ['g5f6']],
      ['Be7', 'Breaks the pin and prepares to castle.'],
      ['e3', 'White supports the centre.'],
      ['O-O', 'The king is safe.'],
      ['Nf3', 'White develops.'],
      ['h6', 'Asks the bishop what it wants to do.', ['h6g5']],
      ['Bh4', 'It keeps the pressure.'],
      ['b6', 'The solution for the bishop on c8: it will go to b7.', ['c8b7']],
      ['cxd5', 'White settles the centre.'],
      ['Nxd5', 'Takes back and offers trades, which helps the side with less space.', ['e7h4']],
      ['Bxe7', 'White trades bishops.'],
      ['Qxe7', 'The queen takes back and connects with the other pieces.'],
      ['Nxd5', 'Another trade.'],
      ['exd5', 'The bishop on c8 is finally free. Black has solved the main problem of the opening.', ['c8e6', 'c8g4']],
    ],
    plans: {
      white: 'Put a rook on the open c-file and press on the pawns on c7 and d5.',
      black: 'Bring the bishop to e6 or b7, then push c5 to take a bigger share of the centre.',
    },
    traps: [
      {
        name: 'The Elephant Trap',
        kind: 'Use it',
        moves: [
          ['d4', ''], ['d5', ''], ['c4', ''], ['e6', ''], ['Nc3', ''], ['Nf6', ''], ['Bg5', ''],
          ['Nbd7', 'It looks as if the pawn on d5 can be taken for free.'],
          ['cxd5', ''],
          ['exd5', ''],
          ['Nxd5', 'White thinks the knight on f6 is pinned. This is the mistake.'],
          ['Nxd5', 'Take anyway.'],
          ['Bxd8', 'White wins the queen…'],
          ['Bb4+', '…but only the white queen can block this check.', ['b4e1']],
          ['Qd2', 'Forced.'],
          ['Bxd2+', 'Black wins the queen back.'],
          ['Kxd2', ''],
          ['Kxd8', 'Black is a knight ahead for one pawn.'],
        ],
      },
    ],
  },
];

// The first six openings lacked one kind of trap; a variation has it.
const EXTRA = { 'london-system': 'london-kings-indian', 'caro-kann': 'caro-fantasy', 'sicilian-defence': 'sicilian-dragon', 'queens-gambit-declined': 'qgd-lasker' };

export const LESSONS = [
  ...FIRST.map((l) => ({ ...l, variations: VARIATIONS[l.id], traps: EXTRA[l.id] ? [...l.traps, { same: [EXTRA[l.id], 0] }] : l.traps })),
  ...MORE,
  ...WHITE,
  ...BLACK,
].map((l) => ({ ...l, variations: [...l.variations, ...(MORE_VARIATIONS[l.id] ?? [])] }));
const WRITTEN = new Map(LESSONS.flatMap((l) => [l, ...l.variations]).map((l) => [l.id, l]));

// Follows `same` to the lesson that owns the trap. `from` names that lesson, so the page can say so.
function findTrap(t) {
  if (!t.same) return t;
  const owner = WRITTEN.get(t.same[0]);
  return { from: owner.name, ...findTrap(owner.traps[t.same[1]]), ...(t.kind && { kind: t.kind }) };
}

// A variation without a trap of one kind shows the one from its main line.
function trapsOf(lesson, main) {
  const traps = lesson.traps.map(findTrap);
  const missing = main.traps.map((t, i) => findTrap({ same: [main.id, i], kind: t.kind })).filter((t) => !traps.some((x) => x.kind === t.kind));
  return [...traps, ...missing.filter((t, i) => missing.findIndex((x) => x.kind === t.kind) === i)].sort((a, b) => b.kind.localeCompare(a.kind));
}

// Main lines and variations as one list of complete lessons.
export const ALL = LESSONS.flatMap((l) => [
  { ...l, label: 'Main line', family: l.id, traps: trapsOf(l, l) },
  ...l.variations.map((v) => ({
    starts: l.starts,
    ...v,
    label: v.name,
    name: `${l.name}: ${v.name}`,
    family: l.id,
    group: l.group,
    side: l.side,
    moves: [...l.moves.slice(0, v.from), ...v.moves],
    traps: trapsOf(v, l),
  })),
]);

// Turns a list of lesson moves into steps with the position after each.
export function lessonSteps(moves) {
  const chess = new Chess();
  return moves.map(([san, text, arrows = []]) => {
    const n = chess.moveNumber();
    const m = chess.move(san);
    return { san: m.san, label: `${n}${m.color === 'w' ? '.' : '…'} ${m.san}`, text, arrows, color: m.color, lan: m.lan, from: m.from, to: m.to, before: m.before, fen: m.after };
  });
}

// Runs `make` once for each key. Playing through all lessons takes too long, so only those that are needed are.
const once = (make) => {
  const made = new Map();
  return (key) => {
    if (!made.has(key)) made.set(key, make(key));
    return made.get(key);
  };
};
const startsOf = once((lines) => lines.map((line) => epd(lessonSteps(line.split(' ').map((san) => [san])).at(-1).fen)));
const pathOf = once((moves) => {
  const steps = lessonSteps(moves);
  return { known: new Map(steps.map((s) => [epd(s.before), s])), depth: new Map(steps.map((s, i) => [epd(s.fen), i])) };
});

// The lesson closest to a game, for the side the player had, and where they left its line:
// { lesson, ply, played, instead } (ply etc. only if the player was the first to leave it).
export function lessonFor(moves, side) {
  const seen = moves.slice(0, 30).map((m) => epd(m.after));
  const early = new Set(seen.slice(0, 12));
  let lesson;
  let deepest = -1;
  for (const l of ALL) {
    if (l.side !== side || !startsOf(l.starts).some((e) => early.has(e))) continue;
    // How far the game followed this line. On a tie the main line wins, because it comes first.
    const { depth } = pathOf(l.moves);
    const followed = Math.max(0, ...seen.map((e) => depth.get(e) ?? 0));
    if (followed > deepest) [lesson, deepest] = [l, followed];
  }
  if (!lesson) return null;
  const { known } = pathOf(lesson.moves);
  const i = moves.findIndex((m) => known.get(epd(m.before))?.lan !== m.lan);
  const step = i >= 0 && known.get(epd(moves[i].before));
  return { lesson, ...(step && step.color === side[0] ? { ply: i + 1, played: moves[i].san, instead: step.san } : {}) };
}
