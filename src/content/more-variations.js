// More variations for the openings in lessons.js and more-openings.js, by opening. They show the traps of their opening.
import { EASY, HARD, line, MID } from './more-openings.js';

export const MORE_VARIATIONS = {
  'italian-game': [
    line('italian-hungarian', 'Hungarian Defence, 3… Be7', EASY, 5, 'Black is careful. Take the space that is offered.', `
      Be7|Black avoids every sharp line.
      d4|Take the centre.|d4e5
      d6|Protects e5.|d6e5
      O-O|White castles.
      Nf6|Attacks e4.|f6e4
      Nc3|Protects it.|c3e4
      O-O|Black castles.
      h3|Keeps a bishop out of g4.|h3g4`,
    'Play Re1 and Be3, and keep the strong centre.', 'Trade on d4 and press on e4.'),
    line('two-knights-d4', 'Two Knights, 4. d4', MID, 5, 'You want open lines without the knight jump to g5.', `
      Nf6|The Two Knights Defence.|f6e4
      d4|Opens the centre.|d4e5
      exd4|Black takes.
      O-O|Castles first. The pawns come back later.
      Nxe4|Black takes a second pawn.
      Re1|Pins the knight.|e1e4
      d5|Protects it.|d5c4
      Bxd5|Gives the bishop for a moment.
      Qxd5|Black takes.
      Nc3|Attacks the queen. The pawn on d4 is pinned.|c3d5 c3e4
      Qa5|The queen steps away.
      Nxe4|White has the piece back.
      Be6|Blocks the file.
      Neg5|Attacks the bishop.|g5e6
      O-O-O|Black castles.
      Nxe6|Takes it.
      fxe6|Black takes back.
      Rxe6|White has a pawn back, and the game is even.`,
    'Win the pawn on d4 back with Bg5 or Ne5.', 'Play Bd6 and use the strong d-pawn.'),
  ],
  'london-system': [
    line('london-gambit', 'Against 2… c5', MID, 1, 'Black attacks the centre and b2 at once. Give the pawn.', `
      Nf6|Develops.
      Bf4|The London bishop.
      c5|Attacks the centre.|c5d4
      e3|Supports it.|e3d4
      Qb6|Attacks b2.|b6b2
      Nc3|Lets Black take it.|c3b5
      Qxb2|Black accepts.
      Nge2|Protects c3 and threatens Rb1.|e2c3 a1b1
      Qb6|The queen goes home.
      Rb1|Takes the open file and chases the queen.|b1b6
      Qa5|It steps away.
      dxc5|Opens the lines for the other pieces.`,
    'Use the lead in development with Nb5 or Qd4.', 'Play e5 or e6, win c5 back and castle.', [], ['d4 Nf6 Bf4 c5']),
    line('london-dutch', 'Against the Dutch, 1… f5', EASY, 1, 'The same setup works here too.', `
      f5|The Dutch Defence controls e4.|f5e4
      Bf4|The bishop comes out as usual.
      Nf6|Develops.
      e3|Supports d4.
      e6|Solid.
      Nf3|Develops.
      Be7|Black prepares to castle.
      h3|Makes a retreat square for the bishop.|f4h2
      O-O|Black castles.
      Be2|Prepares to castle.
      d6|Controls e5.|d6e5
      O-O|White castles.`,
    'Push c4 and play Nc3, then open the centre with e4.', 'Play Qe8 and push e5 or g5.', [], ['d4 f5 Bf4', 'd4 f5 Nf3 Nf6 Bf4']),
  ],
  'queens-gambit': [
    line('qg-tartakower', 'Tartakower, with … b6', MID, 6, 'Black frees the game with trades. Play against the c-file.', `
      Bg5|Pins the knight.|g5f6
      Be7|Breaks the pin.
      e3|Supports d4.
      O-O|Black castles.
      Nf3|Develops.
      h6|Asks the bishop.|h6g5
      Bh4|It stays.
      b6|The Tartakower: the bishop goes to b7.|c8b7
      cxd5|Trade before that.
      Nxd5|Black takes back.
      Bxe7|Trades bishops.
      Qxe7|Black takes back.
      Nxd5|Trades knights.
      exd5|Now d5 is fixed.
      Rc1|Takes the half-open file.|c1c7
      Be6|Supports d5.|e6d5
      Qa4|Presses on the queen’s side.|a4a7`,
    'Play Qa3 and use the c-file.', 'Push c5 and hold the two pawns in the centre.'),
    line('qg-chigorin', 'Chigorin, 2… Nc6', MID, 3, 'Black plays for piece activity. Take the centre.', `
      Nc6|Presses on d4.|c6d4
      Nc3|Adds pressure on d5.|c3d5
      dxc4|Black takes.
      Nf3|Protects d4.|f3d4
      Nf6|Develops.
      e4|Takes the whole centre.
      Bg4|Attacks the protector.|g4f3
      Be3|Protects d4 again.|e3d4
      e6|Frees the bishop.
      Bxc4|White has the pawn back.
      Bb4|Pins the knight.|b4c3
      Qc2|Protects it.|c2c3
      O-O|Black castles.`,
    'Hold the centre, and push d5 or e5 at the right time.', 'Take on f3 and attack the weak squares.'),
    line('qg-ragozin', 'Ragozin, with … Bb4', MID, 6, 'Black pins your knight. Trade on f6 and keep a small edge.', `
      Nf3|Develops.
      Bb4|Pins the knight.|b4c3
      Bg5|White pins the other one.|g5f6
      h6|Asks the bishop.
      Bxf6|Trades.
      Qxf6|Black takes back.
      e3|Supports the centre.
      O-O|Black castles.
      Rc1|Protects the knight and waits on the c-file.|c1c3
      dxc4|Black takes.
      Bxc4|White takes back.`,
    'Castle, push e4 and use the centre.', 'Push c5 and use the two bishops.'),
  ],
  'caro-kann': [
    line('caro-tartakower', 'With 4… Nf6 and 5… exf6', EASY, 7, 'You want quick castling and a solid king.', `
      Nf6|Offers a trade.|f6e4
      Nxf6+|White takes.
      exf6|Take this way: the king’s side stays closed.
      c3|White supports d4.
      Bd6|Develops.|d6h2
      Bd3|White develops.|d3h7
      O-O|Black castles.
      Qc2|White attacks h7.|c2h7
      Re8+|A useful check first.|e8e1
      Ne2|White blocks.
      h5|The modern idea: gain space instead of protecting.|h5h4`,
    'Castle, and use the extra pawn in the centre.', 'Push h4, play Nd7 to f8, and press on the e-file.'),
    line('caro-advance-c5', 'Advance, 3… c5', MID, 4, 'You want to attack the white centre at once.', `
      e5|White gains space.
      c5|Hit it at once.|c5d4
      dxc5|White takes.
      e6|Attack the pawn on c5.|f8c5
      Nf3|White develops.
      Bxc5|Take back.
      Bd3|White aims at h7.
      Nc6|Attack e5.|c6e5
      O-O|White castles.
      f6|Break the centre.|f6e5
      Qe2|White supports e5.|e2e5
      fxe5|Trade.
      Nxe5|White takes back.
      Nxe5|Trade again.
      Qxe5|White takes back.
      Nf6|Develop at last, and get ready to castle.`,
    'Push c4 and attack the centre.', 'Play Ne7 and castle, and push the centre pawns.'),
  ],
  'sicilian-defence': [
    line('najdorf-english', 'Najdorf, against 6. Be3', HARD, 10, 'White wants to castle long and attack. Be first.', `
      Be3|The English Attack.
      e5|Chase the knight.|e5d4
      Nb3|It steps back.
      Be6|Control d5.|e6d5
      f3|White prepares g4.|g2g4
      Be7|Develop.
      Qd2|White prepares to castle.
      O-O|Black castles.
      O-O-O|White castles on the other side.
      Nbd7|Prepare b5.|b7b5
      g4|The attack starts.|g4g5
      b5|So does yours.|b5b4
      g5|White chases the knight.|g5f6
      b4|Answer with the same.|b4c3`,
    'Open lines on the king’s side.', 'Play a5 and a4, and open lines against the king on c1.'),
    line('najdorf-bg5', 'Najdorf, against 6. Bg5', HARD, 10, 'The sharpest main line of all.', `
      Bg5|White pins the knight before e5 comes.|g5f6
      e6|Solid.
      f4|White plans e5.|e4e5
      Be7|Break the pin.
      Qf3|White prepares to castle.
      Qc7|Control e5 and c4.|c7e5
      O-O-O|White castles.
      Nbd7|Support f6.|d7f6
      g4|White attacks.|g4g5
      b5|So do you.|b5b4
      Bxf6|White trades.
      Nxf6|Take back.
      g5|White chases the knight.
      Nd7|It goes to c5.|d7c5`,
    'Push f5 and open the king’s side.', 'Play Nc5 and b4, and leave the king in the centre for a while.'),
    line('sicilian-scheveningen', 'Scheveningen, 5… e6', MID, 9, 'You want a small, flexible centre.', `
      e6|Two small pawns control d5 and e5.|e6d5 d6e5
      Be2|White develops.
      Be7|Develop.
      O-O|White castles.
      O-O|Black castles.
      f4|White gains space.|f4f5
      Nc6|Press on d4.|c6d4
      Be3|White protects it.
      a6|Prepare b5.|b7b5
      a4|White stops it.
      Qc7|A good square for the queen.
      Kh1|White steps off the diagonal.
      Re8|Make room for the bishop on f8.|e7f8`,
    'Play Qe1 to g3, and attack the king.', 'Push e5 or play Na5 to c4.'),
    line('sicilian-kan', 'Kan, with … e6 and … a6', EASY, 3, 'You want a flexible setup with little theory.', `
      e6|Frees the bishop and the queen.
      d4|White opens the centre.
      cxd4|Trade.
      Nxd4|White takes back.
      a6|Keep pieces out of b5.|a6b5
      Bd3|White develops.
      Nf6|Develop.
      O-O|White castles.
      Qc7|Control e5.|c7e5
      Qe2|White supports e4.
      d6|Stop e5.|d6e5
      c4|White gains space.
      g6|The bishop goes to g7.|f8g7
      Nc3|White develops.
      Bg7|Look at d4.|g7d4`,
    'Use the space and play f4.', 'Castle, play b6 and Bb7, and push b5 or d5 later.'),
    line('sicilian-kalashnikov', 'Kalashnikov, 4… e5', MID, 3, 'You want the ideas of the Sveshnikov with less theory.', `
      Nc6|Develop.
      d4|White opens the centre.
      cxd4|Trade.
      Nxd4|White takes back.
      e5|Chase the knight.|e5d4
      Nb5|It goes to b5.|b5d6
      d6|Stop the check.
      c4|White takes control of d5.|c4d5
      Be7|Develop.
      N1c3|White develops.
      a6|Chase the knight.|a6b5
      Na3|It steps back, far from the centre.
      Be6|Control d5.|e6d5`,
    'Put a knight on d5.', 'Play Nf6 or Bg5, and push b5 or f5.'),
    line('sicilian-rossolimo', 'Against the Rossolimo, 3. Bb5', EASY, 3, 'White avoids the main lines. Develop calmly.', `
      Nc6|Develop.
      Bb5|White attacks the knight.|b5c6
      g6|Prepare Bg7.|f8g7
      O-O|White castles.
      Bg7|Develop.
      Re1|White supports e4.
      Nf6|Develop.
      c3|White prepares d4.
      O-O|Black castles.
      d4|White takes the centre.
      d5|Hit back at once.|d5e4
      e5|White gains space.
      Ne4|A strong square.|e4c3`,
    'Trade on c6 and attack the knight on e4.', 'Support the knight, trade on d4 and play Bg4.'),
    line('sicilian-moscow', 'Against the Moscow, 3. Bb5+', EASY, 4, 'White gives check after 2… d6. Trade and develop.', `
      Bb5+|White gives check.|b5e8
      Bd7|The simplest block.|d7b5
      Bxd7+|White trades.
      Qxd7|Take with the queen, so the knight keeps c6.
      O-O|White castles.
      Nc6|Develop.
      c3|White prepares d4.
      Nf6|Attack e4.|f6e4
      Re1|White protects it.
      e6|Solid.
      d4|White takes the centre.
      cxd4|Trade.
      cxd4|White takes back.
      d5|Stop the pawns.|d5e4`,
    'Push e5 and use the space.', 'Play Ne4 or Ng8 to e7, and attack d4.'),
  ],
  'queens-gambit-declined': [
    line('qgd-orthodox', 'Orthodox Defence, with … Nbd7', MID, 11, 'The classic way: give up the centre and free yourself with trades.', `
      Nbd7|Develop and support c5 or e5.|d7e5
      Rc1|White takes the c-file.
      c6|Make it solid.
      Bd3|White develops.
      dxc4|Take after the bishop has moved.
      Bxc4|White takes back.
      Nd5|The freeing move.|d5e7
      Bxe7|White trades.
      Qxe7|Take back.
      O-O|White castles.
      Nxc3|Trade again.
      Rxc3|White takes back.
      e5|The point: the bishop on c8 is free.|e5d4`,
    'Use the lead in development and the c-file.', 'Trade on d4 and finish developing.'),
    line('qgd-ragozin', 'Ragozin, with … Bb4', MID, 4, 'You want an active bishop instead of Be7.', `
      Nf3|White develops.
      Nf6|Develop.
      Nc3|White adds pressure.
      Bb4|Pin the knight.|b4c3
      Bg5|White pins yours.|g5f6
      h6|Ask the bishop.|h6g5
      Bxf6|White trades.
      Qxf6|Take back.
      e3|White supports the centre.
      O-O|Black castles.
      Rc1|White protects the knight.
      dxc4|Take.
      Bxc4|White takes back.
      c5|Hit the centre.|c5d4`,
    'Use the extra space and the lead in development.', 'Use the two bishops and open the position.'),
  ],
  'ruy-lopez': [
    line('ruy-berlin-endgame', 'Berlin Endgame, 5. d4', MID, 5, 'You want to play for a win in a long ending.', `
      Nf6|The Berlin.|f6e4
      O-O|White castles.
      Nxe4|Black takes.
      d4|Opens the centre.|d4e5
      Nd6|Attacks the bishop.|d6b5
      Bxc6|Trades it.
      dxc6|Black takes back.
      dxe5|Attacks the knight.|e5d6
      Nf5|It steps away.
      Qxd8+|The queens go.
      Kxd8|Black can’t castle any more.
      Nc3|Develops. White has four pawns against three on the king’s side.`,
    'Play h3 and g4, and push the extra pawn on the king’s side.', 'Use the two bishops and block the pawn on e5.'),
    line('ruy-marshall', 'Against the Marshall Attack', HARD, 13, 'Black gives a pawn for an attack. Keep calm.', `
      O-O|Black hides the idea.
      c3|Prepares d4.
      d5|The Marshall.|d5e4
      exd5|Take.
      Nxd5|Black takes back.
      Nxe5|Win the pawn.
      Nxe5|Black trades.
      Rxe5|Take back.|e5d5
      c6|Protects the knight.
      d4|Take the centre.
      Bd6|Chases the rook.|d6e5
      Re1|It steps back.
      Qh4|Black attacks.|h4h2
      g3|The only good block.
      Qh3|The queen stays close.
      Be3|Develop. The attack is dangerous, but White is a pawn ahead.`,
    'Play Qd3 and Nd2, and trade the attackers.', 'Play Bg4 and bring the rooks over.'),
    line('ruy-steinitz', 'Steinitz Defence, 3… d6', EASY, 5, 'Black is solid but passive. Take the centre.', `
      d6|Protects e5.
      d4|Attack it again.|d4e5
      Bd7|Breaks the pin.
      Nc3|Develop.
      Nf6|Attacks e4.
      O-O|White castles.
      Be7|Develops.
      Re1|Protects e4, and now e5 is in danger.|e1e4
      exd4|Black gives up the centre.
      Nxd4|Take back.
      O-O|Black castles.`,
    'Use the space, and play Bf1 or trade on c6.', 'Play Re8 and Bf8, and press on e4.'),
    line('ruy-classical', 'Classical Defence, 3… Bc5', EASY, 5, 'Black develops actively. Build the big centre.', `
      Bc5|Looks at f2.|c5f2
      c3|Prepares d4.|d2d4
      Nf6|Attacks e4.
      d4|Gains time on the bishop.|d4c5
      exd4|Black takes.
      e5|Chase the knight.|e5f6
      Ne4|It jumps forward.
      O-O|White castles.
      d5|Protects the knight.|d5e4
      exd6|Take in passing.
      O-O|Black castles.
      dxc7|White takes one more pawn.
      Qxc7|Black takes back with quick development.
      cxd4|White has a centre pawn more.`,
    'Finish developing and keep the extra pawn.', 'Use the active pieces against f2 and d4.'),
    line('ruy-schliemann', 'Schliemann Gambit, 3… f5', HARD, 5, 'Black attacks at once. Answer with Nc3.', `
      f5|Attacks e4.|f5e4
      Nc3|The best answer: protect and develop.|c3e4
      fxe4|Black takes.
      Nxe4|Take back.
      Nf6|Attacks the knight.|f6e4
      Nxf6+|Trade.
      Qxf6|Black takes back.
      Qe2|Attack e5.|e2e5
      Be7|Black offers the pawn to castle.
      Bxc6|Remove the protector.
      dxc6|Black takes back.
      Nxe5|White is a pawn ahead.`,
    'Play d4 and castle, and keep the extra pawn.', 'Use the two bishops and the open f-file.'),
  ],
  'scotch-game': [
    line('scotch-four-knights', 'Four Knights, 5. Nc3', EASY, 8, 'You want simple development instead of the main line.', `
      Nc3|Protects e4.|c3e4
      Bb4|Pins the knight.|b4c3
      Nxc6|Trade first.
      bxc6|Black takes back.
      Bd3|Protects e4.|d3e4
      d5|Takes a share of the centre.
      exd5|Trade.
      cxd5|Black takes back.
      O-O|White castles.
      O-O|Black castles.
      Bg5|Pins the knight.|g5f6`,
    'Put the queen on f3 and attack the king’s side.', 'Play c6 and use the open b- and e-files.'),
    line('scotch-steinitz', 'With 4… Qh4', HARD, 7, 'Black goes for the pawn on e4. Let it go and attack.', `
      Qh4|Attacks e4.|h4e4
      Nc3|Develop.
      Bb4|Attacks it again.
      Be2|Castling matters more than the pawn.
      Qxe4|Black takes.
      Nb5|Attack c7.|b5c7
      Bxc3+|Black trades first.
      bxc3|Take back.
      Kd8|The king has to protect c7.|d8c7
      O-O|White has a strong attack for the pawn.`,
    'Play Re1 and Ba3, and hunt the king on d8.', 'Trade pieces and keep the extra pawn.'),
  ],
  'vienna-game': [
    line('vienna-frankenstein', 'Frankenstein-Dracula', HARD, 4, 'You want the wildest line of the Vienna.', `
      Bc4|Aims at f7.|c4f7
      Nxe4|Black takes the bait.
      Qh5|Threatens mate.|h5f7
      Nd6|The only good defence.|d6f7
      Bb3|Keep the bishop.
      Nc6|Develops.
      Nb5|Attack the defender.|b5d6
      g6|Chases the queen.
      Qf3|Threatens mate again.|f3f7
      f5|Blocks.
      Qd5|And again.|d5f7
      Qe7|Protects f7.
      Nxc7+|Fork.|c7e8 c7a8
      Kd8|The king steps up.
      Nxa8|White has a rook. Black has an attack.`,
    'Bring the king to safety and keep the extra rook.', 'Play b6, Bb7 and Nd4 with a strong attack.'),
    line('vienna-d6', 'Against 3… d6', EASY, 5, 'Black protects e5. Build up as in the King’s Gambit.', `
      d6|Protects e5.
      Nf3|Develop.
      Nc6|Develops.
      Bb5|Pin the knight.|b5e8
      Bd7|Breaks the pin.
      d3|Protects e4.
      exf4|Black takes.
      Bxf4|Take back and develop.
      Be7|Prepares to castle.
      O-O|White castles, with an open f-file.|f1f7`,
    'Play Nd5 and use the f-file.', 'Castle and trade pieces.'),
  ],
  'kings-gambit': [
    line('kings-gambit-muzio', 'Muzio Gambit', HARD, 6, 'You want to give a knight for a furious attack. Perfect defence beats it, but few people find it.', `
      Bc4|Aims at f7.|c4f7
      g4|Chases the knight.|g4f3
      O-O|Let it go!
      gxf3|Black takes.
      Qxf3|The f-file opens against f7.|f3f7
      Qf6|Protects and blocks.
      e5|Another pawn to open lines.|e5f6
      Qxe5|Black takes.
      d3|Free the bishop.|c1f4
      Bh6|Protects f4.
      Nc3|Develop.|c3d5
      Ne7|Black develops.
      Bd2|The rook comes to e1 next.|a1e1`,
    'Play Rae1 and Nd5, and attack f7 and the king.', 'Give something back to develop, with Nbc6 and c6.'),
    line('kings-gambit-bishop', 'Bishop’s Gambit, 3. Bc4', MID, 4, 'You develop the bishop before the knight.', `
      Bc4|Aims at f7. The check on h4 is not dangerous.|c4f7
      Nf6|Attacks e4.|f6e4
      Nc3|Protects it.
      c6|Prepares d5.|d7d5
      Bb3|Step back in time.
      d5|Black takes the centre.
      exd5|Trade.
      cxd5|Black takes back.
      d4|Attack f4 and stop the pawn.|c1f4
      Bd6|Protects f4.
      Nge2|Attack it again.|e2f4`,
    'Win the pawn on f4 back, then castle.', 'Push f3 and castle quickly.'),
  ],
  'english-opening': [
    line('english-agincourt', 'Against 1… e6 and 2… d5', EASY, 1, 'Black builds a wall. Put both bishops on long diagonals.', `
      e6|Prepares d5.
      Nf3|Develop.
      d5|Takes the centre.|d5c4
      g3|Prepare Bg2.
      Nf6|Develops.
      Bg2|Look at d5.|g2d5
      Be7|Develops.
      O-O|White castles.
      O-O|Black castles.
      b3|Protect c4 and prepare Bb2.|b3c4
      c5|Gains space.
      Bb2|Two long diagonals.|b2g7
      Nc6|Develops.
      e3|Prepare d4.|d2d4`,
    'Push d4 or play Nc3 and press on d5.', 'Push d4 when possible.'),
    line('english-mikenas', 'Mikenas Attack, 3. e4', MID, 1, 'You want a sharp game from a quiet opening.', `
      Nf6|Develops.
      Nc3|Develop.
      e6|Plans d5 or Bb4.
      e4|Take the centre.|e4e5
      d5|Black hits it.
      e5|Push on.|e5f6
      d4|Black attacks the knight.|d4c3
      exf6|Both sides take.
      dxc3|Black does the same.
      bxc3|Take back.
      Qxf6|Black takes back.
      d4|White has the centre.
      e5|Black attacks it.|e5d4
      Nf3|Develop and protect d4.|f3d4`,
    'Use the centre and develop with Bg5 and Be2.', 'Trade on d4 and use the healthy pawns.'),
  ],
  'kings-indian-attack': [
    line('kia-french', 'Against the French Defence', EASY, 0, 'After 1. e4 e6 you can get the same setup.', `
      e4|Takes the centre.
      e6|The French.
      d3|Protects e4 and avoids the main lines.|d3e4
      d5|Takes the centre.
      Nd2|Keeps the queens on.|d2e4
      Nf6|Develops.
      Ngf3|Develop.
      c5|Gains space.
      g3|Prepare Bg2.
      Nc6|Develops.
      Bg2|The bishop supports e4.|g2e4
      Be7|Develops.
      O-O|White castles.
      O-O|Black castles.
      Re1|Supports e5.|e1e5
      b5|Black attacks on the queen’s side.
      e5|Gain space for the attack.|e5f6`,
    'Play Nf1, h4 and Bf4, and attack the king.', 'Push b4 and a5, and open the queen’s side.', [], ['e4 e6 d3']),
  ],
  'catalan-opening': [
    line('catalan-bb4', 'With 3… Bb4+', MID, 5, 'Black gives a check first. Block with the bishop.', `
      Bb4+|Check.|b4e1
      Bd2|The best block.|d2b4
      Be7|Steps back: the white bishop stands worse on d2.
      Bg2|Develop.
      d5|Takes the centre.
      Nf3|Develop.
      O-O|Black castles.
      O-O|White castles.
      c6|Makes d5 solid.
      Qc2|Protects c4 and prepares e4.|c2c4 c2e4
      b6|Prepares Ba6.
      cxd5|Trade.
      cxd5|Black takes back.
      Bf4|The bishop finds a better square.`,
    'Play Nc3 and Rac1, and use the open c-file.', 'Play Ba6 and Nc6, and trade rooks on the c-file.'),
  ],
  'colle-system': [
    line('colle-g6', 'Against … g6', EASY, 5, 'The bishop on d3 hits a wall, so play c4.', `
      g6|Prepares Bg7.
      Bd3|Develop.
      Bg7|Develops.
      O-O|White castles.
      O-O|Black castles.
      c4|Attack the centre.|c4d5
      c6|Supports d5.
      Nc3|Add pressure.|c3d5
      Bg4|Pins the knight.|g4f3
      h3|Ask the bishop.|h3g4
      Bxf3|Black trades.
      Qxf3|White has the two bishops.`,
    'Play b3 or Rd1 and push e4.', 'Play e6 and Nbd7, and stay solid.'),
  ],
  'french-defence': [
    line('french-rubinstein', 'Rubinstein, 3… dxe4', EASY, 5, 'You want the simplest French, without any closed centre.', `
      dxe4|Take.
      Nxe4|White takes back.
      Nd7|Prepare Ngf6.|d7f6
      Nf3|White develops.
      Ngf6|Ask the knight.|f6e4
      Nxf6+|White trades.
      Nxf6|Take back.
      Bd3|White develops.
      c5|Hit the centre.|c5d4
      dxc5|White takes.
      Bxc5|Take back with easy development.`,
    'Castle, play Qe2 and attack the king’s side.', 'Castle, play b6 and Bb7.'),
    line('french-steinitz', 'Steinitz, 4. e5', MID, 6, 'White takes space. Attack d4 with everything.', `
      e5|White gains space.|e5f6
      Nfd7|Step back.
      f4|White supports e5.
      c5|Attack the base.|c5d4
      Nf3|White protects d4.
      Nc6|Attack it again.
      Be3|White protects it again.
      cxd4|Trade.
      Nxd4|White takes back.
      Bc5|Develop and press.|c5d4
      Qd2|White prepares to castle.
      O-O|Black castles.
      O-O-O|White castles on the other side.
      a6|Prepare b5.|b7b5`,
    'Push h4 and h5, and attack the king.', 'Push b5 and b4, and attack the king on c1.'),
    line('french-maccutcheon', 'MacCutcheon, 4… Bb4', HARD, 7, 'You want a sharp answer to 4. Bg5.', `
      Bb4|Counter-attack: pin the other knight.|b4c3
      e5|White attacks the pinned knight.|e5f6
      h6|Ask the bishop.|h6g5
      Bd2|It steps back.
      Bxc3|Take.
      bxc3|White takes back.
      Ne4|The knight jumps to a strong square.
      Qg4|White attacks g7.|g4g7
      g6|Protect it.
      Bd3|White asks the knight.|d3e4
      Nxd2|Take the bishop.
      Kxd2|The white king has to take.
      c5|Hit the centre.|c5d4`,
    'Push h4 and attack the dark squares.', 'Play Nc6 and Qa5, and open the queen’s side.'),
  ],
  'scandinavian-defence': [
    line('scandinavian-qd8', 'With 3… Qd8', EASY, 5, 'You want the safest square for the queen.', `
      Qd8|Nobody will chase the queen here.
      d4|White takes the centre.
      Nf6|Develop.
      Nf3|White develops.
      c6|Solid, like in the Caro-Kann.
      Bc4|White develops.
      Bf5|Bring the bishop out first.
      O-O|White castles.
      e6|Then close the door.
      Re1|White takes the e-file.
      Be7|Prepare to castle.`,
    'Play Ne5 and use the lead in development.', 'Castle, play Nbd7 and stay solid.'),
    line('scandinavian-icelandic', 'Icelandic Gambit', HARD, 3, 'You want fast development for one pawn.', `
      Nf6|Attack d5 with the knight.|f6d5
      c4|White holds on to the pawn.
      e6|Offer it for good.|e6d5
      dxe6|White takes.
      Bxe6|Develop with the capture.|e6c4
      Nf3|White develops.
      Qe7|Prepare a nasty check.|e7e1
      Qe2|White blocks the file.
      Nc6|Develop.
      d4|White takes the centre.
      Bf5|Open the e-file.|f5b1`,
    'Trade queens and keep the extra pawn.', 'Castle long, and use the open files and Nb4.'),
  ],
  'pirc-defence': [
    line('pirc-fianchetto', 'With 4. g3', EASY, 6, 'White plays quietly. Take your share of the centre.', `
      g3|White prepares Bg2.
      Bg7|Develop.
      Bg2|White develops.
      O-O|Black castles.
      Nge2|White keeps the long diagonal open.
      e5|Take a share of the centre.|e5d4
      O-O|White castles.
      Nc6|Press on d4.|c6d4
      dxe5|White trades.
      dxe5|Take back. The position is equal.`,
    'Play Nd5 or Be3, and use the d-file.', 'Play Be6 and Nd4.'),
  ],
  'alekhine-defence': [
    line('alekhine-two-knights', 'With 2. Nc3', EASY, 2, 'White doesn’t chase the knight. Take the centre.', `
      Nc3|White protects e4.
      d5|Take the centre.|d5e4
      exd5|White trades.
      Nxd5|Take back.
      Bc4|White attacks the knight.|c4d5
      Nb6|Step back and attack the bishop.|b6c4
      Bb3|It steps back.
      Nc6|Develop.
      Nf3|White develops.
      Bf5|Develop the bishop.
      d4|White takes the centre.
      e6|Solid.`,
    'Castle, play Re1 and push d5.', 'Play Be7 and castle, and press on d4.'),
    line('alekhine-chase', 'Chase Variation, 4. c5', MID, 4, 'White chases the knight as far as possible.', `
      c4|White chases the knight.|c4d5
      Nb6|It steps back.
      c5|White chases it again.|c5b6
      Nd5|Back to the centre.
      Bc4|White attacks it.|c4d5
      e6|Support it.|e6d5
      Nc3|White attacks it again.
      Nxc3|Trade.
      dxc3|White takes back.
      Nc6|Attack e5.|c6e5
      Bf4|White protects it.
      Bxc5|Take the pawn.`,
    'Play Qg4 with an attack on g7.', 'Answer Qg4 with g5, and keep the extra pawn.', [], ['e4 Nf6 e5 Nd5 c4 Nb6 c5']),
  ],
  'petrov-defence': [
    line('petrov-stafford', 'Stafford Gambit, 3… Nc6', HARD, 5, 'You want tricks in fast games. Against good play it is simply a pawn less.', `
      Nc6|Offer a pawn for open lines.|c6e5
      Nxc6|White takes.
      dxc6|Both bishops and the queen are free.
      d3|The careful answer. Other moves often lose.
      Bc5|Look at f2.|c5f2
      Be2|White prepares to castle.
      h5|Prepare Ng4.|f6g4
      O-O|Natural, but it gives Black what you want. White should play c3 first.
      Ng4|Threaten Qh4.|d8h4 g4h2
      h3|White asks the knight.
      Qd6|Offer it. Taking opens the h-file.|d6h2 h8h1`,
    'Return the pawn if needed, trade pieces and play c3 and d4.', 'Keep the queens on, and use h2 and f2.'),
    line('petrov-cochrane', 'Against the Cochrane Gambit', HARD, 6, 'White gives a knight for two pawns. Stay calm.', `
      Nxf7|White gives the knight.|f7d8 f7h8
      Kxf7|Take it.
      d4|White takes the centre.
      g6|Prepare a safe place for the king.|f7g7
      Nc3|White develops.
      Kg7|The king is safe here.
      Bc4|White develops.
      Nc6|Develop.
      O-O|White castles.
      Be7|Develop. Black has a piece for two pawns.`,
    'Push f4 and e5 and attack.', 'Play Rf8 and Kh8, and trade pieces.'),
  ],
  'kings-indian-defence': [
    line('kid-petrosian', 'Petrosian, 7. d5', MID, 12, 'White closes the centre early. Hold the queen’s side first.', `
      d5|White closes the centre.
      a5|Stop b4 and take c5 for a knight.|a5b4
      Bg5|White pins the knight.|g5f6
      h6|Ask the bishop.|h6g5
      Bh4|It stays.
      Na6|The knight goes to c5.|a6c5
      O-O|White castles.
      Qe8|Break the pin.
      Nd2|White supports e4.|d2e4
      Nh7|Prepare f5.|f7f5
      a3|White prepares b4.
      f5|Attack.|f5e4`,
    'Push b4 and c5 on the queen’s side.', 'Open the f-file and attack the king’s side.'),
    line('kid-averbakh', 'Averbakh, 6. Bg5', MID, 8, 'White stops e5 for a moment. Play c5 instead.', `
      Be2|White develops quietly.
      O-O|Black castles.
      Bg5|White stops e5.|g5d8
      c5|The right push here.|c5d4
      d5|White gains space.
      h6|Ask the bishop.|h6g5
      Be3|It steps back.|e3h6
      e6|Attack d5.|e6d5
      Qd2|White attacks h6.|d2h6
      exd5|Trade.
      exd5|White takes back.
      Kh7|Protect h6.|h7h6`,
    'Use the space and push h4.', 'Press on the e-file and play Nbd7 to e5.'),
    line('kid-exchange', 'Exchange, 7. dxe5', EASY, 12, 'White wants a dull game. You are fine.', `
      dxe5|White trades.
      dxe5|Take back.
      Qxd8|The queens go.
      Rxd8|Take back.
      Bg5|White pins the knight.|g5d8
      Re8|Protect e5 and break the pin.|e8e5
      Nd5|White attacks c7.|d5c7
      Nxd5|Trade.
      cxd5|White takes back.
      c6|Attack d5.|c6d5
      Bc4|White protects it.
      cxd5|Trade.
      Bxd5|White takes back.
      Nd7|The knight goes to f6 or c5.|d7f6`,
    'Put a rook on c1 and press on c7.', 'Play Nf6 to chase the bishop, and use the dark squares.'),
  ],
  'nimzo-indian': [
    line('nimzo-hubner', 'Hübner, 4. e3 c5', MID, 7, 'Give White doubled pawns, then close the position.', `
      c5|Attack the centre.|c5d4
      Bd3|White develops.
      Nc6|Develop.
      Nf3|White develops.
      Bxc3+|Take without waiting for a3.
      bxc3|White has doubled pawns.
      d6|Prepare e5.|e6e5
      e4|White takes the centre.
      e5|Close it.|e5d4
      d5|White gains space.|d5c6
      Ne7|Go to g6. Knights like closed positions.|e7g6`,
    'Push f4 and open the position for the bishops.', 'Block the king’s side with h6 and g5, and attack c4.'),
    line('nimzo-f3', 'With 4. f3', HARD, 6, 'White wants e4 at any price. Stop it.', `
      f3|White prepares e4.|e2e4
      d5|Stop it.|d5e4
      a3|White asks the bishop.
      Bxc3+|Take.
      bxc3|White takes back.
      c5|Attack the centre.|c5d4
      cxd5|White trades.
      Nxd5|Take with the knight and look at c3.|d5c3
      dxc5|White wins a pawn for a moment.
      Qa5|Attack c3 and c5.|a5c3 a5c5
      e4|White takes the centre.
      Ne7|Step back. The white pawns are weak.`,
    'Use the two bishops and the big centre.', 'Win c5 back and castle.'),
  ],
  'slav-black': [
    line('slav-a6', 'Chebanenko, 4… a6', EASY, 7, 'You want a flexible move that waits for White.', `
      a6|Prepare b5 and keep everything open.|b7b5
      e3|White protects c4.
      b5|Gain space.|b5c4
      b3|White supports c4.
      Bg4|Develop outside the pawns.|g4f3
      Be2|White breaks the pin.
      e6|Solid.
      O-O|White castles.
      Nbd7|Develop.`,
    'Play h3 and Bb2, and use the centre.', 'Play Bd6 and castle.', [], ['d4 d5 c4 c6 Nf3 Nf6 Nc3 a6', 'd4 d5 c4 c6 Nc3 Nf6 e3 a6']),
    line('slav-geller', 'Geller Gambit, 5. e4', HARD, 8, 'White gives the c-pawn for the centre. Keep it.', `
      e4|White takes the centre.
      b5|Protect the pawn.|b5c4
      e5|White chases the knight.|e5f6
      Nd5|The best square.
      a4|White attacks the pawns.|a4b5
      e6|Support the knight.
      axb5|White trades.
      Nxc3|First take the knight.
      bxc3|White takes back.
      cxb5|Now take. The pawns are connected.
      Ng5|White attacks.|g5f7
      Bb7|Develop on the long diagonal.|b7g2`,
    'Attack the king’s side with Qh5 or Qg4.', 'Castle long or keep the king in the centre, and push the pawns.'),
  ],
  'grunfeld-defence': [
    line('grunfeld-classical', 'Classical Exchange, 7. Bc4', HARD, 12, 'White’s oldest main line. Press on d4.', `
      Bc4|White develops.|c4f7
      c5|Attack d4.|c5d4
      Ne2|The knight can’t be pinned here.
      Nc6|Attack it again.|c6d4
      Be3|White protects it.
      O-O|Black castles.
      O-O|White castles.
      Bg4|Provoke a weakness.|g4e2
      f3|White blocks.
      Na5|Attack the bishop.|a5c4
      Bd3|It steps back.
      cxd4|Trade.
      cxd4|White takes back.
      Be6|Look at a2 and c4.|e6a2`,
    'Push d5 and attack on the king’s side.', 'Use the c-file and the square c4.'),
  ],
  'dutch-defence': [
    line('dutch-bg5', 'Against 2. Bg5', MID, 2, 'White wants to annoy you. Play g6, and don’t chase with h6 and g5.', `
      Bg5|White stops Nf6.|g5e7
      g6|Prepare Bg7.|f8g7
      Nc3|White prepares e4.|c3e4
      d5|Stop it.|d5e4
      e3|White develops.
      Bg7|Develop.
      h4|White attacks.
      c6|Support d5.
      Nf3|White develops.
      Be6|Develop.
      Bd3|White develops.
      Nd7|The other knight goes to f6.|d7f6`,
    'Push h5 and open the h-file.', 'Play Ngf6, and hold e4.'),
  ],
  'benko-gambit': [
    line('benko-g3', 'Accepted, with g3', MID, 12, 'White puts a bishop on g2 to guard the king and d5.', `
      Nf3|White develops.
      d6|Support c5.
      g3|White prepares Bg2.
      Bg7|Develop.
      Bg2|White protects d5.|g2d5
      O-O|Black castles.
      O-O|White castles.
      Nbd7|Go to b6.|d7b6
      Qc2|White supports the queen’s side.
      Qb6|Press on the b-file.|b6b2`,
    'Play Rb1 and b3, and keep the extra pawn.', 'Put the rooks on a8 and b8, and press on a2 and b2.'),
  ],
  'budapest-gambit': [
    line('budapest-fajarowicz', 'Fajarowicz, 3… Ne4', HARD, 5, 'The rare sister of the Budapest, full of tricks.', `
      Ne4|The knight goes to the centre.
      Nf3|White develops.
      d6|Open the lines.|d6e5
      exd6|White takes.
      Bxd6|Every black piece has a way out.
      Nbd2|White asks the knight.|d2e4
      Bf5|Protect it and develop.|f5e4`,
    'Trade on e4 and keep the extra pawn.', 'Use the lead in development, and castle long.'),
  ],
  'queens-indian': [
    line('queens-indian-ba6', 'Modern line, 4… Ba6', MID, 7, 'You attack c4 before the bishop goes to b7.', `
      Ba6|Attack c4.|a6c4
      b3|White protects it.
      Bb4+|A check to disturb White.|b4e1
      Bd2|White blocks.
      Be7|Step back: the bishop on d2 stands in the way.
      Bg2|White develops.
      c6|Prepare d5.|d7d5
      Bc3|The bishop finds a better square.
      d5|Take the centre.|d5c4
      Ne5|White takes a strong square.
      Nfd7|Ask the knight.|d7e5
      Nxd7|White trades.
      Nxd7|Take back.
      Nd2|White develops.
      O-O|Black castles.`,
    'Push e4 and gain space.', 'Play Rc8 and push c5 or b5.'),
  ],
  'modern-benoni': [
    line('benoni-h3', 'Modern main line, h3 and Bd3', HARD, 12, 'White stops Bg4. Answer with b5.', `
      Nf3|White develops.
      Bg7|Develop.
      h3|White stops Bg4.|h3g4
      O-O|Black castles.
      Bd3|White protects e4.
      b5|A surprise. Taking costs White the centre.|b5b4
      Nxb5|White takes with the knight.
      Re8|Attack e4.|e8e4
      O-O|White castles.
      Nxe4|Take the pawn back.
      Re1|White attacks the knight.|e1e4
      a6|Chase the other one.|a6b5
      Nc3|It steps back.
      Nxc3|Trade.
      bxc3|White takes back.
      Rxe1+|Trade rooks.`,
    'Use the space and the bishops.', 'Develop with Nd7 and Qa5, and use the long diagonal.'),
  ],
};
