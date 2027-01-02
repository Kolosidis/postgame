// Openings for White, in the form of more-openings.js.
import { AVOID, EASY, HARD, line, MID, opening, same, toAvoid, toUse, W, WD } from './more-openings.js';

export const WHITE = [
  opening(W, 'bishops-opening', 'Bishop’s Opening', EASY, 'You like the Italian Game, but want to avoid the Petrov Defence.', ['e4 e5 Bc4'], `
    e4|Takes the centre.
    e5|Black takes an equal share.
    Bc4|The bishop comes first and looks at f7. The knight can wait.|c4f7
    Nf6|Attacks e4.|f6e4
    d3|Protects e4 and opens the way for the other bishop.|d3e4
    c6|Prepares d5.|d7d5
    Nf3|Attacks e5.|f3e5
    d5|Black takes space and attacks the bishop.|d5c4
    Bb3|Steps back and keeps an eye on d5.|b3d5
    Bd6|Protects e5.|d6e5
    Nc3|Adds pressure on d5.|c3d5
    dxe4|Black trades to release the pressure.
    Ng5|Aims at f7 and e4 before taking back.|g5f7 g5e4
    O-O|Protects f7 with the rook.|f8f7
    Ncxe4|White takes the pawn back with a strong knight.
    Nxe4|Black trades.
    Nxe4|The other knight takes its place, and attacks the bishop on d6.|e4d6`,
  'Castle, put the queen on f3 or h5, and use the strong knight on e4.', 'Move the bishop from d6, develop with Nd7 or Na6, and push f5 when it is safe.', [
    toUse('The king that had to guard the queen', `
      e4 e5 Bc4 Nf6 Nf3 Nxe4 Nc3 Nxc3 dxc3
      d6|Natural, but now there is a trick. Pushing f6 was right.
      Nxe5|White takes, although the pawn is protected.|e5f7 c4f7
      dxe5|Black takes the knight.
      Bxf7+|The point. If the king takes, it stops protecting the queen.|f7e8 d1d8
      Ke7|Black looks for something better.
      Bg5+|Another check, and the king has to go.|g5e7
      Kxf7
      Qxd8|White has won the queen.`),
    toAvoid('The bishop left behind', `
      e4 e5 Bc4 c6 Nf3 d5 exd5 cxd5
      Bb5+|Check. So far so good.|b5e8
      Bd7
      Nxe5|The mistake. White should trade bishops first.
      Bxb5|Black takes the bishop.
      Qh5|White counts on the threat of mate.|h5f7
      Qe7|Protects f7 and pins the knight to the king. White is a bishop down.|e7f7 e7e5`)], [
    line('bishops-classical', 'Classical, 2… Bc5', EASY, 3, 'Black copies you. Play calmly and keep the small lead.', `
      Bc5|Black copies and looks at f2.|c5f2
      Nc3|Develops and controls d5.|c3d5
      Nf6|Develops.
      d3|Protects e4 and the bishop.|d3e4 d3c4
      d6|Protects e5.
      Na4|Goes after the strong bishop.|a4c5
      Bb6|Black lets White take it there.
      Nxb6|White has the two bishops now.
      axb6|The rook on a8 gets an open file.|a8a1
      Ne2|Does not block the f-pawn.|f2f4
      O-O|Black castles.
      O-O|White castles too.`,
    'Push f4 and use the two bishops.', 'Trade the bishop on c4 with Be6, and push d5.'),
    line('bishops-urusov', 'Urusov Gambit', MID, 4, 'You want quick development and open lines for one pawn.', `
      d4|Opens the centre at once.|d4e5
      exd4|Black takes.
      Nf3|Offers the pawn on e4 and attacks d4.|f3d4
      Nc6|The safest answer: develop and protect d4.|c6d4
      O-O|Castles before winning the pawn back.
      Nxe4|Black takes a pawn.
      Re1|Pins the knight to the king.|e1e4
      d5|Protects the knight and attacks the bishop.|d5c4
      Bxd5|White gives the bishop for a moment.
      Qxd5|Black takes it.
      Nc3|Attacks the queen. The d-pawn is pinned, and so is the knight on e4.|c3d5 c3e4
      Qa5|The queen steps away.
      Nxe4|White has the piece back.
      Be6|Blocks the e-file.`,
    'Play Neg5 or Bd2 and use the open files before Black is ready.', 'Castle on the queen’s side and keep the extra pawn.'),
  ]),

  opening(W, 'four-knights', 'Four Knights Game', EASY, 'You want simple, healthy development for every piece.', ['e4 e5 Nf3 Nc6 Nc3', 'e4 e5 Nf3 Nf6 Nc3 Nc6', 'e4 e5 Nc3 Nf6 Nf3 Nc6'], `
    e4|Takes the centre.
    e5|Black does the same.
    Nf3|Attacks e5.|f3e5
    Nc6|Protects it.|c6e5
    Nc3|Develops the second knight and protects e4.|c3e4
    Nf6|Now all four knights are out.|f6e4
    Bb5|Attacks the knight that protects e5.|b5c6
    Bb4|Black copies.|b4c3
    O-O|White castles.
    O-O|Black castles.
    d3|Protects e4 and frees the bishop on c1.|d3e4
    d6|Protects e5.|d6e5
    Bg5|A real pin, because the knight protects the king’s side.|g5d8
    Bxc3|Black trades before the knight can jump to d5.
    bxc3|White gets a strong centre and an open b-file.
    Qe7|Prepares Nd8 and Ne6 to chase the bishop.|c6d8 d8e6`,
  'Play Re1 and d4, and use the two bishops.', 'Bring the knight to e6 by way of d8, and push c5.', [
    toUse('The early bishop', `
      e4 e5 Nf3 Nc6 Nc3
      Bc5|Natural, but there is a trick.
      Nxe5|White gives the knight for a moment.|e5c6
      Bxf2+|Black takes a pawn first. It is no better than taking the knight.|f2e1
      Kxf2
      Nxe5
      d4|White has the whole centre, and the king is safe enough.|d4e5`),
    same('petrov-defence', 0, AVOID)], [
    line('four-knights-scotch', 'Scotch Four Knights, 4. d4', EASY, 6, 'You want an open position right away.', `
      d4|Opens the centre.|d4e5
      exd4|Black takes.
      Nxd4|White has a strong knight in the centre.
      Bb4|Pins the knight that protects e4.|b4e1
      Nxc6|Trades before Black takes on e4.
      bxc6|Taking this way supports d5.|c6d5
      Bd3|Protects e4.|d3e4
      d5|Black takes a share of the centre.
      exd5|White trades.
      cxd5|Black takes back.
      O-O|White castles.
      O-O|Black castles.
      Bg5|Pins the knight.|g5f6
      c6|Supports d5.|c6d5`,
    'Put the queen on f3 and attack the king’s side.', 'Put the rooks on b8 and e8, and use the open lines.'),
    line('four-knights-rubinstein', 'Rubinstein, 4… Nd4', MID, 7, 'Black’s sharpest answer to 4. Bb5. Know where the bishop goes.', `
      Nd4|Black attacks the bishop instead of protecting e5.|d4b5
      Ba4|Keeps the bishop and the pressure.
      Bc5|Black offers the pawn on e5.
      Nxe5|White takes it.
      O-O|Black has quick development for the pawn.
      Nd3|Steps back and attacks the bishop.|d3c5
      Bb6|Keeps the diagonal to f2.|b6f2
      e5|Pushes the knight away.|e5f6
      Ne8|It steps back.
      O-O|White castles just in time.
      d6|Black opens the centre.|d6e5`,
    'Finish developing with exd6 and Nf4, and keep the extra pawn.', 'Open lines for the bishops before White is ready.'),
    line('four-knights-glek', 'Glek System, 4. g3', EASY, 6, 'You want a quiet game with a long-term plan.', `
      g3|The bishop will go to g2.|f1g2
      Bc5|Black develops actively.|c5f2
      Bg2|Protects e4 once more.|g2e4
      d6|Protects e5.
      d3|Frees the other bishop.
      a6|Makes a retreat square for the bishop.|c5a7
      O-O|White castles.
      O-O|Black castles.
      h3|Keeps a piece out of g4.|h3g4`,
    'Play Kh2 and prepare f4, or trade the bishop with Be3.', 'Play Be6 and push d5 when it is ready.'),
  ]),

  opening(W, 'ponziani', 'Ponziani Opening', MID, 'You want an old, rare opening that many opponents don’t know.', ['e4 e5 Nf3 Nc6 c3'], `
    e4|Takes the centre.
    e5|Black takes an equal share.
    Nf3|Attacks e5.|f3e5
    Nc6|Protects it.|c6e5
    c3|Prepares a big centre with d4.|d2d4
    Nf6|The best answer: it attacks e4, which Nc3 can no longer protect.|f6e4
    d4|White builds the centre anyway.|d4e5
    Nxe4|Black takes the pawn.
    d5|Pushes the knight away.|d5c6
    Ne7|The knight steps back.
    Nxe5|White has the pawn back.
    Ng6|Asks the strong knight to leave.|g6e5
    Qd4|Protects the knight and attacks the other one.|d4e5 d4e4
    Qf6|Protects e4’s knight by pressing on e5.|f6e5
    Qxe4|White takes.
    Qxe5|Black takes back.
    Qxe5+|White trades queens.
    Nxe5|The position is equal and simple, with a little more space for White.`,
  'Play Nd2, f4 and use the extra space that the pawn on d5 gives.', 'Play Bd6 and castle, and attack the pawn on d5 with c6.', [
    toUse('Three targets', `
      e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7 Nxe5
      d6|It looks good to chase the knight, but it opens a diagonal.
      Bb5+|Check.|b5e8
      c6
      dxc6 bxc6
      Nxc6|White takes, and everything hangs.
      Nxc6
      Bxc6+|Check, and the bishop also attacks the rook and looks at the knight on e4.|c6e8 c6a8 c6e4`),
    toAvoid('The queen in the centre', `
      e4 e5 Nf3 Nc6 c3
      d5|Black hits the centre at once.
      Bb5|Natural, but attacking with Qa4 is better.
      dxe4
      Nxe5|White expects to win a pawn.
      Qd5|Bishop and knight are attacked at once.|d5b5 d5e5
      Qa4|Protects the bishop.
      Ne7|Black protects c6, and has the easier game with the pawn on e4.|e7c6`)], [
    line('ponziani-d5', 'With 3… d5', MID, 5, 'Black’s other main answer. The queen goes to a4.', `
      d5|Uses the fact that Nc3 is not possible.|d5e4
      Qa4|Pins the knight and protects e4.|a4c6 a4e4
      f6|Protects e5 firmly.|f6e5
      Bb5|Adds pressure on the knight.|b5c6
      Ne7|Protects it again.|e7c6
      exd5|White trades.
      Qxd5|Black takes back with the queen.
      O-O|White castles and will open the centre.`,
    'Play d4 or Re1 and open the centre while the black king is still there.', 'Play Bd7 and castle on the queen’s side.'),
    line('ponziani-exd4', 'With 4… exd4', EASY, 7, 'Black takes the other pawn.', `
      exd4|Black takes this pawn instead.
      e5|Pushes the knight away first.|e5f6
      Nd5|The best square.
      Bc4|Attacks the knight.|c4d5
      Nb6|It steps back with tempo.|b6c4
      Bb3|Keeps the diagonal to f7.|b3f7
      d5|Black takes space.
      exd6|White takes in passing.
      Bxd6|Black develops.
      O-O|White castles. The pawn on d4 can be taken next.`,
    'Take on d4 and use the open lines against f7.', 'Castle quickly and trade pieces.'),
  ]),

  opening(W, 'danish-gambit', 'Danish Gambit', MID, 'You love attacking, and two strong bishops are worth two pawns to you.', ['e4 e5 d4 exd4 c3'], `
    e4|Takes the centre.
    e5|Black takes an equal share.
    d4|Opens the centre at once.|d4e5
    exd4|Black takes.
    c3|Offers a second pawn for quick development.|c3d4
    dxc3|Black accepts.
    Bc4|Develops instead of taking back.|c4f7
    cxb2|Black takes a third time.
    Bxb2|Two bishops look at the black king’s side.|b2g7 c4f7
    d5|The best defence: Black gives pawns back to develop.|d5c4
    Bxd5|White takes.
    Nf6|Attacks the bishop.|f6d5
    Bxf7+|The bishop gives itself up to win the queen.|f7e8
    Kxf7|The king no longer protects the queen.
    Qxd8|White takes the queen.
    Bb4+|The point of Black’s defence: check, and the rook now attacks the queen.|b4e1 h8d8
    Qd2|White gives the queen back in the best way.
    Bxd2+|Black takes.
    Nxd2|An equal ending, with three pawns against two on the king’s side for White.`,
  'Play Ngf3, castle, and use the extra pawn on the king’s side.', 'Play c5 and use the extra pawn on the queen’s side.', [
    toUse('The queen too far from home', `
      e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2
      Qg5|Attacks g2, but the queen is out too early.|g5g2
      Nf3|Ignores it and attacks the queen.|f3g5
      Qxg2
      Rg1|Chases the queen.|g1g2
      Qh3
      Bxf7+|The bishop pulls the king out.
      Kxf7
      Ng5+|A fork: king and queen.|g5f7 g5h3`),
    toAvoid('The wrong way out of check', `
      e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8
      Bb4+|Black checks. The queen on d8 is now attacked by the rook.|b4e1 h8d8
      Kf1|This loses the queen for nothing. White must play Qd2.
      Rxd8|Black is a bishop ahead.`)], [
    line('danish-declined', 'Declined, 3… d5', EASY, 5, 'The most careful answer. You get active pieces.', `
      d5|Black hits back in the centre.|d5e4
      exd5|White takes.
      Qxd5|Black takes back.
      cxd4|White has a centre pawn, but it stands alone.
      Nc6|Attacks it.|c6d4
      Nf3|Protects it.|f3d4
      Bg4|Attacks the protector.|g4f3
      Be2|Breaks the pin.
      Bb4+|Check.|b4e1
      Nc3|Blocks and attacks the queen.|c3d5
      Bxf3|Black trades.
      Bxf3|Attacks the queen again.|f3d5
      Qc4|Stops White from castling.|c4f1`,
    'Play Be3 or trade queens with Qb3, and push d5 when you can.', 'Attack the pawn on d4 and finish developing.'),
    line('danish-one-pawn', 'One pawn only, 4. Nxc3', EASY, 6, 'You want the attack, but for a single pawn.', `
      Nxc3|Takes back one pawn and develops.
      Nc6|Black develops.
      Nf3|White does too. This is the Göring Gambit.
      Bb4|Pins the knight.|b4c3
      Bc4|Aims at f7.|c4f7
      d6|Opens the way for the bishop on c8.
      O-O|White has castled and has more space for the pawn.`,
    'Play Nd5 or Qb3 and put the rooks on the open files.', 'Trade on c3, castle and keep the extra pawn.'),
  ]),

  opening(W, 'center-game', 'Centre Game', EASY, 'You want to castle on the queen’s side and attack on the other.', ['e4 e5 d4 exd4 Qxd4'], `
    e4|Takes the centre.
    e5|Black takes an equal share.
    d4|Opens the centre at once.|d4e5
    exd4|Black takes.
    Qxd4|The queen comes out early. That costs a move, but it clears the way for castling.
    Nc6|Develops and attacks the queen.|c6d4
    Qe3|A good square: it protects e4 and leaves the knights their places.|e3e4
    Nf6|Attacks e4 again.|f6e4
    Nc3|Protects it.|c3e4
    Bb4|Pins the knight.|b4c3
    Bd2|Breaks the pin and prepares to castle.
    O-O|Black castles.
    O-O-O|White castles on the other side. Both will attack.
    Re8|Puts the rook opposite the queen.|e8e4
    Qg3|The queen steps aside and looks at g7.|g3g7
    d6|Black stays calm. Taking on e4 leads to a sharp fight.
    f3|Protects e4 firmly.|f3e4`,
  'Push the h- and g-pawns against the black king.', 'Play Nd4 or a5 and attack the white king first.', [
    toUse('The check behind the pawn', `
      e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3
      d5|Black wants to open the centre, but the white queen stands on the same file as the king.
      exd5+|The pawn takes and uncovers a check.|e3e8
      Be7|Black must block.
      dxc6|White has won a knight.`),
    toAvoid('A lead in development', `
      e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6
      e5|Too early.
      Ng4|Attacks the queen and e5.|g4e3 g4e5
      Qe4|Protects e5 and attacks the knight.|e4g4 e4e5
      d5|Opens the lines for Black’s pieces.|d5e4
      exd6+ Be6
      dxc7|White takes another pawn.|c7d8
      Qxc7|Every black piece is ready to attack, and the white king is still at home.`)], [
    line('center-game-g6', 'With 4… g6', EASY, 7, 'Black puts the bishop on g7. You still castle long.', `
      g6|Prepares Bg7.|f8g7
      Nc3|Develops.|c3d5
      Bg7|The bishop looks down the diagonal.|g7b2
      Bd2|Prepares to castle.
      Nf6|Develops.|f6e4
      O-O-O|White castles.
      O-O|Black castles.
      f3|Protects e4 and prepares g4.|f3e4 g2g4`,
    'Push g4 and h4, and trade the bishop on g7 with Bh6.', 'Push d6, a6 and b5 and attack on the queen’s side.'),
    line('center-game-be7', 'With 5… Be7', EASY, 8, 'Black breaks the centre with d5 at once.', `
      Nc3|Protects e4.|c3e4
      Be7|Blocks the file, so d5 now works.|d7d5
      Bd2|Prepares to castle.
      d5|Black opens the centre.|d5e4
      exd5|White takes.
      Nxd5|Black takes back and attacks the queen.|d5e3
      Nxd5|White trades.
      Qxd5|Black takes back. The position is equal.
      Ne2|Goes to c3 to chase the queen.|e2c3`,
    'Play Nc3 with an attack on the queen, then castle long.', 'Develop the bishop to g4 and castle.'),
  ]),

  opening(W, 'trompowsky', 'Trompowsky Attack', MID, 'You want your opponent to think for themselves from move two.', ['d4 Nf6 Bg5'], `
    d4|Takes the centre.
    Nf6|Controls e4.|f6e4
    Bg5|Attacks the knight at once. White is ready to double Black’s pawns.|g5f6
    e6|Lets the queen take back on f6.|d8f6
    e4|White takes the whole centre.
    h6|Asks the bishop.|h6g5
    Bxf6|White trades and keeps the centre.
    Qxf6|Black has two bishops, White has more space.
    Nf3|Develops.
    d6|Stops e5.|d6e5
    Nc3|Develops.
    Nd7|Black develops.
    Qd2|Prepares to castle.
    a6|Keeps a knight out of b5.|a6b5
    O-O-O|White castles and is ready to push in the centre.`,
  'Push e5 or h4, and use the lead in development.', 'Play g6 and Bg7, or c5, and open lines for the two bishops.', [
    toUse('Holding on to the c-pawn', `
      d4 Nf6 Bg5 d5 Bxf6 gxf6
      c4|Attacks d5.|c4d5
      dxc4
      e3|Attacks the pawn.|f1c4
      b5|Black wants to keep it. That never works here.
      a4 c6 axb5 cxb5
      Qf3|The rook on a8 has no protection, and something is lost.|f3a8`),
    toAvoid('The pin that is no pin', `
      d4 Nf6 Bg5 e6 e4 h6
      Bh4|Wants to keep the pin, but the pawn on e4 is loose. Taking on f6 is right.
      g5|Breaks the pin.|g5h4
      Bg3
      Nxe4|Black has won a pawn and will also take the bishop.|e4g3`)], [
    line('trompowsky-ne4', 'With 2… Ne4', MID, 3, 'Black’s main answer: the knight attacks your bishop.', `
      Ne4|Attacks the bishop.|e4g5
      Bf4|It stays active here.
      d5|Protects the knight.|d5e4
      e3|Supports d4 and frees the other bishop.
      c5|Attacks the centre.|c5d4
      Bd3|Attacks the knight.|d3e4
      cxd4|Black takes first.
      Bxe4|White removes the knight.
      dxe4|Black takes back.
      exd4|White keeps a centre pawn.
      Nc6|Attacks it.|c6d4
      Ne2|Protects it. The pawn on e4 is now a target.|e2d4 b1c3`,
    'Play Nbc3 and go after the pawn on e4.', 'Use the two bishops and push e5.'),
    line('trompowsky-d5', 'With 2… d5', EASY, 3, 'You give Black doubled pawns and play against them.', `
      d5|Takes the centre and allows the trade.
      Bxf6|White takes and damages the pawns.
      exf6|Opens the way for the bishop on f8.
      e3|Supports d4.
      Bd6|Black develops.
      c4|Attacks d5, which no pawn on e6 can protect.|c4d5
      dxc4|Black takes.
      Bxc4|White develops with the capture.
      O-O|Black castles.
      Nc3|Develops and controls d5.|c3d5`,
    'Put the knights on c3 and f3, castle and push d5.', 'Push f5 and use the two bishops.'),
    line('trompowsky-c5', 'With 2… c5', HARD, 3, 'The sharp one: you give the b-pawn for time.', `
      c5|Attacks d4 at once.|c5d4
      d5|White pushes past.
      Qb6|Attacks b2.|b6b2
      Nc3|Lets Black take it.
      Qxb2|Black accepts.
      Bd2|Protects the knight and threatens Rb1.|a1b1
      Qb6|The queen goes home.
      e4|White has a big centre for the pawn.
      d6|Stops e5 for now.|d6e5
      f4|Prepares it anyway.|e4e5`,
    'Play Nf3 and push e5 before Black has castled.', 'Play g6 or e6, castle and keep the extra pawn.'),
  ]),

  opening(W, 'torre-attack', 'Torre Attack', EASY, 'You want a simple system against 1… Nf6, with the bishop outside the pawns.', ['d4 Nf6 Nf3 e6 Bg5', 'd4 Nf6 Nf3 g6 Bg5', 'd4 Nf6 Nf3 d5 Bg5', 'd4 d5 Nf3 Nf6 Bg5'], `
    d4|Takes the centre.
    Nf6|Controls e4.|f6e4
    Nf3|Develops and keeps Black guessing.
    e6|Frees the bishop.
    Bg5|The Torre: the knight is pinned.|g5d8
    c5|Attacks the centre.|c5d4
    e3|Supports d4.|e3d4
    Be7|Breaks the pin.
    Nbd2|Develops and prepares e4.|d2e4
    b6|Prepares Bb7.|c8b7
    c3|Makes the centre solid.|c3d4
    Bb7|Looks at e4.|b7e4
    Bd3|Aims at h7 and controls e4.|d3h7 d3e4
    O-O|Black castles.
    O-O|White castles.
    d6|Keeps the knight out of e5.|d6e5
    Qe2|Supports the push e4.|e3e4`,
  'Push e4, then use the space on the king’s side.', 'Play Nc6 or Nbd7, trade on d4 and use the c-file.', [
    toUse('The forgotten queen', `
      d4 Nf6 Nf3 e6 Bg5 d6 Nbd2 Nbd7
      e4|White offers a pawn. Can Black take it?
      Nxe4|No! The knight was pinned to the queen.
      Bxd8|White takes the queen and is far ahead.`),
    toAvoid('The loose queen’s side', `
      d4 Nf6 Nf3 e6 Bg5 c5
      e3 Qb6
      b3|Protects b2, but opens the diagonal to the king. Playing Nbd2 is better.
      cxd4 exd4
      Ne4|Attacks the bishop and looks at c3.|e4g5 e4c3
      Bf4
      Bb4+|Check, and there is no good block.|b4e1
      c3
      Nxc3|The pawn falls, and more will follow.|c3d1`)], [
    line('torre-g6', 'Against 2… g6', EASY, 3, 'Black plays like in the King’s Indian. You take the centre.', `
      g6|Prepares Bg7.|f8g7
      Bg5|The bishop comes out as usual.|g5f6
      Bg7|Black develops.
      Nbd2|Prepares e4.|d2e4
      O-O|Black castles.
      e4|White has the centre.
      d6|Stops e5.|d6e5
      c3|Supports d4.|c3d4
      c5|Attacks the centre.|c5d4
      dxc5|White trades.
      dxc5|Black takes back.
      Bc4|An active square.|c4f7
      Nc6|Develops.
      O-O|White castles with a good position.`,
    'Play Qe2 and push e5.', 'Use the long diagonal and the square e5.'),
    line('torre-d5', 'With … d5', EASY, 5, 'The most solid answer. Your plan stays the same.', `
      d5|Takes a share of the centre.
      e3|Supports d4.
      Be7|Breaks the pin.
      Nbd2|Develops.
      Nbd7|Black develops.
      Bd3|Aims at h7.|d3h7
      c5|Attacks the centre.|c5d4
      c3|Keeps it solid.|c3d4
      b6|Prepares Bb7.|c8b7
      O-O|White castles.
      O-O|Black castles.
      Ne5|The knight takes a strong square.|e5f7 e5d7`,
    'Support the knight with f4 and attack the king’s side.', 'Trade the knight on e5, and push c4 or take on d4.'),
  ]),

  opening(W, 'blackmar-diemer', 'Blackmar-Diemer Gambit', HARD, 'You want an attack against 1… d5 and don’t mind being a pawn down.', ['d4 d5 e4'], `
    d4|Takes the centre.
    d5|Black takes an equal share.
    e4|Offers a pawn for open lines. Against careful play it is not quite enough, but it is dangerous.|e4d5
    dxe4|Black accepts.
    Nc3|Attacks the pawn.|c3e4
    Nf6|Protects it.|f6e4
    f3|Offers to open the f-file.|f3e4
    exf3|Black takes.
    Nxf3|White has quick development for the pawn.
    g6|A solid setup.|f8g7
    Bc4|Aims at f7.|c4f7
    Bg7|Black develops.
    O-O|The rook has an open file.|f1f7
    O-O|Black castles.
    Qe1|The queen goes to h4.|e1h4`,
  'Play Qh4, Bh6 and Ng5 with an attack on the king.', 'Play Bg4 or Nc6, trade pieces and keep the extra pawn.', [
    toUse('The jump to b5', `
      d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3
      Qxf3|White takes with the queen and offers another pawn.
      Qxd4|Black takes it.
      Be3|Attacks the queen.|e3d4
      Qb4
      O-O-O|White castles and the rook has an open file.|d1d8
      Bg4|Black wants to win the rook or the queen.|g4f3
      Nb5|The queen can wait. Mate is threatened on c7.|b5c7
      Bxf3
      Nxc7#|Checkmate. The rook covers the d-file.|c7e8 d1d8`),
    toAvoid('The wrong order', `
      d4 d5 e4 dxe4
      f3|Too early. The knight has to go to c3 first.
      e5|Black hits the centre, and the white king’s side is weak.|e5d4
      dxe5
      Qxd1+|The queens are traded.
      Kxd1|White can no longer castle and has no attack.`)], [
    line('blackmar-euwe', 'With 5… e6', MID, 9, 'Black closes the diagonal to f7. You aim at h7 instead.', `
      e6|Blocks the line to f7.
      Bd3|Aims at h7.|d3h7
      Be7|Prepares to castle.
      O-O|White castles.
      O-O|Black castles.
      Qe1|Goes to h4.|e1h4
      Nc6|Attacks d4.|c6d4
      Bg5|Pins the knight that protects h7.|g5f6`,
    'Play Rd1 and Qh4, and attack h7.', 'Attack d4, trade pieces and play h6 in time.'),
    line('blackmar-bf5', 'With 4… Bf5', MID, 7, 'Black gives the pawn back in a calm way.', `
      Bf5|Protects e4 and develops.|f5e4
      fxe4|White takes back.
      Nxe4|Black takes with the knight.
      Qf3|Attacks the knight and the bishop.|f3e4 f3f5
      Nd6|Protects the bishop.|d6f5
      Bf4|Develops and looks at d6.|f4d6
      e6|Supports the bishop.
      O-O-O|White castles with more space for the pawn.`,
    'Push g4 and d5 and open the centre.', 'Play c6 and Be7, castle and keep the extra pawn.'),
  ]),

  opening(W, 'birds-opening', 'Bird’s Opening', MID, 'You want to fight for e5 and attack on the king’s side.', ['f4'], `
    f4|Controls e5. The king’s side gets a little weaker.|f4e5
    d5|Black takes the centre.
    Nf3|Controls e5 again.|f3e5
    Nf6|Develops and controls e4.|f6e4
    e3|Frees the bishop.
    g6|Prepares Bg7.|f8g7
    Be2|Prepares to castle.
    Bg7|Looks at the long diagonal.|g7b2
    O-O|White castles.
    O-O|Black castles.
    d3|Prepares e4.|e3e4
    c5|Takes space.
    Qe1|The queen can go to h4 or support e4.|e1h4 e1e4
    Nc6|Develops.`,
  'Push e4, or play Qh4 and attack the king.', 'Push d4 or play b6 and Ba6, and use the space in the centre.', [
    toUse('The chase that backfires', `
      f4 d5 Nf3 Bg4
      Ne5|Attacks the bishop.|e5g4
      Bf5
      c4|Attacks the centre from the side.|c4d5
      dxc4
      Nc3|Develops and prepares e4.|e2e4
      f6|Black chases the knight and forgets the bishop.|f6e5
      e4|White attacks the bishop first. Taking the knight allows exf5.|e4f5
      Be6
      Bxc4|White has the pawn back, the centre, and all the active pieces.|c4e6`),
    toAvoid('Mate in the corner', `
      f4
      e5|From’s Gambit: Black gives a pawn for an attack.
      fxe5 d6 exd6 Bxd6
      Nc3|It develops, but it ignores the threat. Nf3 is a must.
      Qh4+|Check.|h4e1
      g3 Qxg3+
      hxg3
      Bxg3#|Checkmate by the bishop alone.|g3e1`)], [
    line('birds-from', 'From’s Gambit, 1… e5', HARD, 1, 'The one answer you must know by heart.', `
      e5|Black offers a pawn for a quick attack.|e5f4
      fxe5|White takes.
      d6|Opens the lines for the bishop.|d6e5
      exd6|White takes again.
      Bxd6|Threatens mate in a few moves, starting with Qh4+.|d8h4
      Nf3|Stops the check.|f3h4
      g5|Wants to chase the knight.|g5g4
      d4|Takes the centre and opens the way for the bishop.
      g4|Chases it.|g4f3
      Ne5|The knight jumps to a strong square.
      Bxe5|Black takes it.
      dxe5|White takes back.
      Qxd1+|The queens go.
      Kxd1|White is a pawn ahead, and the attack is over.`,
    'Develop with Nc3 and Bf4, and bring the king to safety.', 'Win the pawn on e5 back with Nc6 and Be6.'),
    line('birds-b3', 'With b3, against … Bg4', EASY, 5, 'A calm setup that controls e5 twice.', `
      Bg4|Pins the knight.|g4f3
      Be2|Breaks the pin.
      e6|Frees the other bishop.
      b3|The bishop goes to b2 and controls e5.|c1b2
      Nbd7|Develops.
      Bb2|Looks down the diagonal.|b2e5
      Bd6|Black develops.
      O-O|White castles.
      O-O|Black castles.
      Ne5|The knight takes the square White has been preparing.|e5g4`,
    'Put a rook on f3 and attack the king’s side.', 'Trade the knight on e5 and push c5.'),
  ]),

  opening(W, 'larsen-opening', 'Larsen’s Opening', EASY, 'You want to leave the well-known paths with the very first move.', ['b3'], `
    b3|The bishop will go to b2 and control the centre from far away.|c1b2
    e5|Black takes the centre.
    Bb2|Attacks e5.|b2e5
    Nc6|Protects it.|c6e5
    e3|Opens the way for the other bishop.
    Nf6|Develops.
    Bb5|Attacks the knight that protects e5.|b5c6
    Bd6|Protects e5, though it blocks the d-pawn.|d6e5
    Ne2|Keeps the f-pawn free.|f2f4
    O-O|Black castles.
    O-O|White castles.
    Re8|Supports e5.|e8e5
    Ng3|Goes to f5 or h5, and controls e4.|g3e4 g3f5
    a6|Asks the bishop.|a6b5
    Bxc6|White trades and damages the pawns.
    dxc6|Opens the line for the bishop on c8.`,
  'Push f4 or e4, and use the long diagonal.', 'Play Bg4 or c5, and use the two bishops.', [
    toUse('The pawn without a guard', `
      b3 e5 Bb2 Nc6 e3
      d5|Takes the centre, but e5 now needs care.
      Bb5|Attacks the only protector.|b5c6
      Nf6|Develops and forgets the threat. Bd6 was right.
      Bxc6+|White removes the guard.
      bxc6
      Bxe5|A free pawn, and Black’s pawns are weak.`),
    toAvoid('The open king', `
      b3 e5 Bb2 Nc6
      f4|Attacks e5, but opens the king’s side.
      exf4
      Bxg7|Takes a pawn and attacks the rook. It loses.
      Qh4+|Check.|h4e1
      g3
      fxg3|Now White takes the rook.
      Bxh8
      gxh2#|Checkmate. The queen gives check along the open line.|h4e1`)], [
    line('larsen-d5', 'Against 1… d5', EASY, 1, 'Black builds a solid position. You do the same.', `
      d5|Takes the centre.
      Bb2|Looks at e5 and g7.|b2g7
      Nf6|Blocks the diagonal and develops.
      e3|Frees the bishop.
      Bf5|Develops before e6.
      Nf3|Controls e5.|f3e5
      e6|Supports d5.
      Be2|Prepares to castle.
      h6|Makes a retreat square for the bishop.|f5h7
      O-O|White castles.
      Be7|Black develops.
      c4|Attacks the centre from the side.|c4d5`,
    'Play d3 and Nbd2, and put a rook on c1.', 'Castle, play c6 or c5 and hold the centre.'),
    line('larsen-nf6', 'Against 1… Nf6', MID, 1, 'You damage Black’s pawns at once.', `
      Nf6|A flexible move.
      Bb2|Looks at the knight.|b2f6
      g6|Wants Bg7, but allows a trade.
      Bxf6|Doubles the pawns.
      exf6|Black has two bishops in return.
      e3|Solid.
      Bg7|Develops.
      Nc3|Controls d5.|c3d5
      f5|Opens the diagonal.|g7c3
      d4|Blocks it.
      O-O|Black castles.
      Nge2|Protects everything.|e2c3`,
    'Put a knight on d5 or f4, and use the better pawns.', 'Use the two bishops and push d5 or c5.'),
  ]),

  opening(W, 'veresov-attack', 'Veresov Attack', MID, 'You like the Trompowsky idea, but with a knight on c3.', ['d4 d5 Nc3 Nf6 Bg5', 'd4 Nf6 Nc3 d5 Bg5'], `
    d4|Takes the centre.
    d5|Black takes an equal share.
    Nc3|Develops and prepares e4.|c3e4
    Nf6|Stops it for now.|f6e4
    Bg5|Attacks the knight that controls e4.|g5f6
    Nbd7|Prevents doubled pawns.|d7f6
    Nf3|Develops.
    g6|Prepares Bg7.|f8g7
    e3|Supports d4.
    Bg7|Black develops.
    Bd3|Controls e4.|d3e4
    O-O|Black castles.
    O-O|White castles.
    c5|Attacks the centre.|c5d4
    Re1|Supports the push e4.|e1e4
    b6|Prepares Bb7.
    e4|The move White has been waiting for.|e4d5`,
  'Open the centre with e4 and use the active pieces.', 'Trade on e4 or d4, and press on d4 with the bishop.', [
    same('jobava-london', 0),
    toAvoid('Pushing too early', `
      d4 d5 Nc3 Nf6 Bg5 Nbd7
      e4|White wants it all at once. It needs f3 first.
      Nxe4|Black can simply take.
      Nxe4
      dxe4|White is a pawn down and has little for it.`)], [
    line('veresov-f3', 'With 4. f3', HARD, 6, 'You prepare e4 at once and want a sharp game.', `
      f3|Prepares e4.|e2e4
      c6|Supports d5.|c6d5
      e4|White pushes.|e4d5
      dxe4|Black takes.
      fxe4|White has a big centre.
      e5|Black hits it at once.|e5d4
      dxe5|White takes.
      Qa5|Attacks the bishop and e5.|a5g5 a5e5
      exf6|White gives the bishop.
      Qxg5|Black takes it.
      fxg7|Attacks the rook.|g7h8
      Bxg7|Black takes.
      Qd2|Offers to trade queens before Black’s bishops wake up.|d2g5`,
    'Trade queens, castle long and use the extra pawn.', 'Keep the queens, and use the two bishops against the white king.'),
    line('veresov-bf5', 'With 3… Bf5', EASY, 5, 'Black controls e4 with the bishop.', `
      Bf5|Controls e4.|f5e4
      Bxf6|White damages the pawns.
      exf6|Black takes towards the open file.
      e3|Solid.
      c6|Protects d5.
      Bd3|Trades Black’s active bishop.|d3f5
      Bxd3|Black trades.
      Qxd3|White takes back and looks at f5.|d3f5
      Bb4|Black develops.
      Ne2|Protects the knight.|e2c3
      O-O|Black castles.
      O-O|White castles.`,
    'Push a3 and b4, or prepare e4.', 'Play Nd7 and f5 to hold e4.'),
  ]),

  opening(W, 'stonewall-attack', 'Stonewall Attack', EASY, 'You want one clear plan: a wall in the centre and an attack on the king.', ['d4 d5 e3 Nf6 Bd3', 'd4 Nf6 e3 d5 Bd3', 'd4 d5 f4', 'd4 d5 e3 Bf5', 'd4 Nf6 e3 g6 f4'], `
    d4|Takes the centre.
    d5|Black takes an equal share.
    e3|The first stone of the wall.
    Nf6|Develops.
    Bd3|Aims at h7 and controls e4.|d3h7
    e6|Frees the bishop.
    f4|Now the pawns on d4, e3 and f4 hold e5.|f4e5
    c5|Attacks the wall.|c5d4
    c3|The wall is finished.|c3d4
    Nc6|Adds pressure on d4.|c6d4
    Nf3|Controls e5.|f3e5
    Bd6|Controls it too.|d6e5
    O-O|White castles.
    O-O|Black castles.
    Ne5|The knight takes the strong square.|e5f7
    Qc7|Attacks it.|c7e5
    Nd2|Supports it, and can go to f3.|d2f3`,
  'Play Qf3, g4 or Rf3 to h3, and attack the king.', 'Push b5 or play b6 and Ba6 to trade the strong bishop.', [
    toUse('The pawn fork', `
      d4 d5 e3 Nf6 Bd3 e6 f4 c5 c3 Nc6 Nf3 Bd6 O-O O-O
      Ne5|The strong square.
      Nxe5|The trade everybody wants to make. It loses a piece.
      fxe5|The pawn attacks bishop and knight.|e5d6 e5f6
      Bxe5|Black takes what there is.
      dxe5
      Nd7
      Nd2|White is a piece ahead for two pawns at most, and the king’s side is open.|d3h7`),
    toAvoid('The visitor on b4', `
      d4 d5 e3 Nf6 Bd3
      Nc6|This knight has an idea.|c6b4
      f4|White goes on with the plan. First c3 would stop it.
      Nb4|The bishop on d3 was the key to White’s attack.|b4d3
      Nf3
      Nxd3+|Black trades it off, and the wall has lost its point.
      cxd3`)], [
    line('stonewall-g6', 'Against 3… g6', EASY, 5, 'Black closes the diagonal to h7. You play on the whole board.', `
      g6|Blocks the line to h7.
      f4|The wall goes up.|f4e5
      Bg7|Black develops.
      Nf3|Controls e5.|f3e5
      O-O|Black castles.
      O-O|White castles.
      c5|Attacks d4.|c5d4
      c3|Protects it.|c3d4
      b6|Prepares Ba6.|c8a6
      Qe2|Stops Ba6.|e2a6
      Bb7|The bishop goes here instead.
      Ne5|The strong square again.`,
    'Play Nd2 to f3 and push g4.', 'Play Ne4 and push f6 to chase the knight.'),
    line('stonewall-bf5', 'Against 2… Bf5', EASY, 3, 'Black stops Bd3 with a bishop. Trade it and change your plan.', `
      Bf5|Takes the diagonal first.|f5d3
      Bd3|Offers a trade.|d3f5
      Bxd3|Black trades.
      Qxd3|The queen takes the place of the bishop.
      Nf6|Develops.
      Nf3|With the bishops gone, play in the centre instead of building the wall.
      e6|Solid.
      O-O|White castles.
      c5|Attacks d4.|c5d4
      c3|Protects it.|c3d4
      Nc6|Develops.
      dxc5|Opens the centre.
      Bxc5|Black takes back.
      c4|White attacks d5.|c4d5`,
    'Play Nc3 and Rd1, and use the open lines.', 'Trade on c4, castle and use the c-file.'),
  ]),

  opening(WD, 'grand-prix-attack', 'Grand Prix Attack', MID, 'You meet the Sicilian and want to attack the king without much theory.', ['e4 c5 Nc3 Nc6 f4', 'e4 c5 f4', 'e4 c5 Nc3 d6 f4', 'e4 c5 Nc3 e6 f4', 'e4 c5 Nc3 g6 f4'], `
    e4|Takes the centre.
    c5|The Sicilian: Black fights for d4.|c5d4
    Nc3|Develops and controls d5.|c3d5
    Nc6|Controls d4.|c6d4
    f4|The Grand Prix. White wants f5 and an attack.|f4f5
    g6|Prepares Bg7.|f8g7
    Nf3|Develops.
    Bg7|Black develops.|g7d4
    Bb5|Attacks the knight that controls d4.|b5c6
    Nd4|Black avoids the trade.|d4b5
    O-O|White lets Black take the bishop.
    Nxb5|Black takes.
    Nxb5|White takes back.
    d5|Black opens the centre for the bishops.|d5e4
    exd5|White takes.
    a6|Chases the knight.|a6b5
    Nc3|It goes back and protects d5.|c3d5`,
  'Play Qe1, d3 and f5 with an attack. Keep the extra pawn as long as you can.', 'Win the pawn on d5 back with Nf6, and use the two bishops.', [
    toUse('The knight in the centre', `
      e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bb5
      Nf6|Natural, but White can chase it.
      e5|Attacks the knight.|e5f6
      Nd5|It looks for a good square and finds a bad one.
      Nxd5|White simply takes it. Nothing takes back.`),
    same('sicilian-closed', 0, AVOID)], [
    line('grand-prix-d6', 'Against 2… d6', EASY, 3, 'The usual plan: Bc4, castle, and f5.', `
      d6|Controls e5.|d6e5
      f4|White plays for the attack.|f4f5
      Nc6|Develops.
      Nf3|Develops.
      g6|Prepares Bg7.
      Bc4|With a pawn on d6, this square is good.|c4f7
      Bg7|Develops.
      O-O|White castles.
      e6|Blocks the diagonal.
      d3|Protects e4.
      Nge7|Keeps f5 under control.|e7f5
      Qe1|Goes to h4.|e1h4`,
    'Play Qh4 and f5, and bring the knight to g5.', 'Castle, play Nd4 or a6 and b5, and push d5.'),
    line('grand-prix-e6', 'Against 2… e6', MID, 3, 'Black plays d5 quickly. Use the bishop on b5.', `
      e6|Prepares d5.|d7d5
      f4|White goes on.
      d5|Takes the centre.|d5e4
      Nf3|Lets Black decide.
      Nc6|Develops.
      Bb5|Pins the knight.|b5e8
      Ne7|Protects it.|e7c6
      exd5|White opens the centre.
      exd5|Black takes back.
      Qe2|Pins the knight on e7.|e2e7
      Qd6|Protects it.|d6e7
      d4|Opens the centre.|d4c5`,
    'Castle and press on c6 and the e-file.', 'Play f6 or a6, castle and use the two bishops.'),
  ]),

  opening(WD, 'alapin-white', 'Alapin Sicilian', EASY, 'You want a solid centre against the Sicilian, without learning forty variations.', ['e4 c5 c3', 'e4 c5 Nf3 d6 c3', 'e4 c5 Nf3 Nc6 c3', 'e4 c5 Nf3 e6 c3'], `
    e4|Takes the centre.
    c5|The Sicilian.|c5d4
    c3|Prepares d4, to take back with a pawn.|d2d4
    Nf6|Attacks e4, because the knight can’t go to c3.|f6e4
    e5|Pushes the knight away.|e5f6
    Nd5|It goes to the centre.
    d4|White has the centre.
    cxd4|Black takes.
    Nf3|Develops first.|f3d4
    Nc6|Black develops.|c6e5
    cxd4|White takes back.
    d6|Attacks e5.|d6e5
    Bc4|Attacks the knight.|c4d5
    Nb6|It attacks the bishop in return.|b6c4
    Bb5|Pins the other knight.|b5e8
    dxe5|Black takes.
    Nxe5|White takes back and attacks c6 again.|e5c6
    Bd7|Breaks the pin.
    Nxd7|White takes the bishop.
    Qxd7|Black takes back.
    Nc3|Develops and can support d5.|c3d5`,
  'Castle, play Be3 and push d5 when it works.', 'Play e6, Be7 and castle, and block the pawn on d4.', [
    toUse('The check on a4', `
      e4 c5 Nf3 d6
      c3|Protects nothing on e4, or so it seems.
      Nf6|Attacks e4.
      Be2|White leaves the pawn.
      Nxe4|Black takes it.
      Qa4+|Check, and the knight on e4 is lost.|a4e8 a4e4`),
    toAvoid('The check that is not there', `
      e4 c5 c3 Nf6
      Nf3|White thinks that e4 is protected by a trick.
      Nxe4|Black takes.
      Qa4|With a black pawn on d6 this would be check. Here it is only an attack.|a4e4
      Nf6|The knight goes home with a pawn.`)], [
    line('alapin-white-d5', 'Against 2… d5', EASY, 3, 'The other main answer. The queen comes out, and you can’t chase it with Nc3 yet.', `
      d5|Hits e4.|d5e4
      exd5|White takes.
      Qxd5|The queen stands well here.
      d4|Takes the centre.
      Nf6|Develops.
      Nf3|Develops.
      Bg4|Pins the knight.|g4f3
      Be2|Breaks the pin.
      e6|Frees the bishop.
      O-O|White castles.
      Nc6|Adds pressure on d4.|c6d4
      h3|Asks the bishop.|h3g4
      Bh5|It stays.
      Be3|Protects d4 again.|e3d4`,
    'Play c4 to chase the queen, then d5.', 'Trade on d4 and play against the lone pawn.'),
    line('alapin-white-e6', 'Against 2… e6', EASY, 3, 'You get open lines and quick development.', `
      e6|Prepares d5.
      d4|White takes the centre.
      d5|Black hits it.|d5e4
      exd5|White trades.
      exd5|Black takes back.
      Nf3|Develops.
      Nc6|Develops.
      Bb5|Pins the knight.|b5e8
      Bd6|Develops.
      dxc5|Leaves Black with a lone pawn on d5.
      Bxc5|Black takes back.
      O-O|White castles.
      Ne7|Black prepares to castle.`,
    'Put a knight on d4 in front of the lone pawn.', 'Use the open lines and the square e4.'),
  ]),

  opening(WD, 'smith-morra-gambit', 'Smith-Morra Gambit', MID, 'You want to attack the Sicilian at once, for the price of one pawn.', ['e4 c5 d4 cxd4 c3'], `
    e4|Takes the centre.
    c5|The Sicilian.|c5d4
    d4|Opens the centre at once.
    cxd4|Black takes.
    c3|Offers a pawn for quick development.|c3d4
    dxc3|Black accepts.
    Nxc3|White already has a knight out and two open files.
    Nc6|Develops.
    Nf3|Develops.
    d6|Stops e5.|d6e5
    Bc4|Aims at f7.|c4f7
    e6|Blocks the diagonal.
    O-O|White castles.
    Nf6|Develops.
    Qe2|Makes room for the rook.|f1d1
    Be7|Prepares to castle.
    Rd1|The rook stands opposite the black queen.|d1d8`,
  'Push e5 or play Bf4 and Rac1, and use the open files.', 'Play e5 or Bd7, castle, and trade pieces to reach an ending with an extra pawn.', [
    toUse('The push to e5', `
      e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4
      Nf6|Natural, but too early. First e6.
      e5|White opens the lines.|e5f6
      dxe5|This is what White hopes for.
      Qxd8+ Nxd8
      Nb5|Threatens Nc7+.|b5c7
      Rb8
      Nxe5|White threatens mate. Black has to see it.|b5c7
      a6|Chases the knight, and that is all White needs.
      Nc7#|Checkmate. The knight on e5 takes the last squares away.|c7e8 e5d7 e5f7`),
    toAvoid('The Siberian Trap', `
      e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4
      Qc7|Black sets a trap.
      O-O Nf6 Qe2
      Ng4|Threatens more than it seems.|g4h2
      h3|The losing move. White has to play Nb5 or Rd1.
      Nd4|Attacks the queen and the knight that guards h2.|d4e2 d4f3
      Nxd4
      Qh2#|Checkmate.|h2g1 g4h2`)], [
    line('morra-nf6', 'Declined, 3… Nf6', EASY, 5, 'The position becomes an Alapin. You have the centre.', `
      Nf6|Attacks e4 instead of taking.|f6e4
      e5|Pushes the knight away.|e5f6
      Nd5|It goes to the centre.
      Nf3|Develops first.|f3d4
      e6|Supports the knight.|e6d5
      cxd4|White takes back.
      d6|Attacks e5.|d6e5
      Bc4|Develops.|c4d5
      Nc6|Black develops.
      O-O|White castles.
      Be7|Black prepares to castle.
      Qe2|Supports e5.|e2e5`,
    'Trade on d5 or d6, and attack the king’s side.', 'Castle and attack the centre pawns.'),
    line('morra-d3', 'Declined, 3… d3', EASY, 5, 'Black gives the pawn back. You get a grip on the centre.', `
      d3|Gives the pawn back and keeps the c3-pawn in the way of your knight.
      Bxd3|White takes and develops.
      Nc6|Develops.
      c4|Takes control of d5.|c4d5
      g6|Prepares Bg7.|f8g7
      Nf3|Develops.
      Bg7|Develops.
      O-O|White castles.
      d6|Solid.
      h3|Keeps a bishop out of g4.|h3g4
      Nf6|Develops.
      Nc3|White has more space.|c3d5`,
    'Play Be3 and Nd5, and use the space.', 'Play on the dark squares with Nd7 and Nc5.'),
  ]),

  opening(WD, 'open-sicilian', 'Open Sicilian', HARD, 'You want the main road against the Sicilian, with the strongest attacks.', ['e4 c5 Nf3'], `
    e4|Takes the centre.
    c5|The Sicilian.|c5d4
    Nf3|Prepares d4.|d2d4
    d6|Controls e5.|d6e5
    d4|Opens the centre.
    cxd4|Black takes.
    Nxd4|White has a strong knight and quick development.
    Nf6|Attacks e4.|f6e4
    Nc3|Protects it.|c3e4
    a6|The Najdorf: it controls b5.|a6b5
    Be3|The English Attack. White will castle on the queen’s side.
    e5|Chases the knight.|e5d4
    Nb3|It steps back.
    Be6|Controls d5.|e6d5
    f3|Protects e4 and prepares g4.|f3e4 g2g4
    Be7|Black develops.
    Qd2|Prepares to castle.
    O-O|Black castles.
    O-O-O|White castles on the other side. The race is on.
    Nbd7|Black prepares b5.|b7b5
    g4|The attack starts.|g4g5`,
  'Push g5 and h4, and open the g- or h-file.', 'Push b5 and b4, and open lines against the white king.', [
    toUse('The knight on g4', `
      e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3
      Ng4|Attacks the bishop, but forgets something.|g4e3
      Bb5+|Check, and the knight on g4 is not protected.|b5e8 d1g4
      Bd7
      Qxg4|White has won a knight. The bishop on d7 is pinned.|b5d7`),
    toAvoid('The loose e-pawn', `
      e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6
      e5|Too early: the pawn can’t be protected.
      dxe5|The pawn is gone, and the knight is attacked twice.|e5d4 d8d4`)], [
    line('open-dragon', 'Yugoslav Attack, against the Dragon', HARD, 9, 'The most dangerous plan against … g6.', `
      g6|The Dragon.|f8g7
      Be3|Prepares Qd2 and Bh6.|e3h6
      Bg7|The famous bishop.|g7d4
      f3|Keeps a knight out of g4 and protects e4.|f3e4
      O-O|Black castles.
      Qd2|Prepares Bh6.|d2h6
      Nc6|Develops.
      Bc4|Aims at f7 and stops d5.|c4f7 c4d5
      Bd7|Develops.
      O-O-O|White castles.
      Rc8|Takes the open file.|c8c4
      Bb3|Steps out of danger.
      Ne5|Goes to c4.|e5c4
      h4|White opens the h-file.|h4h5`,
    'Push h5, trade the bishop on g7 with Bh6, and attack on the h-file.', 'Play Nc4 and Rxc4, and attack on the c-file.'),
    line('open-moscow', 'Moscow, 3. Bb5+', EASY, 4, 'You want a calm game without the long main lines.', `
      Bb5+|Check, and the bishops will be traded.|b5e8
      Bd7|The simplest block.
      Bxd7+|White trades.
      Qxd7|Black takes back.
      O-O|White castles already.
      Nc6|Develops.
      c3|Prepares d4.|d2d4
      Nf6|Attacks e4.|f6e4
      Re1|Protects it.|e1e4
      e6|Solid.
      d4|White takes the centre.
      cxd4|Black trades.
      cxd4|White takes back.
      d5|Black stops the pawns.|d5e4
      e5|Gains space.|e5f6`,
    'Play Nc3 and use the space on the king’s side.', 'Move the knight, play Be7 and attack d4.'),
    line('open-rossolimo', 'Rossolimo, 3. Bb5', EASY, 3, 'You want a simple answer to 2… Nc6.', `
      Nc6|Controls d4.|c6d4
      Bb5|The Rossolimo: it may take the knight and damage the pawns.|b5c6
      g6|Prepares Bg7.
      O-O|White castles.
      Bg7|Develops.
      Re1|Supports e4 and e5.|e1e5
      Nf6|Develops.
      c3|Prepares d4.|d2d4
      O-O|Black castles.
      d4|White takes the centre.
      cxd4|Black trades.
      cxd4|White takes back.
      d5|Black hits the centre.|d5e4
      e5|Gains space.|e5f6`,
    'Play Nc3 and h3, and keep the centre.', 'Play Ne4 and Bg4, and attack d4.'),
    line('open-taimanov', 'Against 2… e6 and the Kan', MID, 3, 'You take space with c4 and keep everything under control.', `
      e6|Keeps d5 under control.
      d4|Opens the centre.
      cxd4|Black takes.
      Nxd4|White takes back.
      a6|The Kan: it controls b5.|a6b5
      Bd3|Develops and keeps c4 possible.|c2c4
      Nf6|Develops.
      O-O|White castles.
      Qc7|Controls e5.|c7e5
      Qe2|Supports e4.|e2e4
      d6|Solid.
      c4|White takes control of d5 and b5.|c4d5 c4b5
      g6|Prepares Bg7.
      Nc3|White has more space.`,
    'Play f4 or b3 and Bb2, and use the space.', 'Wait for the right moment to push b5 or d5.'),
  ]),

  opening(WD, 'against-the-french', 'Against the French Defence', EASY, 'You want a clear plan against 1… e6: space, and a strong centre.', ['e4 e6 d4 d5', 'e4 e6 d4 c5 e5'], `
    e4|Takes the centre.
    e6|The French Defence.|d7d5
    d4|Takes all of it.
    d5|Black attacks e4.|d5e4
    e5|The Advance: White gains space and shuts in the bishop on c8.
    c5|Attacks the base of the centre.|c5d4
    c3|Protects d4.|c3d4
    Nc6|Attacks it again.|c6d4
    Nf3|Protects it again.|f3d4
    Qb6|And again, with an eye on b2.|b6d4 b6b2
    a3|Prepares b4, which gains space.|b2b4
    Nh6|The knight goes to f5.|h6f5
    b4|Takes space and ends the pressure on b2.
    cxd4|Black trades.
    cxd4|White takes back.
    Nf5|Attacks d4.|f5d4
    Bb2|Protects it.|b2d4`,
  'Play Bd3 or Be2, castle and attack on the king’s side.', 'Push f6 or a5, and attack the base of the white centre.', [
    toUse('The pawn on d4', `
      e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6
      Bd3|Leaves d4 with too few protectors, on purpose.
      cxd4 cxd4
      Nxd4|Black takes the bait.
      Nxd4 Qxd4
      Bb5+|Check, and the queen on d4 is lost.|b5e8 d1d4`),
    toAvoid('The push that forgets f2', `
      e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 Bd7
      dxc5|White wins a pawn for a moment.
      Bxc5|Black takes back. Queen and bishop look at f2.|c5f2 b6f2
      b4|Gains time, but the king was the one in danger.
      Bxf2+|Check, and White can no longer castle.
      Ke2`)], [
    line('against-french-bd7', 'With 5… Bd7', EASY, 9, 'Black develops quietly. So do you.', `
      Bd7|Black prepares Rc8 or Bb5.|d7b5
      Be2|Prepares to castle.
      Nge7|Goes to f5 or g6.|e7f5
      O-O|White castles.
      Nf5|Attacks d4.|f5d4
      dxc5|White gives up the centre pawn to gain time.
      Bxc5|Black takes back.
      Bd3|Attacks the strong knight.|d3f5
      Nh4|Trades it.|h4f3
      Nbd2|Protects the knight on f3.|d2f3
      Nxf3+|Black trades.
      Nxf3|White takes back with a good position.`,
    'Play Re1 and Qe2, and use the space on the king’s side.', 'Castle, play f6 and open the f-file.'),
    line('against-french-tarrasch', 'Tarrasch, 3. Nd2', EASY, 4, 'You want to avoid the pin with Bb4.', `
      Nd2|Protects e4, and Bb4 is no longer a pin.|d2e4
      c5|Attacks the centre.|c5d4
      exd5|White trades.
      exd5|Black takes back.
      Ngf3|Develops.
      Nc6|Develops.
      Bb5|Pins the knight.|b5e8
      Bd6|Develops.
      dxc5|Leaves Black with a lone pawn.
      Bxc5|Black takes back.
      O-O|White castles.
      Ne7|Black prepares to castle.
      Nb3|Attacks the bishop and controls d4.|b3c5 b3d4
      Bd6|It steps back.
      Re1|Takes the open file.|e1e8`,
    'Put a knight on d4 and press on the lone pawn.', 'Use the open lines and play Bg4.'),
    line('against-french-exchange', 'Exchange, 3. exd5', EASY, 4, 'You want an open, simple game.', `
      exd5|White trades.
      exd5|Both sides have an open e-file.
      Nf3|Develops.
      Nf6|Develops.
      Bd3|Aims at h7.|d3h7
      Bd6|Black does the same.|d6h2
      O-O|White castles.
      O-O|Black castles.
      Bg5|Pins the knight.|g5d8
      Bg4|Black copies.|g4d1
      Nbd2|Protects the knight.|d2f3
      Nbd7|Black does the same.
      c3|Keeps d4 solid.|c3d4`,
    'Play Qc2 and Rfe1, and use the e-file.', 'Do the same. The first to trade well gets the better game.'),
  ]),

  opening(WD, 'against-the-caro-kann', 'Against the Caro-Kann', EASY, 'You want more space than your opponent, and a plan that is easy to remember.', ['e4 c6'], `
    e4|Takes the centre.
    c6|The Caro-Kann.|d7d5
    d4|Takes all of it.
    d5|Black attacks e4.|d5e4
    e5|The Advance: White gains space.
    Bf5|The bishop comes out before e6.|f5b1
    Nf3|The quiet and strong setup.
    e6|Solid.
    Be2|Prepares to castle.
    c5|Attacks the centre.|c5d4
    Be3|Protects d4.|e3d4
    cxd4|Black trades.
    Nxd4|The knight takes back and attacks the bishop.|d4f5
    Ne7|Protects it.|e7f5
    O-O|White castles.
    Nbc6|Develops.
    Bb5|Pins the knight.|b5e8`,
  'Play c4 or f4 and open the centre while Black is behind in development.', 'Play a6 and Bg6, and attack the pawn on e5.', [
    toUse('The caged bishop', `
      e4 c6 d4 d5 e5 Bf5
      h4|A move with an idea.|h4h5
      e6|Natural, but the bishop now has no way home. Black has to play h5.
      g4|Chases it.|g4f5
      Be4
      f3|Chases it again.|f3e4
      Bg6
      h5|The bishop is lost.|h5g6`),
    toAvoid('The open door', `
      e4 c6 d4 d5
      f3|A playable idea, but it weakens the king.
      dxe4 fxe4
      e5|Black opens the position.|e5d4
      dxe5|The mistake. Nf3 is right.
      Qh4+|Check.|h4e1
      g3
      Qxe4+|King and rook are attacked at once.|e4e1 e4h1`)], [
    line('against-caro-tal', 'Tal Variation, 4. h4', HARD, 6, 'You want a sharp game from the Advance.', `
      h4|Threatens g4 and h5.|g2g4
      h5|Stops it.|h5g4
      c4|Attacks the centre.|c4d5
      e6|Supports d5.|e6d5
      Nc3|Adds pressure.|c3d5
      dxc4|Black takes.
      Bxc4|White develops with the capture.
      Nd7|Develops.
      Nge2|Goes to g3 or f4.|e2g3
      Be7|Attacks h4.|e7h4`,
    'Play Ng3 and chase the bishop, then castle.', 'Put a knight on d5 and attack h4.'),
    line('against-caro-exchange', 'Exchange, 4. Bd3', EASY, 4, 'You want a simple setup that is always the same.', `
      exd5|White trades.
      cxd5|Black takes back.
      Bd3|Takes the diagonal before Black’s bishop does.|d3f5
      Nc6|Attacks d4.|c6d4
      c3|Protects it.|c3d4
      Nf6|Develops.
      Bf4|Develops outside the pawns.
      Bg4|Attacks the queen.|g4d1
      Qb3|Attacks b7 and steps away.|b3b7
      Qd7|Protects it.|d7b7
      Nd2|Develops.
      e6|Solid.
      Ngf3|Develops.
      Bxf3|Black trades.
      Nxf3|White takes back and can go to e5.|f3e5`,
    'Play Ne5 and attack on the king’s side.', 'Push b5 and b4 on the queen’s side.'),
    line('against-caro-knights', 'Two Knights, 2. Nc3 and Nf3', EASY, 2, 'You develop first and leave the centre open.', `
      Nf3|Develops.
      d5|Takes the centre.|d5e4
      Nc3|Protects e4.|c3e4
      Bg4|Pins the knight.|g4f3
      h3|Asks the bishop.|h3g4
      Bxf3|Black trades.
      Qxf3|White has the two bishops.
      e6|Solid.
      d4|Takes the centre.
      Nf6|Attacks e4.|f6e4
      Bd3|Protects it.|d3e4
      dxe4|Black takes.
      Nxe4|White takes back.
      Nxe4|Black trades.
      Qxe4|White has a small, lasting edge.`,
    'Castle, push c4 and use the two bishops.', 'Attack d4 and trade pieces.'),
    line('against-caro-panov', 'Panov Attack, 4. c4', MID, 4, 'You want open lines and an active game.', `
      exd5|White trades.
      cxd5|Black takes back.
      c4|Attacks d5.|c4d5
      Nf6|Protects it.|f6d5
      Nc3|Attacks it again.|c3d5
      e6|Protects it again.|e6d5
      Nf3|Develops.
      Bb4|Pins the knight.|b4c3
      cxd5|White trades.
      Nxd5|Black takes back and attacks c3.|d5c3
      Bd2|Protects the knight.|d2c3
      Nc6|Develops.
      Bd3|Aims at h7.|d3h7
      O-O|Black castles.
      O-O|White castles.`,
    'Use the open files and attack on the king’s side.', 'Block the lone pawn on d4 and attack it.'),
  ]),

  opening(W, 'orangutan', 'Orangutan', MID, 'You want to surprise your opponent on move one.', ['b4'], `
    b4|Gains space on the queen’s side and makes room for the bishop.|c1b2
    e5|Black takes the centre and attacks b4.|f8b4
    Bb2|Attacks e5 instead of protecting b4.|b2e5
    Bxb4|Black takes.
    Bxe5|White takes a centre pawn for a side pawn.
    Nf6|Develops.
    c4|Controls d5.|c4d5
    O-O|Black castles.
    e3|Frees the bishop.
    d5|Black takes the centre.|d5c4
    cxd5|White trades.
    Nxd5|Black takes back.
    Nf3|Develops and protects the bishop.|f3e5
    Nc6|Attacks it.|c6e5
    Bb2|It goes back to the long diagonal.|b2g7
    Re8|Takes the open file.
    Be2|Prepares to castle.`,
  'Castle, push d4 and use the extra pawn in the centre.', 'Use the lead in development, and push c5.', [
    toUse('The corner', `
      b4 e5 Bb2 Bxb4 Bxe5
      Nc6|Develops and attacks the bishop, but forgets what it was looking at.
      Bxg7|The bishop takes and attacks the rook, which can’t move away.|g7h8`),
    toAvoid('Two pieces on one file', `
      b4 e5 Bb2 Bxb4 Bxe5 Nf6
      e4|Takes the centre, but bishop and pawn now stand in front of the king.
      Qe7|Attacks both.|e7e5 e7e4
      Bb2
      Nxe4|Black wins a pawn, and the white king is in danger.|e7e1`)], [
    line('orangutan-d5', 'Against 1… d5', EASY, 1, 'Black keeps it simple. You have space on the queen’s side.', `
      d5|Takes the centre.
      Bb2|The bishop takes the long diagonal.|b2g7
      Nf6|Develops.
      e3|Protects b4 with the bishop on f1.|f1b4
      Bf5|Develops.
      Nf3|Develops.
      e6|Attacks b4.|f8b4
      a3|Protects it.|a3b4
      Be7|Develops.
      c4|Attacks the centre.|c4d5
      c6|Supports d5.|c6d5
      Nc3|Develops.`,
    'Push c5 or b5 and gain space.', 'Push a5 and attack the pawn on b4.'),
    line('orangutan-d6', 'With 2… d6', EASY, 3, 'Black protects e5 and builds like in the King’s Indian.', `
      d6|Protects e5.|d6e5
      c4|Gains more space.
      Nf6|Develops.
      e3|Protects b4.|f1b4
      g6|Prepares Bg7.|f8g7
      Nf3|Develops.
      Bg7|Develops.
      Be2|Prepares to castle.
      O-O|Black castles.
      O-O|White castles.
      Re8|Supports e5.|e8e5
      d3|Solid.`,
    'Push c5 or a4 and attack on the queen’s side.', 'Push e4 or c6 and d5.'),
  ]),
];
