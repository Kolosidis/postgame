// Openings for Black, in the form of more-openings.js.
import { AVOID, D4, E4, EASY, HARD, line, MID, opening, OTHER, same, toAvoid, toUse, USE } from './more-openings.js';

export const BLACK = [
  opening(E4, 'against-the-italian', 'Two Knights Defence', MID, 'You answer 1… e5 and want active play against the Italian Game.', ['e4 e5 Nf3 Nc6 Bc4'], `
    e4|White takes the centre.
    e5|Black takes an equal share.
    Nf3|White attacks e5.|f3e5
    Nc6|Protects it.|c6e5
    Bc4|The Italian: White looks at f7.|c4f7
    Nf6|The Two Knights: attack e4 at once.|f6e4
    d3|White protects it.|d3e4
    Bc5|Develops and looks at f2.|c5f2
    c3|White prepares d4.|d2d4
    d6|Protects e5.|d6e5
    O-O|White castles.
    O-O|Black castles.
    Re1|White supports e4.|e1e4
    a6|Makes a retreat square for the bishop.|c5a7
    Bb3|White steps back in time.
    Ba7|So does Black, before d4 comes.|a7f2
    h3|White keeps a piece out of g4.|h3g4
    h6|Black does the same with g5.|h6g5`,
  'Play Nbd2, f1 and g3, and push d4.', 'Play Re8 and Be6, and push d5 when it works.', [
    toUse('The pawn on e4', `
      e4 e5 Nf3 Nc6 Bc4 Nf6
      Nc3|White protects e4, or so it looks.
      Nxe4|Black takes anyway.
      Bxf7+|White is afraid of the fork on d5 and takes first. It only helps Black.
      Kxf7
      Nxe4
      d5|Black has the centre and two bishops. The king is safe enough.|d5e4`),
    same('italian-game', 0, AVOID)], [
    line('against-italian-ng5', 'With 4. Ng5', HARD, 6, 'White attacks f7. You give a pawn and take over the game.', `
      Ng5|Attacks f7 twice.|g5f7 c4f7
      d5|The only good way: block the bishop.|d5c4
      exd5|White takes.
      Na5|The right move. Taking on d5 is risky.|a5c4
      Bb5+|White saves the bishop with check.|b5e8
      c6|Offers a pawn for quick development.
      dxc6|White takes.
      bxc6|Black takes back and attacks the bishop.|c6b5
      Be2|It steps back.
      h6|Chases the knight.|h6g5
      Nf3|It goes back.
      e4|Chases it again.|e4f3
      Ne5|It jumps forward.
      Bd6|And is attacked once more. Black has great activity.|d6e5`,
    'Play d4 or f4, castle and keep the extra pawn.', 'Castle, play Qc7 and use the open lines.'),
    line('against-italian-d4', 'With 4. d4', MID, 6, 'White opens the centre. Take everything and stay calm.', `
      d4|White opens the centre.|d4e5
      exd4|Black takes.
      O-O|White castles and waits.
      Nxe4|Black takes a second pawn.
      Re1|Pins the knight.|e1e4
      d5|Protects it and attacks the bishop.|d5c4
      Bxd5|White starts a small combination.
      Qxd5|Black takes the bishop.
      Nc3|Attacks the queen. No black pawn can take it.|c3d5
      Qa5|A safe square.|a5e1
      Nxe4|White has the piece back.
      Be6|Blocks the file. Black keeps an extra pawn.`,
    'Win the pawn back with Neg5 or Bd2.', 'Castle on the queen’s side and keep the pawn on d4.'),
    line('against-evans', 'Evans Gambit, with 3… Bc5', MID, 5, 'If you prefer 3… Bc5, this is the gambit you have to know.', `
      Bc5|Black develops the bishop first.|c5f2
      b4|White offers a pawn for time.|b4c5
      Bxb4|Take it.
      c3|White attacks the bishop.|c3b4
      Ba5|A good square: it pins the pawn on c3 later.|a5e1
      d4|White opens the centre.|d4e5
      d6|The safe answer. It holds e5.|d6e5
      Qb3|Attacks f7.|b3f7
      Qd7|Protects f7. It looks odd, but it is strong.|d7f7
      dxe5|White takes.
      Bb6|The bishop comes back in time.|b6f2`,
    'Use the open lines and the lead in development.', 'Play Na5 to trade the bishop on c4, then enjoy the better pawns.'),
    line('against-four-knights', 'Against the Four Knights', EASY, 4, 'White plays 3. Nc3 instead. You copy, then take the lead.', `
      Nc3|White develops the other knight.
      Nf6|So does Black.|f6e4
      Bb5|White attacks the knight.|b5c6
      Bb4|Black copies.|b4c3
      O-O|White castles.
      O-O|Black castles.
      d3|White protects e4.
      d6|Black protects e5.
      Bg5|White pins the knight.|g5f6
      Bxc3|Trade before Nd5 comes.
      bxc3|White takes back.
      Qe7|Prepares Nd8 and Ne6.|c6d8 d8e6`,
    'Play Re1 and d4.', 'Play Nd8 and Ne6 to chase the bishop.', [], ['e4 e5 Nf3 Nc6 Nc3', 'e4 e5 Nf3 Nf6 Nc3 Nc6']),
  ]),

  opening(E4, 'against-the-ruy-lopez', 'Against the Ruy Lopez', MID, 'You answer 1… e5 and want to meet the most classic opening with confidence.', ['e4 e5 Nf3 Nc6 Bb5'], `
    e4|White takes the centre.
    e5|Black takes an equal share.
    Nf3|White attacks e5.|f3e5
    Nc6|Protects it.|c6e5
    Bb5|The Ruy Lopez: pressure on the protector.|b5c6
    a6|Asks the bishop.|a6b5
    Ba4|It keeps the pressure.|a4c6
    Nf6|Attacks e4.|f6e4
    O-O|White castles.
    Be7|The closed defence: castle first.
    Re1|White protects e4 and now threatens e5.|e1e4
    b5|Ends the pressure on the knight.|b5a4
    Bb3|It steps back.|b3f7
    d6|Protects e5.|d6e5
    c3|White prepares d4.|d2d4
    O-O|Black castles.
    h3|White keeps a bishop out of g4.|h3g4
    Na5|The Chigorin: chase the bishop and free the c-pawn.|a5b3
    Bc2|It steps back.
    c5|Gains space.|c5d4
    d4|White takes the centre.|d4e5
    Qc7|Protects e5.|c7e5`,
  'Bring the knight from b1 to g3 by way of d2 and f1, and attack the king.', 'Trade on d4 and use the c-file, or hold e5 and wait.', [
    same('ruy-lopez', 1, USE), same('ruy-lopez', 0, AVOID)], [
    line('against-ruy-berlin', 'Berlin Defence', EASY, 5, 'You want a solid wall that champions trust.', `
      Nf6|Attacks e4 at once.|f6e4
      O-O|White castles and lets Black take.
      Nxe4|Take it.
      d4|White opens the centre.|d4e5
      Nd6|Attacks the bishop.|d6b5
      Bxc6|White trades.
      dxc6|Take towards the open lines.
      dxe5|White attacks the knight.|e5d6
      Nf5|A good square.
      Qxd8+|White trades queens.
      Kxd8|Black can’t castle, but without queens the king is safe.
      Nc3|White develops.
      Ke8|The king steps off the open file.`,
    'Use the extra pawn on the king’s side and push e6 at the right moment.', 'Use the two bishops and block the pawn on e5.'),
    line('against-ruy-marshall', 'Marshall Attack', HARD, 13, 'You give a pawn for a strong attack on the king.', `
      O-O|Castles first and hides the idea.
      c3|White prepares d4.
      d5|The Marshall: a pawn for an attack.|d5e4
      exd5|White takes.
      Nxd5|Black takes back.
      Nxe5|White wins the pawn.
      Nxe5|Black trades.
      Rxe5|White takes back.|e5d5
      c6|Protects the knight.|c6d5
      d4|White takes the centre.
      Bd6|Chases the rook and looks at h2.|d6e5 d6h2
      Re1|It steps back.
      Qh4|The attack starts.|h4h2
      g3|White must block.
      Qh3|The queen stays close to the king.|h3g2`,
    'Play Be3 and Qd3, and trade the attackers.', 'Play Bg4 and bring the rooks to e8 and e6.'),
    line('against-ruy-open', 'Open Variation', MID, 9, 'You want active pieces instead of a closed game.', `
      Nxe4|Take the pawn.
      d4|White opens the centre.|d4e5
      b5|Push the bishop away first.|b5a4
      Bb3|It steps back.
      d5|Protects the knight.|d5e4
      dxe5|White takes back.
      Be6|Protects d5.|e6d5
      Nbd2|White asks the knight.|d2e4
      Nc5|It attacks the bishop.|c5b3
      c3|White makes room for it.|b3c2
      d4|Opens the d-file before White is ready.|d4c3`,
    'Attack the knight and push f4 and f5.', 'Use the active pieces and the d-file.'),
    line('against-ruy-exchange', 'Against the Exchange Variation', EASY, 6, 'White trades on c6. You get the two bishops.', `
      Bxc6|White damages your pawns.
      dxc6|Take this way: it opens lines for the bishop and queen.
      O-O|Now e5 is really attacked.|f3e5
      f6|The simplest way to protect it.|f6e5
      d4|White opens the centre.|d4e5
      exd4|Take.
      Nxd4|White takes back.
      c5|Chases the knight.|c5d4
      Nb3|It steps back.
      Qxd1|Trade queens.
      Rxd1|White takes back.
      Bg4|Attacks the rook.|g4d1
      f3|White blocks.
      Be6|A good square for the bishop.|e6b3`,
    'Use the extra pawn on the king’s side in the ending.', 'Keep both bishops and castle long.'),
    line('against-ruy-classical', 'Classical, 3… Bc5', EASY, 5, 'You want simple development, like in the Italian Game.', `
      Bc5|Develops to an active square.|c5f2
      O-O|White castles.
      Nf6|Attacks e4.|f6e4
      c3|White prepares d4.|d2d4
      O-O|Black castles.
      d4|White takes the centre.|d4c5
      Bb6|The bishop keeps the pressure on d4.|b6d4
      Bg5|White pins the knight.|g5d8
      h6|Asks the bishop.|h6g5
      Bh4|It stays.
      d6|Protects e5.|d6e5`,
    'Keep the centre and play Qd3 and Nbd2.', 'Play Bd7 and Re8, and hold e5.'),
  ]),

  opening(E4, 'philidor-defence', 'Philidor Defence', EASY, 'You want a compact position without sharp lines.', ['e4 e5 Nf3 d6', 'e4 d6 d4 e5 Nf3', 'e4 d6 d4 Nf6 Nc3 e5'], `
    e4|White takes the centre.
    e5|Black takes an equal share.
    Nf3|White attacks e5.|f3e5
    d6|Protects it with a pawn.|d6e5
    d4|White takes more of the centre.|d4e5
    Nf6|Attacks e4.|f6e4
    Nc3|White protects it.|c3e4
    Nbd7|Holds e5 firmly.|d7e5
    Bc4|White looks at f7.|c4f7
    Be7|Prepares to castle.
    O-O|White castles.
    O-O|Black castles.
    a4|White stops b5.|a4b5
    c6|Controls d5 and prepares Qc7.|c6d5
    Re1|White supports e4.|e1e4
    b6|The bishop will go to b7.|c8b7`,
  'Use the extra space, play h3 and Be3, and keep the centre.', 'Play Bb7 and Qc7, then push b5 or trade on d4.', [
    toUse('The sacrifice that goes too far', `
      e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7
      Bxf7+|White attacks at once.|f7e8
      Kxf7
      Ng5+|The point: the knight goes to e6.|g5f7 g5e6
      Kg8|The right square.
      Ne6|The queen is attacked and seems lost.|e6d8
      Qe8
      Nxc7|Now queen and rook are attacked.|c7e8 c7a8
      Qg6|The queen joins the attack instead.|g6g2
      Nxa8
      Qxg2|White has a rook more for the moment, but the king is in the open and the knight on a8 will fall.|g2h1`),
    toAvoid('The order of the knights', `
      e4 e5 Nf3 d6 d4
      Nd7|Possible, but it needs care.
      Bc4|White looks at f7.|c4f7
      Be7|The mistake. Black has to play c6 first.
      dxe5
      dxe5|Natural, and losing. Taking with the knight costs only a pawn.
      Qd5|Mate on f7 is threatened, and there is no good defence.|d5f7 c4f7`)], [
    line('philidor-exchange', 'With 3… exd4', EASY, 5, 'You give up the centre and develop quickly.', `
      exd4|Take.
      Nxd4|White takes back.
      Nf6|Attacks e4.|f6e4
      Nc3|White protects it.
      Be7|Prepares to castle.
      Be2|White does the same.
      O-O|Black castles.
      O-O|White castles.
      Re8|Presses on e4.|e8e4
      f4|White gains space.
      Bf8|Opens the file for the rook.|e8e4`,
    'Play Bf3 and use the space.', 'Press on e4, and push c5 or d5 when possible.'),
    line('philidor-dxe5', 'With 4. dxe5', MID, 6, 'White takes at once. Answer with the knight.', `
      dxe5|White opens the centre.|e5f6
      Nxe4|The right answer.
      Qd5|Attacks the knight.|d5e4
      Nc5|A safe square.
      Bg5|White develops with an attack on the queen.|g5d8
      Be7|Blocks.
      exd6|White takes.
      Qxd6|Black takes back.
      Nc3|White develops.
      O-O|Black castles. White is a little more active, but Black is solid.`,
    'Castle long and attack quickly.', 'Trade queens or bishops, and play Nc6 and Be6.'),
  ]),

  opening(E4, 'modern-defence', 'Modern Defence', MID, 'You let White build a big centre, and attack it from the side.', ['e4 g6', 'd4 g6 e4 Bg7'], `
    e4|White takes the centre.
    g6|The bishop will go to g7.|f8g7
    d4|White takes all of the centre.
    Bg7|It looks at d4.|g7d4
    Nc3|White develops.
    d6|Controls e5.|d6e5
    Be3|White plans Qd2 and Bh6.|e3h6
    a6|Prepares b5. Castling can wait.|b7b5
    Qd2|White goes on.
    b5|Gains space on the queen’s side.
    f3|White protects e4.|f3e4
    Nd7|Develops and supports c5.|d7c5
    O-O-O|White castles long.
    Bb7|Looks at e4.|b7e4
    h4|White attacks.|h4h5
    h5|Stops it.|h5g4`,
  'Play Nh3 and g4, and attack the king’s side.', 'Push c5 or b4, and attack the white king before you castle.', [
    toUse('The pawn on d4', `
      e4 g6 d4 Bg7 c4 d6 Nc3 Nc6
      Nf3|White develops.
      Bg4|Attacks the knight that protects d4.|g4f3
      Be2|White develops and forgets the pawn.
      Bxf3|Removes the protector.
      Bxf3
      Nxd4|Black has won a centre pawn.|g7d4`),
    same('pirc-defence', 1)], [
    line('modern-austrian', 'With 4. f4', MID, 6, 'White takes a lot of space. You attack it from the side.', `
      f4|Three pawns in the centre.|f4e5
      a6|Prepares b5.|b7b5
      Nf3|White develops.
      b5|Gains space.
      Bd3|White protects e4.|d3e4
      Bb7|Looks at e4.|b7e4
      Be3|White supports d4.
      Nd7|Supports c5.|d7c5
      O-O|White castles.
      c5|Attacks the centre.|c5d4`,
    'Push e5 and open the centre.', 'Attack d4 and e4, and develop the knight to h6 or f6.'),
    line('modern-averbakh', 'With 3. c4', MID, 4, 'White builds like against the King’s Indian. Attack d4 at once.', `
      c4|White gains space.
      d6|Controls e5.
      Nc3|White develops.
      Nc6|Attacks d4.|c6d4
      Be3|White protects it.|e3d4
      e5|Attacks it again.|e5d4
      d5|White pushes past.|d5c6
      Nce7|The knight steps back and supports f5.|f7f5
      g4|White tries to stop f5.|g4f5
      f5|Push it anyway.|f5e4`,
    'Use the space and attack on the king’s side.', 'Open the f-file and use the dark squares.'),
  ]),

  opening(E4, 'nimzowitsch-defence', 'Nimzowitsch Defence', MID, 'You want to take your opponent out of their preparation on move one.', ['e4 Nc6'], `
    e4|White takes the centre.
    Nc6|Develops and controls d4 and e5.|c6d4 c6e5
    d4|White takes all of the centre.
    d5|Black attacks it at once.|d5e4
    e5|White pushes past.
    Bf5|The bishop comes out before e6.
    c3|White supports d4.|c3d4
    e6|Solid.
    Nf3|White develops.
    f6|Attack the centre at once.|f6e5
    Bb5|White pins the knight.|b5e8
    Ne7|Protects it.|e7c6
    O-O|White castles.
    a6|Asks the bishop.|a6b5
    Be2|It steps back.
    Ng6|Presses on e5.|g6e5`,
  'Trade on f6 and use the squares e5 and c5.', 'Trade on e5, then play Bd6 or Be7 and castle.', [
    toUse('The queen can wait', `
      e4 Nc6 d4 d5 exd5 Qxd5
      Nc3|White chases the queen and forgets d4.|c3d5
      Qxd4|Black takes a pawn. If White trades queens, the knight comes to d4 and attacks c2.|c6d4`),
    toAvoid('The knight on d4', `
      e4 Nc6 d4 e5
      d5|White pushes the knight.|d5c6
      Nd4|It looks active, but there is no way back. It has to go to e7.
      c3|The knight is attacked and has only one square.|c3d4
      Nb5
      Bxb5|And there it is taken.`)], [
    line('nimzowitsch-exd5', 'With 3. exd5', EASY, 4, 'Like a Scandinavian, with a knight already on c6.', `
      exd5|White trades.
      Qxd5|The queen comes out and attacks d4.|d5d4
      Nf3|White protects it.|f3d4
      Bg4|Attacks the protector.|g4f3
      Be2|White breaks the pin.
      O-O-O|Black castles at once and presses on d4.|d8d4
      Nc3|White chases the queen.|c3d5
      Qa5|It stays active.
      Be3|White protects d4.
      Nf6|Develops.`,
    'Castle and attack the king on c8 with b4.', 'Push e5 and open the d-file.'),
    line('nimzowitsch-nf3', 'With 2. Nf3', EASY, 2, 'If you don’t want 2… e5, this is your setup.', `
      Nf3|White develops and hopes for e5.
      d6|Keeps your own plan.
      d4|White takes the centre.
      Nf6|Attacks e4.|f6e4
      Nc3|White protects it.
      Bg4|Pins the knight.|g4f3
      Be3|White supports d4.|e3d4
      a6|Keeps a bishop out of b5.|a6b5
      h3|White asks the bishop.|h3g4
      Bxf3|Trade it.
      Qxf3|White takes back.
      e5|Hit the centre.|e5d4`,
    'Push d5 and use the two bishops and the space.', 'If White pushes d5, play Nd4 or Ne7. Then g6 and Bg7.'),
  ]),

  opening(E4, 'owens-defence', 'Owen’s Defence', MID, 'You like a bishop on b7 against everything.', ['e4 b6', 'd4 b6 e4 Bb7'], `
    e4|White takes the centre.
    b6|The bishop will go to b7.|c8b7
    d4|White takes all of the centre.
    Bb7|Attacks e4.|b7e4
    Bd3|White protects it.|d3e4
    e6|Solid.
    Nf3|White develops.
    c5|Attacks the centre.|c5d4
    c3|White protects d4.|c3d4
    Nf6|Attacks e4 again.|f6e4
    Qe2|White protects it again.|e2e4
    Be7|Prepares to castle.
    O-O|White castles.
    Nc6|Presses on d4.|c6d4
    a3|White keeps a knight out of b4.|a3b4
    O-O|Black castles.`,
  'Keep the centre and push e5 when it gains time.', 'Trade on d4 and play Na5 or d5, and use the c-file.', [
    toUse('The bishop on e4', `
      e4 b6 d4 Bb7 Nc3 e6 Nf3
      Bb4|Pins the knight that protects e4.|b4c3
      Be2|White develops and forgets the pawn.
      Bxc3+|Removes the protector.
      bxc3
      Bxe4|A centre pawn for free.`),
    toAvoid('The open king', `
      e4 b6 d4 Bb7 Bd3
      f5|Black tries to win the g-pawn and the rook. It is far too risky.
      exf5
      Bxg2|The rook on h1 is attacked.|g2h1
      Qh5+|White doesn’t care.|h5e8
      g6
      fxg6
      Nf6|Attacks the queen, and loses. Bg7 is better.
      gxh7+|Check from the bishop on d3.|d3e8
      Nxh5
      Bg6#|Checkmate.|g6e8`)], [
    line('owens-nc3', 'With 3. Nc3', EASY, 4, 'White protects e4 with the knight. Pin it.', `
      Nc3|White protects e4.|c3e4
      e6|Frees the bishop.|f8b4
      Nf3|White develops.
      Bb4|Pins the knight.|b4c3
      Bd3|White protects e4 again.|d3e4
      Nf6|Attacks it again.|f6e4
      Bg5|White pins the knight.|g5f6
      h6|Asks the bishop.|h6g5
      Bxf6|White trades.
      Bxc3+|First take with check.
      bxc3|White takes back.
      Qxf6|Black has healthy pawns and active pieces.`,
    'Castle and use the strong centre.', 'Push d6 and e5, or c5, and block the white pawns.'),
  ]),

  opening(D4, 'against-the-london', 'Against the London System', EASY, 'You meet the London all the time and want a plan that bothers it.', ['d4 d5 Bf4', 'd4 d5 Nf3 Nf6 Bf4', 'd4 Nf6 Bf4', 'd4 Nf6 Nf3 d5 Bf4'], `
    d4|White takes the centre.
    d5|Black takes an equal share.
    Bf4|The London.
    Nf6|Develops.
    e3|White supports d4.|e3d4
    c5|Attack the centre at once.|c5d4
    c3|White protects it.|c3d4
    Nc6|Press on d4.|c6d4
    Nd2|White develops.
    Qb6|The move that bothers the London: b2 has lost its bishop.|b6b2
    Qb3|White offers a trade.|b3b6
    c4|Gain space and chase the queen.|c4b3
    Qc2|White controls f5.|c2f5
    g6|Prepares Bf5 with gain of time.|c8f5
    Ngf3|White develops.
    Bf5|Now it works.|f5c2
    Qc1|The queen has to hide.
    Nh5|Chase the bishop too.|h5f4
    Bg3|It steps back.
    Bg7|Develop.`,
  'Push e4 after Be2 and O-O, to free the pieces.', 'Play on the queen’s side with b5, a5 and b4.', [
    same('london-queen-b6', 0, USE),
    same('london-system', 0, AVOID)], [
    line('against-london-bd6', 'With … Bd6', EASY, 4, 'You want the simplest setup: trade the London bishop.', `
      e3|White supports d4.
      e6|Frees the bishop.
      Nf3|White develops.
      Bd6|Offers a trade.|d6f4
      Bg3|White keeps the tension.
      O-O|Black castles.
      Bd3|White aims at h7.|d3h7
      c5|Attacks the centre.|c5d4
      c3|White protects it.
      b6|Prepares Ba6.|c8a6
      Nbd2|White develops.
      Ba6|Trades White’s best bishop.|a6d3`,
    'Put a knight on e5 and attack the king.', 'Trade the bishops and play Nc6 and Rc8.'),
    line('against-london-g6', 'With … g6', MID, 1, 'You like the King’s Indian setup against everything.', `
      Nf6|Develops and keeps the centre open.
      Bf4|The London.
      g6|Prepares Bg7.|f8g7
      e3|White supports d4.
      Bg7|Develops.
      Nf3|White develops.
      O-O|Black castles.
      Be2|White prepares to castle.
      d6|Controls e5.|d6e5
      O-O|White castles.
      c5|Attacks the centre.|c5d4
      c3|White protects it.
      Qb6|Attacks b2.|b6b2
      Qb3|White offers a trade.
      Nc6|Develops.`,
    'Play h3 and a4, and gain space on the queen’s side.', 'Push e5 or play Be6 and c4.'),
  ]),

  opening(D4, 'queens-gambit-accepted-black', 'Queen’s Gambit Accepted', MID, 'You take the pawn, give it back, and get free development.', ['d4 d5 c4 dxc4'], `
    d4|White takes the centre.
    d5|Black takes an equal share.
    c4|The Queen’s Gambit.|c4d5
    dxc4|Take it. The plan is not to keep it, but to win time.
    Nf3|White stops e5.|f3e5
    Nf6|Stops e4.|f6e4
    e3|White attacks the pawn.|f1c4
    e6|Frees the bishop.
    Bxc4|White has the pawn back.
    c5|Attack the centre.|c5d4
    O-O|White castles.
    a6|Prepares b5.|b7b5
    Qe2|White prepares Rd1.|f1d1
    b5|Gains time.|b5c4
    Bb3|It steps back.
    Bb7|A great diagonal.|b7f3
    Rd1|White presses on the d-file.|d1d8
    Nbd7|Develops and protects c5.|d7c5
    Nc3|White develops.
    Qb6|Connects everything and presses on d4.|b6d4`,
  'Push e4 or d5 before Black has castled.', 'Play Be7 and castle, and use the bishop on b7.', [
    toUse('The greedy centre', `
      d4 d5 c4 dxc4
      e4|White takes everything at once.
      e5|Hit it right away.|e5d4
      dxe5|Natural, but it gives Black an easy game. Nf3 is right.
      Qxd1+
      Kxd1|White can no longer castle.
      Nc6|Attacks e5, and Black will soon castle long with check.|c6e5`),
    same('queens-gambit', 0, AVOID)], [
    line('qga-black-e4', 'With 3. e4', HARD, 4, 'White takes the whole centre. Answer with e5.', `
      e4|White takes everything.
      e5|Hit it at once.|e5d4
      Nf3|White develops.
      exd4|Take.
      Bxc4|White takes back and looks at f7.|c4f7
      Nc6|Protects d4.|c6d4
      O-O|White castles.
      Be6|Offers a trade.|e6c4
      Bxe6|White trades.
      fxe6|The e-pawn now controls d5 and f5.|e6d5
      Qb3|Attacks e6 and b7.|b3e6 b3b7
      Qd7|Protects both.|d7e6 d7b7`,
    'Win the pawn back with Qxb7 or Ng5.', 'Castle long and push the d-pawn.'),
    line('qga-black-e3', 'With 3. e3', EASY, 4, 'White takes back at once. You get the centre push for free.', `
      e3|White attacks the pawn.|f1c4
      e5|The best answer.|e5d4
      Bxc4|White takes back.
      exd4|Open the centre.
      exd4|White takes back.
      Nf6|Develops. Be careful with Qb3 and Ng5.
      Nf3|White develops.
      Bd6|Develops.
      O-O|White castles.
      O-O|Black castles.
      Nc3|White develops.
      Nc6|Press on the lone pawn.|c6d4`,
    'Use the open e-file and push d5.', 'Block d5 with a knight and attack d4.'),
  ]),

  opening(D4, 'semi-slav-black', 'Semi-Slav Defence', HARD, 'You want a solid wall that can turn into a sharp fight.', ['d4 d5 c4 c6 Nf3 Nf6 Nc3 e6', 'd4 d5 c4 e6 Nc3 c6', 'd4 d5 c4 c6 Nc3 Nf6 e3 e6', 'd4 d5 c4 e6 Nf3 c6'], `
    d4|White takes the centre.
    d5|Black takes an equal share.
    c4|White attacks d5.|c4d5
    c6|Supports it.|c6d5
    Nf3|White develops.
    Nf6|Supports it again.|f6d5
    Nc3|White adds pressure.|c3d5
    e6|The Semi-Slav: a triangle of pawns.|e6d5
    e3|White protects c4.|f1c4
    Nbd7|Develops.
    Bd3|White develops.
    dxc4|Wait for this moment: the bishop has to move twice.
    Bxc4|White takes back.
    b5|Gains time.|b5c4
    Bd3|It steps back.
    Bb7|The bishop wakes up after c5.|c6c5
    O-O|White castles.
    a6|Supports b5, so c5 is possible.|a6b5
    e4|White takes the centre.|e4e5
    c5|The freeing move.|c5d4`,
  'Push e5 or d5 and open the centre.', 'Open the long diagonal and use the c-file.', [
    same('slav-black', 0),
    same('semi-slav', 0, AVOID)], [
    line('semi-slav-moscow', 'Against 5. Bg5', MID, 8, 'White pins the knight. Ask the bishop at once.', `
      Bg5|White pins the knight.|g5f6
      h6|The simple way.|h6g5
      Bxf6|White trades.
      Qxf6|Black has the two bishops.
      e3|White protects c4.
      Nd7|Develops.
      Bd3|White develops.
      dxc4|Take now.
      Bxc4|White takes back.
      g6|The bishop goes to g7.|f8g7
      O-O|White castles.
      Bg7|Looks at d4.|g7d4`,
    'Push e4 and use the lead in development.', 'Castle and push e5 or c5 for the bishops.'),
    line('semi-slav-qc2', 'Against 6. Qc2', MID, 10, 'The quiet main line. Trade on c4 and expand.', `
      Qc2|White waits with the bishop.|c2e4
      Bd6|Develops and supports e5.|d6e5
      Bd3|White develops.
      O-O|Black castles.
      O-O|White castles.
      dxc4|Now take.
      Bxc4|White takes back.
      b5|Gains time.|b5c4
      Be2|It steps back.
      Bb7|Develops.
      Rd1|White supports the centre.
      Qc7|Prepares c5 and e5.|c7e5`,
    'Push e4 and keep the centre.', 'Push c5 or e5 and open the position.'),
  ]),

  opening(D4, 'tarrasch-black', 'Tarrasch Defence', MID, 'You accept a lone pawn and get free, active pieces.', ['d4 d5 c4 e6 Nc3 c5', 'd4 d5 c4 e6 Nf3 c5', 'd4 Nf6 c4 e6 Nf3 d5 Nc3 c5'], `
    d4|White takes the centre.
    d5|Black takes an equal share.
    c4|White attacks d5.|c4d5
    e6|Supports it.|e6d5
    Nc3|White adds pressure.|c3d5
    c5|The Tarrasch: attack d4 at once.|c5d4
    cxd5|White trades.
    exd5|Take back with the pawn.
    Nf3|White develops.
    Nc6|Press on d4.|c6d4
    g3|The bishop goes to g2 and attacks d5.|f1g2
    Nf6|Protects d5.|f6d5
    Bg2|White develops.|g2d5
    Be7|Prepares to castle.
    O-O|White castles.
    O-O|Black castles.
    Bg5|White attacks the protector.|g5f6
    cxd4|Trade.
    Nxd4|White blocks the lone pawn.
    h6|Asks the bishop.|h6g5
    Be3|It protects d4.|e3d4
    Re8|Takes the open file.|e8e3`,
  'Block the pawn on d5, trade pieces and attack it.', 'Use the squares e4 and c4 and the open files. Avoid trades.', [
    same('queens-gambit-declined', 0),
    toAvoid('The pawn on d5', `
      d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O Bg5
      Be6|Solid, but now White wins something.
      dxc5
      Bxc5|Black takes back and loses the protector of f6.
      Bxf6|White removes the knight that protects d5.
      Qxf6
      Nxd5|And takes the pawn with an attack on the queen.|d5f6`)], [
    line('tarrasch-black-dxc5', 'With 9. dxc5', MID, 16, 'White takes on c5. Push the pawn forward.', `
      dxc5|White opens the centre.
      Bxc5|Take back.
      Bg5|Attacks the protector of d5.|g5f6
      d4|Push it out of danger and gain space.|d4c3
      Bxf6|White trades.
      Qxf6|Black takes back.
      Nd5|The knight attacks the queen.|d5f6
      Qd8|It steps back. The pawn on d4 takes space.`,
    'Block the pawn with Nd2 and Nb3.', 'Play Re8 and Bb6, and press on e2.'),
    line('tarrasch-black-e3', 'With e3', EASY, 6, 'The quiet line. Both sides develop and wait.', `
      e3|White keeps it simple.
      Nf6|Develops.
      Nf3|White develops.
      Nc6|Develops.
      a3|White prepares to take on c5 and push b4.|b2b4
      a6|Black does the same.|b7b5
      dxc5|White takes first.
      Bxc5|Take back.
      b4|White gains time.|b4c5
      Ba7|The bishop stays on the diagonal to f2.|a7f2
      Bb2|White develops.
      O-O|Black castles.`,
    'Press on d5 and use the long diagonal.', 'Push d4 when it is ready.'),
    line('tarrasch-black-schara', 'Schara Gambit', HARD, 7, 'You give a pawn to surprise White and attack.', `
      cxd4|Take instead of trading back.
      Qxd4|White takes.
      Nc6|Gains time. The pawn on d5 is pinned.|c6d4
      Qd1|The queen goes home.
      exd5|Now take back.
      Qxd5|White wins a pawn.
      Bd7|Keep the queens on. You want to attack.
      Nf3|White develops.
      Nf6|Gains time.|f6d5
      Qd1|The queen goes home again.
      Bc5|Black has five moves of development for the pawn.|c5f2`,
    'Play e3 and Be2, castle and keep the pawn.', 'Play Qe7 and castle long with an attack.'),
  ]),

  opening(D4, 'bogo-indian', 'Bogo-Indian Defence', EASY, 'You like the Nimzo-Indian, but White played 3. Nf3.', ['d4 Nf6 c4 e6 Nf3 Bb4+', 'd4 e6 c4 Bb4+', 'd4 Nf6 c4 e6 g3 Bb4+'], `
    d4|White takes the centre.
    Nf6|Controls e4.|f6e4
    c4|White gains space.
    e6|Frees the bishop.|f8b4
    Nf3|White avoids the Nimzo-Indian.
    Bb4+|Check anyway.|b4e1
    Bd2|The most common block.|d2b4
    Qe7|Protects the bishop.|e7b4
    g3|White prepares Bg2.
    Nc6|Prepares d6 and e5.|c6d4
    Bg2|White develops.
    Bxd2+|Trade now.
    Nbxd2|White takes back.
    d6|Prepares e5.|e6e5
    O-O|White castles.
    O-O|Black castles.
    e4|White takes the centre.
    e5|Black takes a share.|e5d4
    d5|White gains space.|d5c6
    Nb8|The knight goes to c5 by way of a6 or d7.|b8d7`,
  'Push b4 and c5 on the queen’s side.', 'Play a5 and Na6 to c5, and trade the light-squared bishops.', [
    same('queens-indian', 0),
    same('queens-indian', 1)], [
    line('bogo-nbd2', 'With 4. Nbd2', EASY, 6, 'White wants the bishop. You get time in return.', `
      Nbd2|White wants to win the two bishops.
      O-O|Black castles.
      a3|Asks the bishop.|a3b4
      Bxd2+|Trade.
      Bxd2|White has the two bishops.
      b6|Controls e4.|c8b7
      Bg5|White pins the knight.|g5f6
      Bb7|Develops.|b7e4
      e3|White supports d4.
      d6|Solid.
      Bd3|White develops.
      Nbd7|Develops and prepares e5 or c5.`,
    'Castle and use the two bishops.', 'Play h6 and c5, and use the lead in development.'),
    line('bogo-a5', 'With 4… a5', MID, 7, 'You protect the bishop and gain space.', `
      a5|Protects the bishop with a pawn.|a5b4
      g3|White prepares Bg2.
      d6|Prepares e5.|e6e5
      Bg2|White develops.
      Nbd7|Supports e5.|d7e5
      O-O|White castles.
      e5|Takes a share of the centre.|e5d4
      Bxb4|White trades.
      axb4|The pawn keeps the knight out of c3.|b4c3
      Qd2|Attacks it.|d2b4
      c5|Protects it.|c5b4`,
    'Push a3 to open the a-file, and attack b4.', 'Use the space and castle.'),
  ]),

  opening(D4, 'chigorin-defence', 'Chigorin Defence', MID, 'You want active pieces instead of a solid wall.', ['d4 d5 c4 Nc6', 'd4 d5 Nf3 Nc6 c4'], `
    d4|White takes the centre.
    d5|Black takes an equal share.
    c4|White attacks d5.|c4d5
    Nc6|The Chigorin: develop and press on d4.|c6d4
    Nc3|White adds pressure.|c3d5
    dxc4|Take.
    Nf3|White protects d4.|f3d4
    Nf6|Develops.|f6e4
    e4|White takes the centre.
    Bg4|Attack the knight that protects d4.|g4f3
    Be3|White protects d4 again.|e3d4
    e6|Frees the other bishop.
    Bxc4|White takes back.
    Bb4|Pins the knight that protects e4.|b4c3
    Qc2|White protects it.|c2c3
    O-O|Black castles.
    Rd1|White supports the centre.|d1d4
    Bxf3|Take now.
    gxf3|The white king has lost its shelter.`,
  'Use the big centre and the two bishops.', 'Put a knight on h5 and f4, and attack the weak squares.', [
    toUse('The early knight', `
      d4 d5 c4 Nc6 cxd5 Qxd5
      Nc3|White chases the queen and forgets d4.|c3d5
      Qxd4|Black takes a pawn. Trading queens would even lose more, because the knight then attacks c2.|c6d4`),
    toAvoid('The greedy knight', `
      d4 d5 c4 Nc6 Nc3 dxc4 Nf3
      Bg4|Too early. Nf6 comes first.
      d5|White attacks the knight.|d5c6
      Bxf3
      exf3
      Ne5|Black holds on to the pawn.|e5c4
      Bf4|White attacks the knight again.|f4e5
      Ng6
      Bxc4|White does not care about the bishop.
      Nxf4
      Bb5+|Check, and Black has to give up the queen or the right to castle.|b5e8`)], [
    line('chigorin-cxd5', 'With 3. cxd5', EASY, 4, 'The queen comes out and stays there.', `
      cxd5|White trades.
      Qxd5|The queen attacks d4.|d5d4
      e3|White protects it.
      e5|Hit the centre.|e5d4
      Nc3|White chases the queen.|c3d5
      Bb4|Pin the knight, so the queen can stay.|b4c3
      Bd2|White breaks the pin.
      Bxc3|Take.
      bxc3|White gets a strong centre.
      Nf6|Develops.
      c4|White chases the queen.|c4d5
      Qd6|A good square.`,
    'Push d5 and use the two bishops.', 'Block the pawns, castle and use the knights.'),
    line('chigorin-nf3', 'With 3. Nf3', MID, 4, 'Trade the bishop for the knight and press on d4.', `
      Nf3|White protects d4.
      Bg4|Attack the protector.|g4f3
      cxd5|White trades.
      Bxf3|Take first.
      gxf3|White takes back.
      Qxd5|Attack d4.|d5d4
      e3|White protects it.
      e5|Hit the centre.|e5d4
      Nc3|White chases the queen.
      Bb4|Pin the knight.|b4c3
      Bd2|White breaks the pin.
      Bxc3|Take.
      bxc3|White takes back.
      Qd6|The queen steps out of the way of c4.`,
    'Use the two bishops and the open g- and b-files.', 'Play Nge7 and castle, and attack the broken pawns.'),
  ]),

  opening(D4, 'albin-black', 'Albin Counter-Gambit', HARD, 'You want to attack against the Queen’s Gambit. It is risky, but hard to meet.', ['d4 d5 c4 e5'], `
    d4|White takes the centre.
    d5|Black takes an equal share.
    c4|White attacks d5.|c4d5
    e5|A surprise: Black offers a pawn.|e5d4
    dxe5|White takes.
    d4|This pawn is what you get: it cramps White.
    Nf3|White attacks it.|f3d4
    Nc6|Protects it and attacks e5.|c6d4 c6e5
    g3|White prepares Bg2.
    Nge7|The knight goes to g6.|e7g6
    Bg2|White develops.
    Ng6|Attacks e5.|g6e5
    O-O|White castles.
    Ngxe5|Black has the pawn back.
    Nxe5|White trades.
    Nxe5|Black takes back and attacks c4.|e5c4`,
  'Attack the pawn on d4 with b4 or e3, and use the long diagonal.', 'Protect d4 with c5, develop and castle.', [
    same('albin-counter-gambit', 0, USE),
    toAvoid('The step to e6', `
      d4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Bg4 Bg2 Qd7 O-O O-O-O Qb3
      Bh3|Black wants to trade the bishop on g2, but leaves b7 to one piece.
      e6|The pawn attacks the queen and opens the knight’s way.|e6d7
      Bxe6
      Ne5|Now bishop and queen look at b7.|g2b7 b3b7
      Nxe5
      Qxb7#|Checkmate.|b7c8 g2b7`)], [
    line('albin-black-a3', 'With 5. a3', MID, 8, 'White plans b4. Win the pawn on e5 back.', `
      a3|White prepares b4.|b2b4
      Nge7|The knight goes to g6.|e7g6
      b4|White gains space.
      Ng6|Attacks e5.|g6e5
      Bb2|Attacks d4 and protects e5.|b2d4 b2e5
      a5|Break the pawns.|a5b4
      b5|White pushes past.|b5c6
      Ncxe5|Take the pawn back.|e5c4
      Nxe5|White trades.
      Nxe5|Take back.`,
    'Attack d4 with e3 or Qxd4.', 'Play Be6 and develop, and use the square c4.'),
    line('albin-black-e4', 'With 4. e4', MID, 6, 'White tries to keep everything. Attack it with the pieces.', `
      e4|White protects nothing and takes space.
      Nc6|Attack e5.|c6e5
      f4|White protects it.|f4e5
      g5|The sharp answer: break the chain.|g5f4
      f5|White pushes past.
      Nxe5|Take the pawn.
      Nf3|White trades a knight.|f3e5
      Bb4+|Check before taking.|b4e1
      Nbd2|White blocks.
      Nxf3+|Trade with check.
      Qxf3|White takes back.
      Nf6|Develop. The pawn on d4 is strong.`,
    'Block the pawn on d4 with Bd3.', 'Play Bd6 and g4, and castle long.'),
  ]),

  opening(OTHER, 'against-the-english', 'Against the English Opening', EASY, 'You want a simple answer to 1. c4: the Sicilian with colours reversed.', ['c4'], `
    c4|White controls d5.|c4d5
    e5|Takes the centre.
    Nc3|White controls d5 again.|c3d5
    Nf6|Develops.|f6d5
    g3|The bishop goes to g2.|f1g2
    d5|Open the centre at once.|d5c4
    cxd5|White trades.
    Nxd5|Take back.
    Bg2|White attacks the knight.|g2d5
    Nb6|A safe square that also controls d5.
    Nf3|White attacks e5.|f3e5
    Nc6|Protects it.|c6e5
    O-O|White castles.
    Be7|Prepares to castle.
    d3|White develops.
    O-O|Black castles.
    a3|White prepares b4.|b2b4
    Be6|Controls d5 and c4.|e6d5
    b4|White gains space.
    f6|Makes e5 solid.|f6e5`,
  'Push b4 and b5, and put a rook on c1.', 'Put a knight on d5 or d4, and push a5.', [
    toUse('The knight on d3', `
      c4 e5 Nc3 Nc6 e3 Nf6
      Nge2|The knight takes away the king’s last square.
      Nb4|An innocent-looking jump.|b4d3
      a3|White chases it.|a3b4
      Nd3#|Checkmate. No piece can take the knight.|d3e1`),
    toAvoid('Chasing too soon', `
      c4 e5 Nc3 Nf6 Nf3
      e4|Possible, but it has to be followed up with care.
      Ng5|Attacks the pawn.|g5e4
      h6|Chases the knight, but e4 has too few protectors. Playing b5 or c6 keeps the balance.
      Ngxe4
      Nxe4
      Nxe4|White has won a centre pawn.`)], [
    line('against-english-closed', 'Closed, with … Nc6 and … g6', EASY, 3, 'You keep the centre closed and attack on the king’s side.', `
      Nc6|Develops and controls d4.|c6d4
      g3|White prepares Bg2.
      g6|Black does the same.
      Bg2|White develops.|g2d5
      Bg7|Develops.|g7c3
      d3|White opens the way for the bishop.
      d6|Black does the same.
      Nf3|White develops.
      f5|Gains space.|f5e4
      O-O|White castles.
      Nf6|Develops.
      Rb1|White prepares b4.|b2b4
      O-O|Black castles.
      b4|White attacks on the queen’s side.
      a6|Slows it down.|a6b5`,
    'Push b5 and open the queen’s side.', 'Push f4 and g5, and attack the king.'),
    line('against-english-symmetrical', 'Symmetrical, 1… c5', EASY, 1, 'You copy White and wait for a good moment to push.', `
      c5|Controls d4.|c5d4
      Nc3|White develops.
      Nc6|Develops.
      g3|White prepares Bg2.
      g6|So does Black.
      Bg2|White develops.
      Bg7|Develops.|g7d4
      Nf3|White develops.
      e6|Prepares Nge7 and d5.|g8e7
      O-O|White castles.
      Nge7|Keeps the long diagonal open.
      d3|White waits.
      O-O|Black castles.
      Bd2|White prepares a3 and b4.
      d5|Takes the centre.|d5c4`,
    'Push a3 and b4.', 'Play b6 and Bb7, and use the centre.'),
  ]),

  opening(OTHER, 'against-the-reti', 'Against the Réti and King’s Indian Attack', EASY, 'You want a healthy setup when White only plays 1. Nf3 and g3.', ['Nf3 d5', 'g3 d5 Bg2 Nf6 Nf3', 'Nf3 Nf6 g3 d5'], `
    Nf3|White waits to see what Black does.
    d5|Takes the centre.
    g3|White prepares Bg2.
    Nf6|Develops.
    Bg2|White looks at d5.|g2d5
    c6|Makes the wall solid.|c6d5
    O-O|White castles.
    Bg4|The bishop comes out before e6.|g4f3
    d3|White prepares e4.|e2e4
    Nbd7|Supports e5.|d7e5
    Nbd2|White supports e4.
    e5|Black has the whole centre.
    e4|White hits back.|e4d5
    dxe4|Trade.
    dxe4|White takes back.
    Be7|Prepares to castle.
    h3|White asks the bishop.|h3g4
    Bxf3|Trade. The pawns on dark squares fit the other bishop.
    Qxf3|White takes back.
    O-O|Black castles with an equal game.`,
  'Play Rd1 and Nc4, and use the two bishops.', 'Play Qc7 and Rfd8, and put a knight on c5.', [
    toUse('The early gambit', `
      Nf3 d5
      e4|The Tennison Gambit: White offers a pawn.
      dxe4 Ng5
      e5|The strongest answer. Black gives the pawn back for the centre.
      Nxe4
      f5|Gains time.|f5e4
      Ng3
      Nf6|Black has a strong centre, and the white knight stands badly.`),
    toAvoid('The queen on d8', `
      Nf3 d5 e4 dxe4 Ng5 Nf6
      d3|White offers the pawn for good.
      exd3 Bxd3
      h6|Natural, and a disaster.|h6g5
      Nxf7|The knight attacks queen and rook.|f7d8 f7h8
      Kxf7
      Bg6+|Check. The king has to take, and the queen on d8 falls.|g6f7 d1d8`)], [
    line('against-reti-c4', 'With 2. c4', EASY, 2, 'The real Réti. Support d5 and develop.', `
      c4|White attacks d5.|c4d5
      e6|Supports it.|e6d5
      g3|White prepares Bg2.
      Nf6|Develops.
      Bg2|White develops.
      Be7|Prepares to castle.
      O-O|White castles.
      O-O|Black castles.
      b3|The other bishop goes to b2.|c1b2
      c5|Gains space.
      Bb2|White develops.
      Nc6|Develops.
      e3|White prepares d4.|d2d4
      b6|Black prepares Bb7.|c8b7`,
    'Push d4 or play Nc3 and press on d5.', 'Push d4 when it is possible, and use the space.'),
    line('against-reti-d4', 'With 2. c4 d4', MID, 2, 'You take space at once.', `
      c4|White attacks d5.|c4d5
      d4|Push past and gain space.
      e3|White attacks the pawn.|e3d4
      Nc6|Protects it.|c6d4
      exd4|White takes.
      Nxd4|Take back.
      Nxd4|White trades.
      Qxd4|The queen stands well here.
      Nc3|White develops.
      e5|Takes the centre.
      d3|White opens the way for the bishop.
      Ne7|The knight goes to c6.|e7c6
      Be3|White chases the queen.|e3d4
      Qd8|It goes home.`,
    'Use the lead in development and push d4.', 'Play Nc6 and Be6, and use the square d4.'),
  ]),
];
