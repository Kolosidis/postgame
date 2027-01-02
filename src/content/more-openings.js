// More openings for lessons.js, in a compact form that white-openings.js, black-openings.js
// and more-variations.js share. In a move list each line is either
// "SAN|why it is played|arrows" or a run of plain moves that need no comment.
const read = (text) => text.trim().split('\n').flatMap((line) => {
  const [san, why, arrows] = line.trim().split('|');
  return why === undefined ? san.split(' ').map((s) => [s, '']) : [[san, why, arrows ? arrows.split(' ') : []]];
});
export const W = 'For White';
export const WD = 'For White, against the Sicilian, French and Caro-Kann';
export const E4 = 'For Black, against 1. e4';
export const D4 = 'For Black, against 1. d4';
export const OTHER = 'For Black, against other first moves';
export const EASY = 'Easy to start';
export const MID = 'Medium';
export const HARD = 'Harder';
export const USE = 'Use it';
export const AVOID = 'Avoid it';

export const toUse = (name, text) => ({ name, kind: USE, moves: read(text) });
export const toAvoid = (name, text) => ({ name, kind: AVOID, moves: read(text) });
// A trap that belongs to another lesson. `kind` is for the other side of the board: a trap to use becomes one to avoid.
export const same = (id, n = 0, kind) => ({ same: [id, n], ...(kind && { kind }) });
export const line = (id, name, level, from, suits, moves, white, black, traps = [], starts) => ({ id, name, level, from, suits, moves: read(moves), plans: { white, black }, traps, ...(starts && { starts }) });
export const opening = (group, id, name, level, suits, starts, moves, white, black, traps, variations) => ({
  id, name, level, suits, starts, group, side: group === W || group === WD ? 'white' : 'black', moves: read(moves), plans: { white, black }, traps, variations,
});

export const MORE = [
  opening(W, 'ruy-lopez', 'Ruy Lopez', MID, 'You want the classic opening, with pressure that lasts all game.', ['e4 e5 Nf3 Nc6 Bb5'], `
    e4|Takes the centre and frees the queen and bishop.
    e5|Black takes an equal share.
    Nf3|Attacks e5.|f3e5
    Nc6|Protects e5.|c6e5
    Bb5|Attacks the knight that protects e5. This is the idea of the whole opening.|b5c6
    a6|Asks the bishop what it wants.|a6b5
    Ba4|Keeps the pressure. The bishop can go back later.|a4c6
    Nf6|Attacks e4.|f6e4
    O-O|Castles first. If Black takes on e4, White wins the pawn back.|f1e1
    Be7|Prepares to castle.
    Re1|Now e4 is protected, so e5 is really in danger.|e1e4
    b5|Black pushes the bishop away for good.|b5a4
    Bb3|The bishop now looks at f7.|b3f7
    d6|Protects e5.|d6e5
    c3|Prepares d4, and makes room for the bishop on c2.|d2d4 b3c2
    O-O|Black castles.
    h3|Stops the bishop from pinning the knight before White plays d4.|h3g4`,
  'Push d4, then bring the knight from b1 to g3 by way of d2 and f1.', 'Gain space on the queen’s side with Na5 and c5, and keep e5 protected.', [
    toUse('The Tarrasch Trap', `
      e4 e5 Nf3 Nc6 Bb5
      d6|A solid move. Black plans to hold e5.
      d4 Bd7 Nc3 Nf6 O-O Be7
      Re1|Protects e4 and quietly sets the trap.|e1e4
      O-O|Natural, but now e5 falls. Black should have traded on d4 first.
      Bxc6 Bxc6
      dxe5|Opens the d-file.
      dxe5 Qxd8 Raxd8
      Nxe5|White has won a pawn. Taking on e4 in return gets Black into more trouble.|e5c6`),
    toAvoid('Noah’s Ark', `
      e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6
      d4|Possible, but White must know what comes next.
      b5 Bb3
      Nxd4|Black trades knights.
      Nxd4 exd4
      Qxd4|Taking back is the mistake. Playing c3 is right.
      c5|Hits the queen and starts closing the cage.|c5d4
      Qd5|Threatens f7 and the rook.
      Be6|Protects both.
      Qc6+ Bd7 Qd5
      c4|The bishop on b3 has nowhere to go.|c4b3`)], [
    line('ruy-berlin', 'Berlin Defence', EASY, 5, 'Black attacks e4 at once. This is the simple way to meet it.', `
      Nf6|Attacks e4.|f6e4
      O-O|White lets Black take it.|f1e1
      Nxe4|Black takes.
      Re1|Attacks the knight.|e1e4
      Nd6|Goes back and attacks the bishop.|d6b5
      Nxe5|White has the pawn back.|e5c6
      Be7|Blocks the dangerous e-file.|e7e1
      Bf1|A quiet retreat. The bishop is safe, and Black’s knight on d6 is in the way.
      Nxe5|Black trades.
      Rxe5|White takes back.
      O-O|Black castles.
      d4|White has more space and an easy game.`,
    'Develop quickly, use the open e-file and gain space.', 'Move the knight from d6 and play d5 to free the bishop.', [toUse('The discovered check', `
      e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4
      Re1|Attacks the knight.|e1e4
      Nd6 Nxe5
      Nxb5|Black grabs the bishop. This loses the queen.
      Nxc6+|The knight moves away and the rook gives check.|e1e8 c6d8
      Be7
      Nxd8|White takes the queen.`)]),
    line('ruy-exchange', 'Exchange Variation', EASY, 6, 'You like simple positions and endgames.', `
      Bxc6|White trades and gives Black doubled pawns.
      dxc6|Taking this way opens lines for the bishop and queen.
      O-O|Now e5 is really in danger.|f3e5
      f6|Protects e5.|f6e5
      d4|Opens the centre.|d4e5
      exd4|Black trades.
      Nxd4|White takes back.
      c5|Pushes the knight away.|c5d4
      Nb3|Steps back and attacks c5.|b3c5
      Qxd1|Black trades queens.
      Rxd1|White has four healthy pawns against three on the king’s side.`,
    'Trade pieces. In a pawn endgame, the extra pawn on the king’s side wins.', 'Keep both bishops and use the open lines.', [toAvoid('The fishing pole', `
      e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O
      Bg4|Pins the knight.|g4f3
      h3|Asks the bishop to leave.
      h5|Black leaves it there as bait.|h8h1
      hxg4|Taking is dangerous. Playing d3 is calm and good.
      hxg4|Now the h-file is open.|h8h1
      Nxe5|The losing move.
      Qh4|Checkmate on h1 is coming, and White cannot stop it for long.|h4h1 h4h2`)]),
    line('ruy-open', 'Open Variation', HARD, 9, 'Black takes on e4 and wants active pieces.', `
      Nxe4|Black takes the pawn, but cannot keep it.
      d4|Opens the centre.|d4e5
      b5|Moves the bishop first.|b5a4
      Bb3|Looks at d5 and f7.|b3f7
      d5|Protects the knight.|d5e4
      dxe5|White has the pawn back.
      Be6|Protects d5.|e6d5
      c3|Makes room for the bishop on c2.|b3c2
      Bc5|An active square, looking at f2.|c5f2
      Nbd2|Attacks the knight on e4.|d2e4
      O-O|Black castles.
      Bc2|Attacks the knight again.|c2e4`,
    'Trade the knight on e4, then attack on the king’s side with the help of the pawn on e5.', 'Keep the pieces active and push f5 to support the knight.', [toUse('The loose centre', `
      e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5
      dxe5|Now d5 needs protection.|b3d5
      Be7|Black develops the wrong bishop. It had to go to e6.
      Bxd5|Wins a pawn and attacks both knights.|d5e4 d5c6`)]),
  ]),

  opening(W, 'scotch-game', 'Scotch Game', EASY, 'You like open positions and dislike long theory.', ['e4 e5 Nf3 Nc6 d4'], `
    e4|Takes the centre.
    e5|Black takes an equal share.
    Nf3|Attacks e5.|f3e5
    Nc6|Protects e5.|c6e5
    d4|Opens the centre at once.|d4e5
    exd4|Black takes.
    Nxd4|White has a strong knight in the centre.
    Nf6|Attacks e4.|f6e4
    Nxc6|Trades, to push the e-pawn with gain of time.
    bxc6|Takes back towards the centre.
    e5|Attacks the knight.|e5f6
    Qe7|Pins the pawn to the king.|e7e5
    Qe2|Protects the pawn.|e2e5
    Nd5|The knight finds a square in the centre.
    c4|Attacks it.|c4d5
    Ba6|Pins the pawn to the queen.|a6c4
    b3|Protects c4. White has space, Black has active pieces.|b3c4`,
  'Bring the bishop to b2, castle, and use the space the pawn on e5 gives.', 'Attack the pawns on e5 and c4 before White has developed.', [
    toUse('The unprotected bishop', `
      e4 e5 Nf3 Nc6 d4 exd4 Nxd4
      Bc5|Attacks the knight.|c5d4
      Be3|Protects it, and looks at the bishop on c5.|e3c5
      Nge7|A developing move that misses the threat.
      Nxc6|Now the bishop on c5 is attacked by the bishop on e3.|e3c5 c6d8
      Bxe3|Black trades bishops first…
      Nxd8|…and loses the queen.
      Bxf2+ Kxf2
      Kxd8|White has won a queen for a pawn.`),
    toAvoid('One knight move too many', `
      e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5
      Nxc6|A good move, but be careful now.
      Qf6|Black does not take back yet. The queen threatens f2.|f6f2 c5f2
      Nb4|Saving the knight loses at once. Protect f2 with the queen instead.
      Qxf2#|Checkmate.|f2e1 c5f2`)], [
    line('scotch-classical', 'Classical, 4… Bc5', MID, 7, 'Black attacks your knight with the bishop.', `
      Bc5|Attacks the knight.|c5d4
      Be3|Protects it. There is a trick: taking on c6 is a threat.|e3c5
      Qf6|Attacks the knight again.|f6d4
      c3|Protects it a second time.|c3d4
      Nge7|Develops.
      Bc4|White takes an active diagonal.|c4f7
      Ne5|Attacks the bishop.|e5c4
      Be2|The bishop steps back.
      Qg6|Attacks e4 and g2.|g6e4 g6g2
      O-O|White offers the pawn on e4 to get ahead in development.
      d6|Black wisely develops instead.`,
    'Push f4 to chase the knight, and use the lead in development.', 'Castle and keep the knight on e5 as long as possible.', [same('scotch-game', 0), same('scotch-game', 1)]),
    line('scotch-gambit', 'Scotch Gambit', MID, 6, 'You want to develop fast and attack f7.', `
      Bc4|Does not take back yet. The bishop aims at f7.|c4f7
      Nf6|Attacks e4.|f6e4
      e5|Attacks the knight.|e5f6
      d5|The best answer: counter-attack.|d5c4
      Bb5|Pins the knight on c6.|b5c6
      Ne4|The knight jumps into the centre.
      Nxd4|White takes the pawn back and attacks c6.|d4c6
      Bd7|Breaks the pin.
      Bxc6|White trades.
      bxc6|Black takes back.
      O-O|The king is safe.
      Bc5|Black’s bishop is active. The game is balanced.|c5d4`,
    'Push f3 to chase the knight, then use the pawns on the king’s side.', 'Use the two bishops and push c5 when possible.', [toUse('Two pawns for one check', `
      e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5
      c3|Offers another pawn.|c3d4
      dxc3|Black takes. Developing with Nf6 is safer.
      Bxf7+|The bishop pulls the king out.|f7e8
      Kxf7
      Qd5+|Check, and the bishop on c5 falls.|d5f7 d5c5`)]),
  ]),

  opening(W, 'vienna-game', 'Vienna Game', EASY, 'You want an attack with a pawn on f4, but with less risk.', ['e4 e5 Nc3'], `
    e4|Takes the centre.
    e5|Black takes an equal share.
    Nc3|Protects e4 and keeps the way open for the f-pawn.|f2f4
    Nf6|Attacks e4.|f6e4
    f4|The Vienna Gambit. It attacks e5.|f4e5
    d5|The best answer: hit back in the centre.|d5e4
    fxe5|White takes and attacks the knight.|e5f6
    Nxe4|The knight takes a strong square.
    Nf3|Develops and keeps the queen out of h4.|f3h4
    Be7|Prepares to castle.
    d4|Builds a strong centre.
    O-O|Black castles.
    Bd3|Attacks the knight on e4.|d3e4
    f5|Protects it.|f5e4
    exf6|White takes in passing.
    Bxf6|Black takes back.
    O-O|White is safe, and the rook stands on an open file.|f1f8`,
  'Trade the knight on e4 and use the f-file and the bishop on d3.', 'Keep the knight on e4 and attack the pawn on d4.', [
    toUse('The wrong retreat', `
      e4 e5 Nc3 Nf6 f4
      exf4|Black takes. This is the mistake: the push d5 was right.
      e5|Attacks the knight.|e5f6
      Qe7|Tries to pin the pawn.|e7e5
      Qe2|Breaks the pin.|e2e5
      Ng8 Nf3
      d6|Looks fine, but opens the door.
      Nd5|Attacks the queen and c7 together.|d5e7 d5c7`),
    toAvoid('The knight on g3', `
      e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4
      d3|Possible, but there is a trap in it.
      Qh4+|Check on the open diagonal.|h4e1
      g3
      Nxg3|Black gives the knight.
      hxg3|Taking it is the mistake. Play the knight to f3 and attack the queen instead.
      Qxh1|The pawn on h2 has left the file, so the rook is lost.|h4h1`)], [
    line('vienna-accepted', 'Gambit accepted, 3… exf4', EASY, 5, 'The most common mistake by Black. Learn to use it.', `
      exf4|Black takes, and gives White the centre.
      e5|Pushes the knight away.|e5f6
      Ng8|There is no good square, so it goes home.
      Nf3|Develops and stops the queen from giving check on h4.|f3h4
      d6|Black attacks the centre.|d6e5
      d4|White supports it.|d4e5
      dxe5|Black opens the file.
      Qe2|Pins the pawn. White will take it back with a big lead.|e2e5
      Be7|Blocks the file.
      Qxe5|White has the pawn back and is far ahead in development.`,
    'Develop with the bishop to f4 and castle long.', 'Develop as fast as possible and trade queens.', [same('vienna-game', 0)]),
    line('vienna-bishop', 'With 3. Bc4', MID, 4, 'You prefer calm development to the gambit.', `
      Bc4|Aims at f7.|c4f7
      Nc6|Develops.
      d3|Protects e4 and the bishop.|d3e4 d3c4
      Na5|Black wants to trade the bishop.|a5c4
      Nge2|White does not mind.
      Nxc4|Black trades.
      dxc4|Now White controls d5 firmly.|c3d5 c4d5
      Bc5|Black develops.
      O-O|The king is safe.
      d6|Black supports e5.|d6e5`,
    'Use the square d5: put a knight there. Then push f4.', 'Castle and use the pair of bishops.', [toUse('Too many threats', `
      e4 e5 Nc3 Nf6 Bc4
      Nxe4|A known trick: Black hopes for a fork on d5.
      Qh5|White does not take back. Checkmate on f7 is the threat.|h5f7 c4f7
      Nxc3|Black grabs another knight. The knight had to go to d6.
      Qxf7#|Checkmate.|f7e8 c4f7`)]),
    line('vienna-knight-c6', 'With 2… Nc6', MID, 3, 'Black protects e5. You bring the queen out with a threat.', `
      Nc6|Protects e5.|c6e5
      Bc4|Aims at f7.|c4f7
      Bc5|Black does the same.|c5f2
      Qg4|Attacks g7.|g4g7
      g6|The safest answer.
      Qf3|Now the threat is f7.|f3f7
      Nf6|Blocks.
      Nge2|Develops and keeps f3 free for the queen.
      d6|Frees the bishop.
      d3|White does the same. Castling long is possible.`,
    'Play Bg5 to pin the knight, and attack on the dark squares.', 'Play Bg4 or Nd4 to chase the queen.', [toUse('The queen that takes f2', `
      e4 e5 Nc3 Nc6 Bc4 Bc5
      Qg4|Attacks g7.|g4g7
      Qf6|Protects g7 and threatens f2. It looks strong.|f6f2
      Nd5|White lets Black take, and attacks queen and c7.|d5f6 d5c7
      Qxf2+
      Kd1|Black’s queen is short of squares, and both c7 and g7 are under attack.|d5c7 g4g7`)]),
  ]),

  opening(W, 'kings-gambit', 'King’s Gambit', HARD, 'You love wild attacks and accept that your own king is at risk.', ['e4 e5 f4'], `
    e4|Takes the centre.
    e5|Black takes an equal share.
    f4|Offers a pawn to open the f-file. Good defence gives Black the better chances, so this is for sharp games.|f4e5
    exf4|Black accepts.
    Nf3|Stops the check on h4.|f3h4
    g5|Protects the extra pawn.|g5f4
    h4|Attacks the chain at once.|h4g5
    g4|Pushes on and attacks the knight.|g4f3
    Ne5|The knight takes a strong square.|e5f7 e5g4
    Nf6|Develops and attacks e4.|f6e4
    Bc4|Aims at f7.|c4f7
    d5|Blocks the bishop.|d5c4
    exd5|White takes.
    Bd6|Attacks the knight.|d6e5
    d4|Protects it. White has quick development for the pawn.|d4e5`,
  'Take back on f4 with the bishop, castle, and attack on the f-file.', 'Finish developing, return a pawn if needed, and attack the open white king.', [
    toUse('The weak diagonal', `
      e4 e5 f4 exf4 Nf3 g5 h4
      f6|Protects g5 with a pawn. It opens the way to the king.
      Nxg5|White gives the knight.
      fxg5|Taking is the mistake.
      Qh5+|Check on the open diagonal.|h5e8
      Ke7
      Qxg5+|White has a very strong attack for the knight.|g5e7 g5d8`),
    toAvoid('The check on h4', `
      e4 e5 f4
      Bc5|Black declines and leaves e5 as bait.
      fxe5|White takes it. This loses a rook.
      Qh4+|Check.|h4e1
      g3
      Qxe4+|Check again, and the rook on h1 is attacked.|e4e1 e4h1`)], [
    line('kings-gambit-declined', 'Declined, 2… Bc5', MID, 3, 'Black refuses the pawn and stops you from castling.', `
      Bc5|Keeps White from castling, and sets a trap on e5.|c5g1
      Nf3|Develops first. Do not take on e5 now.|f3h4
      d6|Protects e5.|d6e5
      c3|Prepares d4 to chase the bishop.|c3d4
      Nf6|Attacks e4.|f6e4
      d4|Takes the centre.|d4c5
      exd4|Black trades.
      cxd4|White takes back and attacks the bishop.|d4c5
      Bb4+|The bishop leaves with check.
      Bd2|Blocks. White has a full pawn centre.`,
    'Hold the centre, develop, and castle.', 'Attack the centre at once with Nxe4 or d5.', [same('kings-gambit', 1)]),
    line('falkbeer', 'Falkbeer Counter-Gambit', MID, 3, 'Black answers your gambit with another one.', `
      d5|Black attacks the centre instead of taking.|d5e4
      exd5|The right capture. Taking on e5 loses a rook.
      e4|Takes space and holds back the knight.|e4f3
      d3|Attacks that pawn.|d3e4
      Nf6|Protects it.|f6e4
      dxe4|White takes.
      Nxe4|Black takes back with an active knight.
      Nf3|Covers h4.|f3h4
      Bc5|Threatens f2.|c5f2 e4f2
      Qe2|Attacks the knight, which is now pinned to the king.|e2e4 e2e8`,
    'Play Nc3 or Be3 and castle long. White keeps an extra pawn.', 'Castle fast and use the open e-file.', [toAvoid('Taking the wrong pawn', `
      e4 e5 f4
      d5|Now two pawns can be taken.
      fxe5|The wrong one.
      Qh4+|Check.|h4e1
      g3
      Qxe4+|Check, and the rook on h1 is lost.|e4e1 e4h1`)]),
    line('kings-gambit-modern', 'Modern Defence, 3… d5', MID, 5, 'Black gives the pawn back for a healthy position.', `
      d5|Opens the centre at once.|d5e4
      exd5|White takes.
      Nf6|Attacks the pawn.|f6d5
      Bc4|Protects it.|c4d5
      Nxd5|Black takes anyway, and trades are possible.
      O-O|The king is safe, and the rook looks down the f-file.|f1f4
      Be7|Prepares to castle.
      d4|Takes the centre and attacks f4.|c1f4
      O-O|Both kings are safe. The game is balanced.`,
    'Win back the pawn on f4 and use the open lines.', 'Protect f4 as long as it helps, then finish developing.', [same('kings-gambit', 0)]),
  ]),

  opening(W, 'english-opening', 'English Opening', MID, 'You like to control the centre from the side.', ['c4'], `
    c4|Controls d5 from the side.|c4d5
    e5|Black takes the centre.
    Nc3|Controls d5 again.|c3d5
    Nf6|Develops.
    Nf3|Attacks e5.|f3e5
    Nc6|Protects e5.|c6e5
    g3|Prepares the bishop’s best square.|f1g2
    d5|Black opens the centre.|d5c4
    cxd5|White takes.
    Nxd5|Black takes back.
    Bg2|The bishop looks at d5 and beyond.|g2d5
    Nb6|Steps out of the bishop’s line.
    O-O|The king is safe.
    Be7|Prepares to castle. The bishop avoids c5 for a reason: see the trap.
    d3|Frees the other bishop.
    O-O|It is a Sicilian with colours reversed, and White has an extra move.`,
  'Put pressure on the queen’s side: a3, b4, and a rook on c1.', 'Use the space in the centre and support the pawn on e5.', [
    toUse('The bishop on c5', `
      c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2
      Bc5|Looks active, but e5 is now weak.
      Nxe5|White takes the pawn.|e5c6
      Nxe5|Black takes the knight.
      Nxd5|And White takes this one. White is a pawn ahead.|g2d5`),
    toAvoid('The slow pawn move', `
      c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5
      e3|Too slow. Taking on d5 was right.
      d4|The pawn attacks the knight.|d4c3
      exd4
      exd4|Now the e-file is open towards the white king, and the knight must move again.|d4c3 d8e7`)], [
    line('english-symmetrical', 'Symmetrical, 1… c5', EASY, 1, 'Black copies you.', `
      c5|Controls d4, just as White controls d5.|c5d4
      Nc3|Controls d5.|c3d5
      Nc6|Black copies.
      g3|Prepares Bg2.|f1g2
      g6|Black copies again.
      Bg2|A long diagonal for the bishop.|g2b7
      Bg7|The same for Black.|g7b2
      Nf3|Develops and prepares d4.|f3d4
      Nf6|Black develops.
      O-O|The king is safe.
      O-O|So is Black’s.
      d4|White breaks the symmetry first.|d4c5
      cxd4|Black takes.
      Nxd4|White has more space.`,
    'Use the space and the bishop on g2 to press on the queen’s side.', 'Trade a pair of knights and push d6 and a6.', [toUse('The long diagonal opens', `
      c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 Nf6 O-O O-O d4 cxd4 Nxd4
      Nxd4|Black trades. Now nothing stands on c6 any more.
      Qxd4
      b6|Wants to put the bishop on b7, one move too late.
      Bxa8|The rook in the corner was unprotected.|g2a8`)]),
    line('english-botvinnik', 'Botvinnik setup', MID, 2, 'You want one solid setup you can always play.', `
      Nc3|Controls d5.|c3d5
      Nc6|Develops.
      g3|Prepares Bg2.
      g6|Black does the same.
      Bg2|Controls d5 again.|g2d5
      Bg7|Black develops.
      d3|Frees the other bishop.
      d6|Black supports e5.
      e4|The Botvinnik setup: pawns on c4, d3 and e4 hold d5 like a wall.|c4d5 e4d5
      Nge7|Leaves the way open for the f-pawn.|f7f5
      Nge2|White does the same.|f2f4
      O-O|Black castles.
      O-O|White castles.`,
    'Push f4 on one side or b4 on the other. A knight on d5 supports both.', 'Push f5, and try to put a knight on d4.', [toUse('Trading on d5', `
      c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 e4
      Be6|Black wants to stop the knight from using d5.
      Nge2 Nge7
      Nd5|White goes there anyway.
      Nxd5|Black trades. This is the mistake.
      cxd5|The pawn attacks bishop and knight.|d5e6 d5c6`)]),
  ]),

  opening(W, 'kings-indian-attack', 'King’s Indian Attack', EASY, 'You want to play the same good moves against almost anything.', ['Nf3 d5 g3', 'Nf3 Nf6 g3', 'e4 e6 d3 d5 Nd2', 'Nf3 c5 g3'], `
    Nf3|Develops and controls e5.|f3e5
    d5|Black takes the centre.
    g3|Prepares the bishop.|f1g2
    Nf6|Develops.
    Bg2|The bishop looks at d5.|g2d5
    e6|Supports d5.
    O-O|The king is already safe.
    Be7|Prepares to castle.
    d3|Prepares e4.|e2e4
    O-O|Black castles.
    Nbd2|Supports e4.|d2e4
    c5|Black gains space.
    e4|The key push.|e4d5
    Nc6|Black develops.
    Re1|Supports the next push, e5.|e4e5`,
  'Push e5, then bring pieces to the king’s side: h4, Nf1 and Bf4.', 'Push the pawns on the queen’s side: b5, a5 and b4.', [
    toUse('The fork on e5', `
      Nf3 d5 g3 Nf6 Bg2 e6 O-O
      Bd6|An active square, but the bishop can be hit there.
      d3 O-O Nbd2 c5
      Re1|Supports the push.|e1e5
      Nc6
      e4|Now e5 is a threat.|e4e5
      b6|Black does not see it.
      e5|The pawn attacks bishop and knight. White wins a piece.|e5d6 e5f6`),
    toAvoid('The pawn too far', `
      Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 e4 Nc6 Re1
      Qc7|Watches e5.|c7e5
      e5|Good, but the pawn needs help now.
      Nd7|Attacks it a third time.|d7e5 c6e5 c7e5
      h4|White attacks too early. The queen to e2 was needed.
      Ndxe5|Black wins the pawn.`)], [
    line('reti-opening', 'Réti Opening, 2. c4', MID, 2, 'You want to attack d5 from the side.', `
      c4|Attacks d5 at once.|c4d5
      e6|Black supports it.|e6d5
      g3|Prepares Bg2.
      Nf6|Develops.
      Bg2|Looks at d5.|g2d5
      Be7|Prepares to castle.
      O-O|The king is safe.
      O-O|Black castles.
      b3|Protects c4 and makes room for the other bishop.|c1b2
      c5|Black gains space.
      Bb2|Two bishops look across the whole board.|b2g7 g2d5`,
    'Trade on d5 at a good moment and press with both bishops.', 'Push d4 to close the long diagonal, or develop with Nc6 and b6.', [toUse('Holding the pawn', `
      Nf3 d5 c4
      dxc4|Black takes.
      e3|Attacks the pawn.|f1c4
      b5|Black wants to keep it.
      a4|Attacks the chain.|a4b5
      c6|The natural defence, but not a good one.
      axb5 cxb5
      b3|The chain breaks. White gets the pawn back with a strong position.|b3c4`)], ['Nf3 d5 c4', 'c4 e6 Nf3 d5']),
    line('kia-bishop-g4', 'Against 2… Bg4', EASY, 3, 'Black brings the bishop out early.', `
      Bg4|Attacks the knight.|g4f3
      Bg2|Protects it.|g2f3
      Nd7|Black develops and controls e5.
      d4|With the bishop on g4, White prefers this push.|d4e5
      e6|Supports d5.
      O-O|The king is safe.
      Ngf6|Develops.
      Nbd2|Prepares e4.|d2e4
      Be7|Prepares to castle.
      Re1|Supports e4.|e1e4`,
    'Push e4 when everything is ready.', 'Castle and push c5.', [same('kings-indian-attack', 0)]),
  ]),

  opening(W, 'catalan-opening', 'Catalan Opening', HARD, 'You like long, quiet pressure from a bishop on g2.', ['d4 Nf6 c4 e6 g3', 'd4 d5 c4 e6 g3', 'd4 d5 c4 e6 Nf3 Nf6 g3', 'd4 Nf6 c4 e6 Nf3 d5 g3'], `
    d4|Takes the centre.
    Nf6|Controls e4.|f6e4
    c4|Controls d5.|c4d5
    e6|Prepares d5.
    g3|The Catalan: the bishop goes to g2.|f1g2
    d5|Black takes the centre.|d5c4
    Bg2|Looks at d5 and b7.|g2b7
    Be7|Prepares to castle.
    Nf3|Develops.
    O-O|Black castles.
    O-O|White castles.
    dxc4|Black takes the pawn, and the long diagonal opens.|g2b7
    Qc2|Attacks the pawn.|c2c4
    a6|Prepares b5.|b7b5
    Qxc4|White takes it back.
    b5|Gains time on the queen.|b5c4
    Qc2|Watches c7.|c2c7
    Bb7|Blocks the diagonal.|b7g2
    Bd2|Prepares Ba5 to press on c7.|d2a5`,
  'Stop the push c5 and press on c7.', 'Push c5. After that the position is equal.', [
    toUse('The check on a4', `
      d4 Nf6 c4 e6 g3 d5 Bg2
      Bb4+|Check.|b4e1
      Nc3|White blocks with the knight.
      dxc4|Black takes the pawn. This loses a piece.
      Qa4+|Attacks king and bishop.|a4e8 a4b4
      Nc6|Protects the bishop.
      Bxc6+|Removes the protector.
      bxc6
      Qxb4|The bishop is gone.`),
    toAvoid('Too few defenders', `
      d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 c5 O-O
      Nc6|Attacks d4 again.|c6d4 c5d4
      Nc3|Develops, but d4 falls. The queen to a4 is right.
      cxd4
      Nxd4|Taking back loses the knight.
      Nxd4|Take with the knight, because the queen protects it. Taking with the queen loses her to a check on c6.|d8d4`)], [
    line('catalan-open', 'Open Catalan, 4… dxc4', MID, 7, 'Black takes the pawn early.', `
      dxc4|Black takes before castling.
      Nf3|Develops first. The pawn will come back.
      c5|Attacks d4.|c5d4
      O-O|The king is safe.
      Nc6|Attacks d4 again.|c6d4
      Qa4|Pins the knight and attacks c4.|a4c6 a4c4
      Bd7|Breaks the pin.
      Qxc4|White has the pawn back.`,
    'Take on c5 and use the long diagonal.', 'Trade on d4 and finish developing.', [same('catalan-opening', 1), same('catalan-opening', 0)]),
    line('catalan-closed', 'Closed Catalan', MID, 11, 'Black keeps the centre closed.', `
      Nbd7|Supports the knight and keeps d5 firm.
      Qc2|Protects c4 and prepares e4.|c2e4 c2c4
      c6|Makes d5 solid.|c6d5
      Nbd2|Supports e4.|d2e4
      b6|Prepares the bishop’s move to b7.
      e4|The key push.|e4d5
      Bb7|Black finishes developing.`,
    'Push e5 to gain space, or trade on d5 and press on the c-file.', 'Push c5 at the right moment to free the bishop on b7.', [toUse('The hole on c6', `
      d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O Nbd7 Qc2
      b6|Too early: c6 has no protection.
      cxd5
      exd5|Taking with the knight was better.
      Qc6|The queen enters and attacks the rook.|c6a8 c6d5
      Rb8
      Bf4|Attacks c7 as well. Black is tied up.|f4c7 c6c7`)]),
  ]),

  opening(W, 'colle-system', 'Colle System', EASY, 'You want a simple plan: develop, then push e4.', ['d4 d5 Nf3 Nf6 e3', 'd4 Nf6 Nf3 e6 e3', 'd4 Nf6 Nf3 d5 e3', 'd4 d5 Nf3 e6 e3', 'd4 d5 e3', 'd4 Nf6 Nf3 g6 e3'], `
    d4|Takes the centre.
    d5|Black does the same.
    Nf3|Controls e5.|f3e5
    Nf6|Black develops.
    e3|Frees the bishop on f1. The other bishop will wait.|f1d3
    e6|Black frees a bishop too.
    Bd3|Looks at h7 and supports e4.|d3h7 d3e4
    c5|Attacks d4.|c5d4
    c3|Protects d4.|c3d4
    Nc6|Attacks d4 again.|c6d4
    Nbd2|Prepares e4.|d2e4
    Bd6|Black prepares e5.|d6e5
    O-O|The king is safe.
    O-O|Black castles.
    dxc5|Trades first, so the centre opens in White’s favour.
    Bxc5|Black takes back.
    e4|The push White was waiting for. It frees the last bishop.|e4d5`,
  'After e4, bring the queen to e2 and attack on the king’s side.', 'Push e5, or take on e4 and use the open d-file.', [
    same('colle-zukertort', 0),
    toAvoid('The fork on d3', `
      d4 Nf6 Nf3
      g6|Against this setup the usual bishop square is risky.
      e3 Bg7
      Bd3|Here e2 is safer.
      O-O O-O d6 c3
      Nbd7|Prepares e5.|e7e5
      b3|White does not see it. The knight to d2 was needed.
      e5|Threatens to push again.|e5e4
      Bb2
      e4|The pawn attacks bishop and knight.|e4d3 e4f3`)], [
    line('colle-zukertort', 'Zukertort, with b3', EASY, 8, 'You want both bishops looking at the enemy king.', `
      b3|Makes room for the other bishop.|c1b2
      Nc6|Black develops.
      O-O|The king is safe.
      Bd6|Looks at h2.|d6h2
      Bb2|Now both bishops point at the king’s side.|b2g7 d3h7
      O-O|Black castles.
      Nbd2|Supports e4 and e5.|d2e4`,
    'Put a knight on e5, push f4, and bring the queen to f3.', 'Push e5 only when it is well prepared, or play b6 and Bb7.', [toUse('The push that fails', `
      d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 O-O Bd6 Bb2 O-O Nbd2
      e5|Black wants to free the game. It loses a piece.|e5d4
      dxe5
      Nxe5|Pinned pieces cannot take back often enough.
      Nxe5 Bxe5
      Bxe5|White has won a bishop.`)]),
    line('colle-bishop-f5', 'Against 3… Bf5', EASY, 5, 'Black takes your favourite diagonal. Change plan.', `
      Bf5|Stops Bd3.|f5d3
      c4|Attacks the centre, because b7 lost its protector.|c4d5
      c6|Protects d5.|c6d5
      Nc3|Attacks d5 again.|c3d5
      e6|Supports it.
      Nh4|Chases the bishop.|h4f5
      Bg6|It steps back.
      Nxg6|White takes a bishop for a knight.
      hxg6|Black takes back. White has the pair of bishops.`,
    'Play g3 and Bg2, castle, and push e4 later.', 'Stay solid with Nbd7 and Bd6, and push e5 or c5.', [toUse('The b-pawn again', `
      d4 d5 Nf3 Nf6 e3 Bf5 c4 c6 Nc3 e6
      Qb3|Attacks b7.|b3b7
      Nbd7|Black forgets the pawn.
      Qxb7|White wins a pawn and attacks c6.|b7c6`)]),
  ]),

  opening(E4, 'french-defence', 'French Defence', MID, 'You like a strong pawn chain and counter-attacks.', ['e4 e6'], `
    e4|White takes the centre.
    e6|Prepares d5.|d7d5
    d4|White builds a full centre.
    d5|Attacks e4.|d5e4
    Nc3|Protects it.|c3e4
    Nf6|Attacks it again.|f6e4
    Bg5|Pins the knight.|g5f6
    Be7|Breaks the pin.
    e5|White gains space.|e5f6
    Nfd7|The knight steps back and will attack the centre.
    Bxe7|White trades.
    Qxe7|Black takes back.
    f4|White protects e5.|f4e5
    O-O|Black castles.
    Nf3|White develops.
    c5|The most important move in the French: attack the centre at its base.|c5d4`,
  'Use the space on the king’s side. Keep the pawn on e5 protected.', 'Attack d4 with c5 and Nc6, then open the f-file with f6.', [
    toUse('The pinned defender', `
      e4 e6 d4 d5 Nc3
      Bb4|Pins the knight, so it no longer protects e4.|b4c3
      Nf3|White develops and forgets about that.
      dxe4|Wins the pawn.
      Ne5
      Nf6|Protects it. Black is simply a pawn ahead.|f6e4`),
    toAvoid('The poisoned d-pawn', `
      e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6
      Bd3|White seems to leave d4 without protection.
      cxd4 cxd4
      Nxd4|The mistake. First the bishop had to go to d7.
      Nxd4
      Qxd4|And this loses the queen.
      Bb5+|Check, and White’s queen takes on d4 next.|b5e8 d1d4`)], [
    line('french-advance', 'Advance Variation, 3. e5', EASY, 4, 'White pushes past. You attack the base of the chain.', `
      e5|White gains space.
      c5|Attacks d4 at once.|c5d4
      c3|White protects it.|c3d4
      Nc6|Attacks it again.|c6d4
      Nf3|White protects it again.|f3d4
      Qb6|A third attacker, which also looks at b2.|b6d4 b6b2
      Be2|White prepares to castle.
      cxd4|Trades, so that d4 stays weak.
      cxd4|White takes back.
      Nh6|The knight heads for f5.|h6f5
      Nc3|White develops.
      Nf5|A fourth attacker on d4.|f5d4`,
    'Protect d4 and use the space on the king’s side.', 'Keep the pressure on d4. Every piece should look at it.', [same('french-defence', 1)]),
    line('french-winawer', 'Winawer Variation, 3… Bb4', HARD, 5, 'You want the sharpest French.', `
      Bb4|Pins the knight.|b4c3
      e5|White pushes on.
      c5|Attacks the centre.|c5d4
      a3|White asks the bishop.|a3b4
      Bxc3+|Black trades and damages White’s pawns.
      bxc3|White takes back.
      Ne7|Develops and prepares to castle.
      Qg4|White attacks g7.|g4g7
      O-O|Black castles into it, which is safe with care.
      Bd3|White looks at h7.|d3h7
      Nbc6|Black attacks d4 again.|c6d4`,
    'Attack the king with the queen and both bishops.', 'Attack the weak pawns on c3 and d4, and push f5 when needed.', [same('french-defence', 0)]),
    line('french-tarrasch', 'Tarrasch Variation, 3. Nd2', MID, 4, 'White avoids the pin.', `
      Nd2|Protects e4 and avoids a pin.|d2e4
      Nf6|Attacks e4.|f6e4
      e5|White pushes on.|e5f6
      Nfd7|The knight steps back.
      Bd3|White develops.
      c5|Attacks d4.|c5d4
      c3|White protects it.|c3d4
      Nc6|Attacks it again.|c6d4
      Ne2|White protects it again.|e2d4
      cxd4|Trades first.
      cxd4|White takes back.
      f6|Now attack the other pawn.|f6e5
      exf6|White trades.
      Nxf6|Black’s pieces come alive.`,
    'Castle and use the hole on e5.', 'Play Bd6 and castle. Pressure on the f-file makes up for the pawn on e6.', [toAvoid('One move too early', `
      e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2
      f6|The right idea at the wrong moment. Trade on d4 first.
      Nf4|Aims at e6, and the queen can come to h5.|f4e6 d1h5
      fxe5|Black takes and overlooks e6.
      Nxe6|The knight attacks the queen from a square where it cannot be chased.|e6d8`)]),
    line('french-exchange', 'Exchange Variation', EASY, 4, 'White trades. Your bishop on c8 is free.', `
      exd5|White trades.
      exd5|The bishop on c8 is open at once.|c8g4
      Nf3|White develops.
      Nf6|Black does the same.
      Bd3|White looks at h7.
      Bd6|Black looks at h2.|d6h2
      O-O|White castles.
      O-O|Black castles.
      Bg5|White pins the knight.|g5f6
      Bg4|Black does the same.|g4f3`,
    'Break the symmetry with Nbd2, c3 and Qc2.', 'Do the same. The first player to win control of the e-file is better.', [toUse('The knight that left h2', `
      e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O Bg5 Bg4 Nbd2 Nbd7 c3 c6 Qc2
      Qc7|Queen and bishop now aim at h2.|c7h2 d6h2
      Rfe1 Rfe8
      Nh4|The knight leaves h2 without enough protection.
      Bxh2+|Black wins a pawn with check.|h2g1`)]),
  ]),

  opening(E4, 'scandinavian-defence', 'Scandinavian Defence', EASY, 'You want a clear plan from move one, and few surprises.', ['e4 d5'], `
    e4|White takes the centre.
    d5|Attacks it at once.|d5e4
    exd5|White takes.
    Qxd5|Black takes back.
    Nc3|White attacks the queen.|c3d5
    Qa5|A safe and active square.
    d4|White takes the centre.
    Nf6|Develops.
    Nf3|White develops.
    c6|Gives the queen a way back and controls d5.|a5d8 c6d5
    Bc4|White takes an active square.|c4f7
    Bf5|The bishop comes out before e6.|f5c2
    Bd2|Prepares to move the knight and attack the queen.|d2a5
    e6|Black is solid. The setup looks like a Caro-Kann.`,
  'Use the lead in development. The move Nd5 can be a surprise.', 'Play Nbd7 and Bb4 or Be7, and castle. Move the queen back to d8 or c7 when needed.', [
    same('scandinavian-qd6', 0),
    toAvoid('The queen on c6', `
      e4 d5 exd5 Qxd5 Nc3
      Qc6|A natural-looking square, and a terrible one.
      Bb5|The bishop pins the queen to the king. If she takes, the knight takes back.|b5c6 c3b5`)], [
    line('scandinavian-qd6', 'With 3… Qd6', MID, 5, 'You prefer the queen in the centre.', `
      Qd6|Keeps an eye on the centre.
      d4|White takes the centre.
      Nf6|Develops.
      Nf3|White develops.
      c6|Protects d5 and gives the queen a square on c7.|d6c7
      Ne5|White takes a strong square.
      Nbd7|Challenges the knight.|d7e5
      Bf4|Protects it and looks at the queen.|f4d6
      Nd5|Attacks the bishop and offers trades.|d5f4 d5c3`,
    'Keep the knight on e5 and castle long.', 'Trade pieces on e5 and c3, and develop the bishop to f5.', [toUse('The forgotten knight', `
      e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 c6 Ne5
      Nbd7|Attacks the knight.|d7e5
      Bc4|White develops and forgets that e5 needs protection.
      Nxe5
      dxe5
      Qxe5+|Check, and a pawn is won.|e5e1`)]),
    line('scandinavian-nf6', 'With 2… Nf6', MID, 3, 'You don’t want your queen chased.', `
      Nf6|Attacks the pawn with a knight instead.|f6d5
      d4|White develops and lets it go.
      Nxd5|Black has the pawn back.
      Nf3|White develops.
      g6|Prepares Bg7.|f8g7
      Be2|White prepares to castle.
      Bg7|The bishop looks at d4.|g7d4
      O-O|White castles.
      O-O|Black castles.
      c4|White gains space.|c4d5
      Nb6|The knight steps back and looks at c4.|b6c4`,
    'Use the space and develop with Nc3 and Be3.', 'Attack the centre with Nc6, Bg4 and e5.', [toUse('The pawn that comes back', `
      e4 d5 exd5 Nf6
      c4|White wants to keep the pawn.
      e6|Black offers another for quick development.
      dxe6 Bxe6 d4
      Bb4+|Check.|b4e1
      Bd2
      Qe7|Lines up with the white king.|e7e1
      Bxb4|White takes. Blocking with the bishop on e2 was better.
      Qxb4+|Check, and the queen attacks b2 and c4.|b4b2 b4c4
      Qd2
      Nc6|Black is far ahead in development.`)]),
  ]),

  opening(E4, 'pirc-defence', 'Pirc Defence', MID, 'You let White take the centre, and then attack it.', ['e4 d6 d4 Nf6', 'e4 d6 d4 g6', 'e4 g6'], `
    e4|White takes the centre.
    d6|Controls e5.|d6e5
    d4|White takes the whole centre.
    Nf6|Attacks e4.|f6e4
    Nc3|White protects it.|c3e4
    g6|Prepares the bishop.|f8g7
    Nf3|White develops.
    Bg7|Looks at the centre from far away.|g7d4
    Be2|White prepares to castle.
    O-O|Black is safe early.
    O-O|White castles.
    c6|Prepares b5 or d5.|b7b5
    a4|White stops b5.|a4b5
    Nbd7|Prepares e5.|e7e5`,
  'Keep the strong centre and gain space.', 'Push e5 or c5 to attack the centre.', [
    same('pirc-austrian', 0),
    toAvoid('The bishop on f7', `
      e4 g6 d4 Bg7 Nf3 d6
      Bc4|Looks at f7.|c4f7
      Nd7|A normal move that blocks the bishop on c8. It loses at once.
      Bxf7+|White gives the bishop.|f7e8
      Kxf7
      Ng5+|Check. The way to e6 is open.|g5f7 g5e6
      Ke8
      Ne6|The queen is trapped.|e6d8`)], [
    line('pirc-austrian', 'Austrian Attack, 4. f4', HARD, 6, 'White builds a huge centre. You strike at once.', `
      f4|White wants everything.
      Bg7|Black develops.
      Nf3|White develops.
      c5|Hits the centre before it is ready.|c5d4
      dxc5|White takes.
      Qa5|Pins the knight and will take the pawn back.|a5c5 a5c3
      Bd3|White develops.
      Qxc5|Black has the pawn back, and White cannot castle yet.|c5g1
      Qe2|White prepares Be3.|c1e3
      O-O|Black castles.
      Be3|Chases the queen.|e3c5
      Qa5|The queen steps back.`,
    'Castle and attack with f5.', 'Attack with Bg4 and Nc6, and use the c-file.', [toUse('One pawn too greedy', `
      e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5
      Qa5|Pins the knight.|a5c3
      cxd6|White takes a second pawn. Developing was better.
      Nxe4|The knight on c3 is pinned, so Black can take. It is now attacked three times.|e4c3 g7c3 a5c3`)]),
    line('pirc-150', '150 Attack, Be3 and Qd2', MID, 6, 'White wants to trade your bishop and attack.', `
      Be3|White prepares Qd2 and Bh6.|e3h6
      c6|Black waits with castling and prepares b5.|b7b5
      Qd2|White continues.|d2h6
      b5|Black gains space and threatens b4.|b5b4
      Bd3|White protects e4.|d3e4
      Nbd7|Black develops.
      Nf3|White develops.
      Bg7|Only now, when Black’s play has already begun.`,
    'Castle, trade the bishops on h6, and push e5.', 'Push b4 or e5. Castle only when it is safe.', [same('pirc-defence', 1)]),
  ]),

  opening(E4, 'alekhine-defence', 'Alekhine Defence', HARD, 'You like to provoke, and to attack pawns that went too far.', ['e4 Nf6'], `
    e4|White takes the centre.
    Nf6|Attacks it and invites White to push.|f6e4
    e5|White pushes.|e5f6
    Nd5|The knight steps aside.
    d4|White supports the pawn.|d4e5
    d6|Attacks it.|d6e5
    Nf3|White develops.
    Bg4|Pins the knight that protects the centre.|g4f3
    Be2|Breaks the pin.
    e6|Supports the knight.|e6d5
    O-O|White castles.
    Be7|Prepares to castle.
    c4|White gains more space.|c4d5
    Nb6|The knight attacks c4.|b6c4`,
  'Use the space, but keep the centre protected.', 'Castle, then attack d4 and e5 with Nc6 and dxe5.', [
    same('alekhine-four-pawns', 0),
    toAvoid('The knight on f7', `
      e4 Nf6 e5 Nd5 d4 d6 Nf3
      dxe5|Playable.
      Nxe5
      Nd7|Black wants to trade the knight. It is a dangerous moment.
      Nxf7|White gives it up for an attack.|f7d8
      Kxf7
      Qh5+|Check. To keep the knight on d5, the king must walk to e6.|h5f7 h5d5`)], [
    line('alekhine-exchange', 'Exchange Variation', EASY, 6, 'White trades and keeps a small space advantage.', `
      c4|White chases the knight.|c4d5
      Nb6|It steps back.
      exd6|White trades.
      cxd6|Black gets an extra pawn in the centre.
      Nc3|White develops.
      g6|Prepares Bg7.|f8g7
      Be3|White protects d4.|e3d4
      Bg7|The bishop attacks d4.|g7d4
      Rc1|White leaves the dangerous diagonal.
      O-O|Black castles and will attack d4.`,
    'Protect d4 and gain space with b3 and c5.', 'Attack d4 with Nc6 and Bg4 or e5.', [toAvoid('The wrong square', `
      e4 Nf6 e5
      Ne4|The knight had to go to d5.
      d3|Attacks it.|d3e4
      Nc5
      d4|Attacks it again. White gains moves and space for free.|d4c5`)]),
    line('alekhine-four-pawns', 'Four Pawns Attack', HARD, 6, 'White takes everything. You prove it is too much.', `
      c4|Chases the knight.|c4d5
      Nb6|It steps back.
      f4|Four pawns in the centre.
      dxe5|Black starts to open it.
      fxe5|White takes back.
      Nc6|Attacks d4.|c6d4
      Be3|White protects it.|e3d4
      Bf5|The bishop comes out before e6.
      Nc3|White develops.
      e6|Supports the pieces.
      Nf3|White protects the centre again.
      Be7|Prepares to castle and to push f6.|f7f6`,
    'Hold the centre and finish developing. Then the space will count.', 'Attack the centre with f6, Bg4 and Qd7.', [toUse('The forgotten d-pawn', `
      e4 Nf6 e5 Nd5 c4 Nb6 d4 d6 f4 dxe5 fxe5
      Nc6|Attacks d4.|c6d4
      Be2|White develops, but d4 needed help. The bishop belongs on e3.
      Qxd4|Black wins the pawn, and e5 is weak too.|d4e5`)]),
  ]),

  opening(E4, 'petrov-defence', 'Petrov Defence', EASY, 'You want a solid, equal game.', ['e4 e5 Nf3 Nf6'], `
    e4|White takes the centre.
    e5|Black does the same.
    Nf3|White attacks e5.|f3e5
    Nf6|Black attacks e4 instead of protecting.|f6e4
    Nxe5|White takes.
    d6|First chase the knight. Never take on e4 at once.|d6e5
    Nf3|It goes back.
    Nxe4|Now Black takes.
    d4|White takes the centre.
    d5|Protects the knight.|d5e4
    Bd3|Attacks it.|d3e4
    Nc6|Develops and looks at d4.|c6d4
    O-O|White castles.
    Be7|Prepares to castle.`,
  'Chase the knight from e4 with Re1 and c4.', 'Keep the knight on e4 as long as you can, and castle.', [
    toUse('The piece for two pawns', `
      e4 e5 Nf3 Nf6
      Nc3 Nc6
      Nxe5|The Halloween Gambit. White gives a knight for the centre.
      Nxe5
      d4|Chases it.|d4e5
      Ng6
      e5|Chases the other one.|e5f6
      Ng8|Stay calm. Black is a whole knight ahead and only needs to develop.`),
    toAvoid('Copying too long', `
      e4 e5 Nf3 Nf6 Nxe5
      Nxe4|Black copies. The move d6 had to come first.
      Qe2|Attacks the knight.|e2e4
      Nf6|It runs away and opens the file.
      Nc6+|The queen gives check and the knight takes the black queen next.|e2e8 c6d8`)], [
    line('petrov-knight-c3', 'With 5. Nc3', EASY, 8, 'White trades knights and castles long.', `
      Nc3|Offers a trade.|c3e4
      Nxc3|Take it. Protecting with the bishop on f5 loses a piece.
      dxc3|White opens lines for the pieces.
      Be7|Prepares to castle.
      Be3|White develops.
      O-O|Black castles.
      Qd2|Prepares to castle long.
      Nd7|Develops, and can go to f6 or e5.|d7e5 d7f6
      O-O-O|The kings are on opposite sides.`,
    'Push the h-pawn and attack the king.', 'Push c5 or b5 on the other side, and put a knight on e5.', [toAvoid('The pinned knight', `
      e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3
      Bf5|Protects the knight. It happened to a future world champion.
      Qe2|Pins it to the king and attacks it again. Black loses a piece.|e2e4 e2e8`)]),
    line('petrov-steinitz', 'With 3. d4', MID, 4, 'White opens the centre.', `
      d4|Attacks e5.|d4e5
      Nxe4|Black takes.
      Bd3|White attacks the knight.|d3e4
      d5|Protects it.|d5e4
      Nxe5|White takes back.
      Nd7|Challenges the strong knight.|d7e5
      Nxd7|White trades.
      Bxd7|Black takes back and develops.
      O-O|White castles.
      Bd6|Looks at h2.|d6h2`,
    'Attack the centre with c4.', 'Bring the queen to h4 and castle long for an attack.', [toUse('The weakened diagonal', `
      e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7
      f3|White wants to chase the knight. This is the mistake.
      Qh4+|Check on the open diagonal.|h4e1
      g3
      Nxg3|Attacks the rook.|g3h1
      hxg3
      Qxh1+|Black has won the rook for a knight.`)]),
    line('petrov-three-knights', 'With 3. Nc3', EASY, 4, 'White just develops. So do you.', `
      Nc3|Protects e4.|c3e4
      Nc6|Protects e5. This is the Four Knights Game.|c6e5
      Bb5|White attacks the knight.|b5c6
      Bb4|Black does the same.|b4c3
      O-O|White castles.
      O-O|Black castles.
      d3|White protects e4.
      d6|Black protects e5.
      Bg5|White pins the knight.|g5f6
      Bxc3|Time to stop copying.
      bxc3|White takes back.
      Qe7|Protects the knight and prepares Nd8 and Ne6 to chase the bishop.|c6d8 d8e6`,
    'Push d4 and use the two bishops.', 'Move the knight to e6 and break the pin.', [same('petrov-defence', 0)]),
  ]),

  opening(D4, 'kings-indian-defence', 'King’s Indian Defence', HARD, 'You want to attack the king, even against 1. d4.', ['d4 Nf6 c4 g6 Nc3 Bg7', 'd4 Nf6 c4 g6 Nf3 Bg7', 'd4 Nf6 c4 g6 g3 Bg7', 'd4 Nf6 c4 g6 Nc3 d6', 'd4 Nf6 Nf3 g6 c4 Bg7'], `
    d4|White takes the centre.
    Nf6|Controls e4.|f6e4
    c4|White gains space.
    g6|Prepares the bishop.|f8g7
    Nc3|White prepares e4.|c3e4
    Bg7|Looks at the long diagonal.|g7d4
    e4|White has a big centre.
    d6|Stops e5.|d6e5
    Nf3|White develops.
    O-O|The king is safe.
    Be2|White prepares to castle.
    e5|Attacks the centre.|e5d4
    O-O|White castles.
    Nc6|Attacks d4 and asks for a decision.|c6d4
    d5|White closes the centre.|d5c6
    Ne7|The knight goes to the king’s side, where Black will attack.|f7f5`,
  'Attack on the queen’s side with b4 and c5.', 'Attack on the king’s side: move the knight from f6 and push f5, f4 and g5.', [
    toUse('The pawn that comes back', `
      d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5
      dxe5|White hopes to win a pawn.
      dxe5 Qxd8 Rxd8
      Nxe5|Takes it.
      Nxe4|The point: the bishop on g7 now attacks the knight on e5.|g7e5
      Nxe4
      Bxe5|The pawn is back, and Black has an easy game.`),
    toAvoid('The knight on d5', `
      d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O
      Bg5|With the bishop here, one thing changes.|g5f6
      e5|The usual push fails now. Play h6 first.
      dxe5 dxe5 Qxd8 Rxd8
      Nd5|Attacks f6 and c7. Black loses at least a pawn.|d5f6 d5c7 g5f6`)], [
    line('kid-samisch', 'Sämisch, 5. f3', HARD, 8, 'White protects e4 firmly and may castle long.', `
      f3|Protects e4.|f3e4
      O-O|Black castles.
      Be3|White prepares Qd2.|d1d2
      e5|Attacks d4.|e5d4
      Nge2|White protects it.|e2d4
      c6|Prepares d5 or b5.|c6d5
      Qd2|White continues.
      Nbd7|Develops.
      O-O-O|White castles long.
      a6|Prepares b5 against that king.|b7b5`,
    'Push h4 and h5, and trade bishops on h6.', 'Push b5 and open lines on the queen’s side.', [toUse('The b-pawn is open', `
      d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O
      Bg5
      c5|Attacks the centre from the other side.|c5d4
      dxc5|White takes. Pushing to d5 was right.
      dxc5 Qxd8 Rxd8
      Nd5|Tempting, but the diagonal is open now.
      Nxd5 cxd5
      Bxb2|Black wins a pawn and attacks the rook.|b2a1`)]),
    line('kid-four-pawns', 'Four Pawns Attack', HARD, 8, 'White pushes everything. You hit back with c5.', `
      f4|White builds a giant centre.
      O-O|Black castles.
      Nf3|White develops.
      c5|Hits it at once.|c5d4
      d5|White pushes past.
      e6|Hits it again.|e6d5
      Be2|White develops.
      exd5|Black opens the centre.
      cxd5|White takes back.
      Bg4|Trades the bishop for a knight that controls e5.|g4f3`,
    'Push e5 when it is supported.', 'Stop e5, use the open e-file, and push b5.', [toUse('The hungry pawn', `
      d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5
      dxc5|White takes.
      Qa5|Black does not take back yet, but pins the knight.|a5c3
      cxd6|White takes more. Developing the bishop to d3 was better.
      Nxe4|The pinned knight cannot take back. Black attacks c3 three times.|e4c3 g7c3 a5c3`)]),
    line('kid-fianchetto', 'Fianchetto, with g3', MID, 4, 'White protects the king with a bishop on g2.', `
      g3|White prepares Bg2.
      Bg7|Black develops.
      Bg2|A solid setup.
      O-O|Black castles.
      Nc3|White develops.
      d6|Prepares e5.|e7e5
      Nf3|White controls e5.
      Nbd7|Supports the push.|d7e5
      O-O|White castles.
      e5|Attacks the centre.|e5d4
      e4|White holds it.
      c6|Prepares Qb6 or a later d5.|d8b6`,
    'Keep the space and press on d6.', 'Trade on d4 and attack e4 and c4 with Nc5 and Re8.', [same('kings-indian-defence', 0)]),
  ]),

  opening(D4, 'nimzo-indian', 'Nimzo-Indian Defence', MID, 'You want active pieces and a sound position.', ['d4 Nf6 c4 e6 Nc3 Bb4'], `
    d4|White takes the centre.
    Nf6|Controls e4.|f6e4
    c4|White gains space.
    e6|Frees the bishop.|f8b4
    Nc3|White wants to play e4.|c3e4
    Bb4|The pin stops it.|b4c3
    e3|White develops calmly.
    O-O|The king is safe.
    Bd3|White looks at h7.|d3h7
    d5|Black takes a share of the centre.|d5c4
    Nf3|White develops.
    c5|Attacks d4.|c5d4
    O-O|White castles.
    Nc6|Attacks d4 again.|c6d4
    a3|White asks the bishop.|a3b4
    Bxc3|Black trades.
    bxc3|White has two bishops, but doubled pawns.
    dxc4|Opens the position a little.
    Bxc4|White takes back.
    Qc7|Looks at c4 along the file, and prepares e5.|c7c4 e6e5`,
  'Push e4 and open the game for the two bishops.', 'Push e5 and press on the weak pawns.', [
    toUse('The pinned defender', `
      d4 Nf6 c4 e6 Nc3 Bb4
      e4|White pushes too early: the knight on c3 is pinned.
      Nxe4|Black wins the pawn.|e4c3 b4c3
      Qc2|White attacks the knight.|c2e4
      d5|And Black protects it.|d5e4`),
    toAvoid('The bishop in the cage', `
      d4 Nf6 c4 e6 Nc3 Bb4
      a3|White asks the question.|a3b4
      Ba5|A retreat that loses the bishop. Take on c3 instead.
      b4
      Bb6
      c5|There is no way out.|c5b6`)], [
    line('nimzo-classical', 'Classical, 4. Qc2', MID, 6, 'White avoids doubled pawns.', `
      Qc2|Protects the knight, so White can take back with the queen.|c2c3
      O-O|Black castles.
      a3|White asks the bishop.|a3b4
      Bxc3+|Black trades.
      Qxc3|White has two healthy bishops.
      d5|Black uses the lead in development.|d5c4
      Nf3|White develops.
      dxc4|Opens lines.
      Qxc4|White takes back.
      b6|Prepares the bishop’s entry.|c8a6
      Bg5|White pins the knight.|g5f6
      Ba6|Attacks the queen.|a6c4`,
    'Finish developing. The two bishops will count later.', 'Play fast: Nbd7, c5 and rooks to the centre.', [same('nimzo-indian', 0)]),
    line('nimzo-samisch', 'Sämisch, 4. a3', MID, 6, 'White forces the trade at once.', `
      a3|Asks the bishop.|a3b4
      Bxc3+|The only good answer.
      bxc3|White gets a big centre and weak pawns.
      c5|Fixes the weak pawn on c4.|c5d4
      e3|White supports d4.
      Nc6|Develops, and can go to a5.|c6a5 a5c4
      Bd3|White prepares e4.
      O-O|Black castles.
      Ne2|White develops.
      b6|Prepares Ba6 to attack c4.|c8a6 a6c4`,
    'Push e4 and f4 and attack the king.', 'Win the pawn on c4 with Ba6 and Na5.', [same('nimzo-indian', 1)]),
    line('nimzo-leningrad', 'Leningrad, 4. Bg5', MID, 6, 'White answers your pin with another pin.', `
      Bg5|Pins the knight.|g5f6
      h6|Asks the bishop.|h6g5
      Bh4|It keeps the pin.
      c5|Attacks the centre.|c5d4
      d5|White pushes past.
      d6|Black prepares to close the centre.|e6e5
      e3|White develops.
      Bxc3+|Black trades.
      bxc3|White has doubled pawns.
      e5|In a closed position, knights are as good as bishops.`,
    'Open the game with f4.', 'Push g5 and use the knights.', [same('nimzo-indian', 0), same('nimzo-indian', 1)]),
  ]),

  opening(D4, 'slav-black', 'Slav Defence', EASY, 'You want a solid answer that keeps your bishop free.', ['d4 d5 c4 c6', 'd4 Nf6 c4 c6', 'd4 d5 Nf3 Nf6 c4 c6'], `
    d4|White takes the centre.
    d5|Black does the same.
    c4|White attacks d5.|c4d5
    c6|Supports it and keeps the bishop’s way open.|c6d5 c8f5
    Nf3|White develops.
    Nf6|Black develops.
    Nc3|White attacks d5 again.|c3d5
    dxc4|Now take, and threaten to keep the pawn.|b7b5
    a4|White stops b5.|a4b5
    Bf5|The bishop comes out and controls e4.|f5e4
    e3|White wants the pawn back.|f1c4
    e6|Black opens the way for the other bishop.
    Bxc4|White has the pawn back.
    Bb4|Pins down the knight.|b4c3
    O-O|White castles.
    O-O|Black castles. All pieces have good squares.`,
  'Push e4 to take the full centre.', 'Hold e4, then attack the centre with c5 or e5.', [
    toUse('The knight goes home', `
      d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4
      e4|White offers the pawn.
      b5|Black keeps it.
      a4|White attacks the chain.|a4b5
      b4|Attacks the knight.|b4c3
      Nb1|Back home, with nothing to show for it.
      Ba6|Protects the extra pawn.|a6c4
      Qc2|White attacks it.|c2c4
      b3|Chases the queen away. Black keeps the pawn and all the space.|b3c2`),
    same('slav-defence', 0, AVOID)], [
    line('slav-exchange', 'Exchange Variation', EASY, 4, 'White trades and wants a quiet game.', `
      cxd5|White trades.
      cxd5|The position is symmetrical.
      Nc3|White develops.
      Nf6|Black does the same.
      Bf4|White’s bishop comes out.|f4b8
      Nc6|Develop this knight before the bishop. It protects b8 and watches b4.
      e3|White supports d4.
      Bf5|Now the bishop can come out.
      Nf3|White develops.
      e6|Black is solid.`,
    'Look for small advantages on the c-file and the square e5.', 'Copy sensibly and trade pieces. The game is equal.', [toAvoid('The bishop too soon', `
      d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4
      Bf5|A little early, because b7 is weak.
      e3 e6
      Qb3|Attacks b7.|b3b7
      b6|A bad way to protect it. Offering a queen trade on b6 was right.
      Nb5|Threatens to jump to c7 with a fork.|b5c7 f4c7`)]),
    line('slav-quiet', 'Quiet line, 4. e3', EASY, 6, 'White protects c4 and keeps it simple.', `
      e3|Protects c4.|f1c4
      Bf5|The bishop comes out at once.
      Nc3|White develops.
      e6|Supports d5.
      Nh4|White chases the bishop.|h4f5
      Bg6|Let White take it.
      Nxg6|White trades.
      hxg6|Black gets an open file for the rook.|h8h2`,
    'Use the two bishops and open the game slowly.', 'Develop with Nbd7 and Bd6 and push e5 or c5.', [same('slav-exchange', 0)]),
  ]),

  opening(D4, 'grunfeld-defence', 'Grünfeld Defence', HARD, 'You give White the centre and shoot at it.', ['d4 Nf6 c4 g6 Nc3 d5', 'd4 Nf6 c4 g6 Nf3 Bg7 Nc3 d5'], `
    d4|White takes the centre.
    Nf6|Controls e4.|f6e4
    c4|White gains space.
    g6|Prepares the bishop.|f8g7
    Nc3|White prepares e4.
    d5|The Grünfeld: attack the centre at once.|d5c4
    cxd5|White takes.
    Nxd5|Black takes back.
    e4|White chases the knight.|e4d5
    Nxc3|Black trades.
    bxc3|White has a big centre. It is also a big target.
    Bg7|Aims at it.|g7d4
    Nf3|White develops.
    c5|Attacks d4.|c5d4
    Rb1|White leaves the diagonal and looks at b7.|b1b7
    O-O|The king is safe.
    Be2|White prepares to castle.
    cxd4|Opens the c-file.
    cxd4|White takes back.
    Qa5+|Check, to disturb White’s development.|a5e1 a5a2`,
  'Keep the centre and push d5 when it works.', 'Attack d4 with Nc6, Bg4 and Rd8.', [
    toUse('The push too early', `
      d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3
      c5|Attacks the centre.|c5d4
      d5|White pushes past and opens the diagonal.
      Bxc3+|Takes a pawn with check, and the rook is next.|c3e1 c3a1
      Bd2
      Bxa1|Black wins a rook…
      Qxa1|…for the bishop. White gets some attack, but Black has the extra material.`),
    toAvoid('The bishop on e6', `
      d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7
      Qb3|Attacks d5, and also b7.|b3d5 b3b7
      Be6|Protects one and forgets the other. Take on c4 instead.
      Qxb7|White wins a pawn and attacks the rook.|b7a8`)], [
    line('grunfeld-russian', 'Russian System, Qb3', HARD, 6, 'White attacks d5 with the queen.', `
      Nf3|White develops.
      Bg7|Black develops.
      Qb3|Attacks d5.|b3d5
      dxc4|Take it.
      Qxc4|The queen takes back, and can be chased later.
      O-O|Black castles.
      e4|White has the full centre.
      a6|Prepares b5.|b7b5
      Be2|White develops.
      b5|Wins time on the queen.|b5c4`,
    'Use the centre and push e5.', 'Push c5 and chase the queen.', [same('grunfeld-defence', 1)]),
    line('grunfeld-bishop-f4', 'With 4. Bf4', MID, 6, 'White develops the bishop first.', `
      Bf4|White develops.|f4c7
      Bg7|Black develops.
      e3|White supports d4.
      c5|Attacks the centre.|c5d4
      dxc5|White takes.
      Qa5|Pins the knight and will take c5.|a5c3 a5c5
      Rc1|White protects the knight.|c1c3
      dxc4|Opens the position.
      Bxc4|White takes back.
      O-O|Black castles and will take on c5.|a5c5`,
    'Develop quickly before Black takes the pawn back.', 'Take on c5 and develop with Nc6 and Bg4.', [toUse('The open diagonal', `
      d4 Nf6 c4 g6 Nc3 d5 Bf4 Bg7 e3 c5 dxc5
      Qa5|Pins the knight.|a5c3
      cxd5|White takes a pawn.
      Nxd5
      Qxd5|And a knight, but now the diagonal is open.
      Bxc3+|Check.|c3e1
      bxc3
      Qxc3+|Check, and the rook hangs.|c3e1 c3a1
      Ke2
      Qxa1|Black has a rook for a bishop, and the white king is in the open.`)]),
  ]),

  opening(D4, 'dutch-defence', 'Dutch Defence', MID, 'You want an unusual game and play on the king’s side.', ['d4 f5'], `
    d4|White takes the centre.
    f5|Controls e4 at once.|f5e4
    g3|White prepares Bg2.|f1g2
    Nf6|Controls e4 again.|f6e4
    Bg2|The bishop fights for e4.|g2e4
    e6|Frees the bishop.
    Nf3|White develops.
    Be7|Prepares to castle.
    O-O|White castles.
    O-O|Black castles.
    c4|White gains space.
    d6|Prepares e5.|e6e5
    Nc3|White develops.
    a5|Slows down White’s push b4.|a5b4`,
  'Push e4 to open the centre.', 'Move the queen to e8 and h5, and push e5.', [
    toUse('The knight that takes on e4', `
      d4 f5
      e4|The Staunton Gambit.|e4f5
      fxe4 Nc3 Nf6
      Nxe4|White takes back too soon. The bishop to g5 comes first.
      Nxe4
      Qh5+|White counted on this check.|h5e8
      g6
      Qe5|It attacks rook and knight.|e5h8 e5e4
      Nf6|One move saves both. Black is a knight ahead.`),
    toAvoid('The hunted bishop', `
      d4 f5
      Bg5|Stops the knight’s natural move.
      h6
      Bh4
      g5|Black hunts the bishop.|g5h4
      Bg3
      f4|It looks trapped.|f4g3
      e3|White does not mind.|d1h5
      fxg3|Taking is the end.
      Qh5#|Checkmate. The pawn moves opened the diagonal.|h5e8`)], [
    line('dutch-stonewall', 'Stonewall', EASY, 6, 'You want a solid wall and an easy plan.', `
      Nf3|White develops.
      d5|The wall: pawns on d5, e6 and f5 hold e4.|d5e4 f5e4
      O-O|White castles.
      Bd6|An active square.|d6h2
      c4|White attacks the wall.|c4d5
      c6|It gets stronger.|c6d5
      b3|White wants to trade bishops with Ba3.|c1a3
      Qe7|Stops that.|e7a3`,
    'Trade the dark-squared bishops and use the hole on e5.', 'Put a knight on e4 and attack the king.', [same('dutch-defence', 1), same('dutch-defence', 0)]),
    line('dutch-leningrad', 'Leningrad', HARD, 5, 'You like the King’s Indian and want f5 already in.', `
      g6|Prepares Bg7.|f8g7
      Nf3|White develops.
      Bg7|Looks at the long diagonal.|g7d4
      O-O|White castles.
      O-O|Black castles.
      c4|White gains space.
      d6|Prepares e5.|e7e5
      Nc3|White develops.
      c6|Controls d5 and gives the queen a way out.|c6d5`,
    'Push d5 or e4 to open the centre.', 'Prepare e5 with Qe8 or Qc7.', [toAvoid('Not yet', `
      d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3
      e5|The right plan, but without preparation it loses a pawn.
      dxe5 dxe5
      Nxe5|White is a pawn ahead.`)]),
    line('dutch-staunton', 'Staunton Gambit, 2. e4', MID, 2, 'White gives a pawn to attack at once.', `
      e4|Offers a pawn.|e4f5
      fxe4|Take it.
      Nc3|White attacks it.|c3e4
      Nf6|Protects it.|f6e4
      Bg5|Threatens to remove the protector.|g5f6
      Nc6|Develops and looks at d4. Trying to keep everything is risky.|c6d4
      d5|White chases the knight.|d5c6
      Ne5|It goes to the centre.
      Qd4|Attacks it.|d4e5
      Nf7|Back to a safe square, attacking the bishop.|f7g5`,
    'Win back the pawn on e4 and develop fast.', 'Finish developing with e5 or c6. The extra time matters more than the pawn.', [same('dutch-defence', 0)]),
  ]),

  opening(D4, 'benko-gambit', 'Benko Gambit', MID, 'You give a pawn for lasting pressure on the queen’s side.', ['d4 Nf6 c4 c5 d5 b5'], `
    d4|White takes the centre.
    Nf6|Controls e4.|f6e4
    c4|White gains space.
    c5|Attacks d4.|c5d4
    d5|White pushes past.
    b5|The gambit.|b5c4
    cxb5|White takes.
    a6|Offers more, to open lines.|a6b5
    bxa6|White takes again.
    g6|Do not hurry to take back.|f8g7
    Nc3|White develops.
    Bxa6|Now the bishop controls the diagonal.|a6f1
    e4|White takes the centre.
    Bxf1|Trades, so the white king cannot castle.
    Kxf1|The king takes back.
    d6|Supports c5.
    g3|White makes a home for the king.|f1g2
    Bg7|A powerful diagonal.|g7b2
    Kg2|The king is safe at last.
    O-O|Black’s rooks will use the open a-file and b-file.|a8a2 f8b8`,
  'Hold on to the extra pawn, develop, and push e5.', 'Put the rooks on a8 and b8 and press on a2 and b2.', [
    toUse('The surprise on g5', `
      d4 Nf6 c4 c5 d5 b5 cxb5 a6
      Nc3 axb5
      e4|White offers the pawn back to attack.
      b4|Chases the knight.|b4c3
      Nb5
      d6|Stops the threat on d6.
      Bf4|White threatens to take on d6.|f4d6
      g5|A surprise.|g5f4
      Bxg5
      Nxe4|Black wins the centre pawn, and the bishop on g5 is attacked.|e4g5`),
    toAvoid('Taking with the rook', `
      d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 g6 Nc3
      Rxa6|Natural, but wrong. Take with the bishop.
      e4|Opens the bishop’s way to the rook.|f1a6`)], [
    line('benko-declined', 'Declined, 4. Nf3', EASY, 6, 'White does not take.', `
      Nf3|White develops.
      b4|Black gains space.
      g3|White prepares Bg2.
      g6|Black does the same.
      Bg2|White develops.
      Bg7|Black develops.
      O-O|White castles.
      O-O|Black has an easy game.`,
    'Use the centre and push e4.', 'Push e6 to attack the pawn on d5, or a5 to gain more space.', [same('benko-gambit', 0)]),
    line('benko-e3', 'With 5. e3', MID, 8, 'White gives the pawn back.', `
      e3|White protects b5.|f1b5
      axb5|Black takes.
      Bxb5|White takes back.
      Qa5+|Check, and the bishop is attacked.|a5e1 a5b5
      Nc3|The only good answer.
      Bb7|Attacks d5.|b7d5`,
    'Develop with Ne2 and castle.', 'Win the pawn on d5, or open the centre with e6.', [toUse('Blocking the wrong way', `
      d4 Nf6 c4 c5 d5 b5 cxb5 a6 e3 axb5 Bxb5
      Qa5+|Attacks king and bishop.|a5e1 a5b5
      Bd2|Blocks the check and forgets the other bishop.
      Qxb5|Black wins a piece.`)]),
  ]),

  opening(D4, 'budapest-gambit', 'Budapest Gambit', EASY, 'You like tricks and quick development.', ['d4 Nf6 c4 e5'], `
    d4|White takes the centre.
    Nf6|Controls e4.
    c4|White gains space.
    e5|A pawn for active pieces.|e5d4
    dxe5|White takes.
    Ng4|Goes after the pawn.|g4e5
    Nf3|Protects it.|f3e5
    Nc6|Attacks it again.|c6e5
    Bf4|Protects it again.|f4e5
    Bb4+|Develops with check.|b4e1
    Nbd2|White blocks.
    Qe7|A third attacker.|e7e5
    e3|White lets the pawn go and develops.
    Ngxe5|Black has the pawn back.`,
  'Use the space and the two bishops.', 'Trade pieces, castle, and press on c4.', [
    toUse('The smothered king', `
      d4 Nf6 c4 e5 dxe5 Ng4 Nf3 Nc6 Bf4 Bb4+ Nbd2 Qe7
      a3|White asks the bishop.|a3b4
      Ngxe5|Black ignores the question!
      axb4|White takes the bishop. This is the mistake.
      Nd3#|Checkmate. The pawn on e2 is pinned by the queen.|d3e1 e7e2`),
    same('budapest-e4', 0)], [
    line('budapest-knight', 'With 4. Nf3 Bc5', EASY, 7, 'You attack f2 as well.', `
      Bc5|Threatens f2.|c5f2 g4f2
      e3|White closes the diagonal.
      Nc6|Attacks e5.|c6e5
      Be2|White prepares to castle.
      Ngxe5|Black takes the pawn back.
      Nxe5|White trades.
      Nxe5|Black takes back.`,
    'Castle and gain time with f4 or b3 and Bb2.', 'Castle, and lift the rook with a5 and Ra6 for an attack.', [toUse('The sleeping defender', `
      d4 Nf6 c4 e5 dxe5 Ng4 Nf3
      Bc5|Two pieces aim at f2.|c5f2 g4f2
      Bf4|White protects the pawn on e5 and forgets f2.
      Bxf2+|Check.|f2e1
      Kd2|The white king has to walk.
      Bc5|Black has the pawn back, and the fork on f2 is next.|g4f2 f2d1 f2h1`)]),
    line('budapest-e4', 'With 4. e4', MID, 6, 'White gives the pawn back for space.', `
      e4|Chases the knight with the queen.|d1g4
      Nxe5|Black takes the pawn back.
      f4|Chases the knight.|f4e5
      Nec6|A safe square that leaves g6 alone.
      Be3|White stops Bc5.|e3c5
      Bb4+|Check.|b4e1
      Nc3|White blocks.
      Qh4+|Another check, to weaken the king.|h4e1`,
    'Develop and use the big centre.', 'Trade on c3 and attack the pawns on e4 and c4.', [toAvoid('The wrong knight square', `
      d4 Nf6 c4 e5 dxe5 Ng4 e4 Nxe5 f4
      Ng6|Playable, but the f-pawn can chase it.
      Nf3
      Bc5|Looks natural.
      f5|Chases the knight.|f5g6
      Nh4|A bad square.
      Ng5|The knight on h4 is in danger, and f7 is attacked.|g5f7 d1h5`)]),
  ]),

  opening(D4, 'queens-indian', 'Queen’s Indian Defence', MID, 'You like calm, flexible positions.', ['d4 Nf6 c4 e6 Nf3 b6'], `
    d4|White takes the centre.
    Nf6|Controls e4.|f6e4
    c4|White gains space.
    e6|Frees the bishop.
    Nf3|White avoids the Nimzo-Indian.
    b6|Prepares the bishop’s move.|c8b7
    g3|White does the same.|f1g2
    Bb7|Controls e4.|b7e4
    Bg2|White challenges it.|g2b7
    Be7|Prepares to castle.
    O-O|White castles.
    O-O|Black castles.
    Nc3|White fights for e4.|c3e4
    Ne4|Black gets there first.|e4c3
    Qc2|White attacks the knight.|c2e4
    Nxc3|Trade it now.
    Qxc3|White takes back. Black has no problems.`,
  'Use the small space advantage and push d5.', 'Push f5 or c5, and keep control of e4.', [
    toUse('The pawn on e4', `
      d4 Nf6 c4 e6 Nf3 b6 Nc3 Bb7 Bg5 h6 Bh4 Be7
      e4|White takes the centre, but the bishop on h4 is not protected.
      Nxe4|Black takes. The bishops look at each other.|e7h4 e4c3
      Bxe7
      Qxe7|The knight on e4 is protected by the bishop.|b7e4
      Nxe4
      Bxe4|Black has won a pawn.`),
    toAvoid('Two against one', `
      d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4
      Qc2|Now two pieces attack the knight.|c2e4 c3e4
      d6|A careless move. Trade on c3 first.
      Nxe4 Bxe4
      Qxe4|White has won a piece.|e4a8`)], [
    line('queens-indian-petrosian', 'Petrosian, 4. a3', MID, 6, 'White stops your bishop from using b4.', `
      a3|Stops Bb4.|a3b4
      Bb7|Controls e4.|b7e4
      Nc3|White prepares d5.|d4d5
      d5|Black stops it.|d5c4
      cxd5|White trades.
      Nxd5|Keeps the diagonal of the bishop open.|b7f3
      e3|White develops calmly.
      Be7|Prepares to castle.`,
    'Trade on d5 or push e4 for a big centre.', 'Castle, trade on c3, and push c5.', [same('queens-indian', 0)]),
    line('queens-indian-e3', 'With 4. e3', EASY, 6, 'White develops simply.', `
      e3|Frees the bishop.|f1d3
      Bb7|Controls e4.|b7e4
      Bd3|White does the same.|d3e4
      d5|Takes a share of the centre.|d5c4
      O-O|White castles.
      Be7|Prepares to castle.
      b3|Protects c4.|b3c4
      O-O|Black castles. The position is balanced.`,
    'Play Bb2, Nbd2 and Ne5.', 'Push c5 and develop with Nbd7.', [same('queens-indian', 0)]),
  ]),

  opening(D4, 'modern-benoni', 'Modern Benoni', HARD, 'You want an unbalanced fight with chances to win.', ['d4 Nf6 c4 c5 d5 e6', 'd4 Nf6 c4 e6 Nf3 c5 d5', 'd4 Nf6 c4 e6 Nc3 c5 d5'], `
    d4|White takes the centre.
    Nf6|Controls e4.
    c4|White gains space.
    c5|Attacks d4.|c5d4
    d5|White pushes past.
    e6|Attacks the pawn.|e6d5
    Nc3|Protects it.|c3d5
    exd5|Black trades.
    cxd5|White takes back.
    d6|Blocks the pawn and protects c5.
    e4|White takes the centre.
    g6|Prepares the bishop.|f8g7
    Nf3|White develops.
    Bg7|A long open diagonal.|g7b2
    Be2|White prepares to castle.
    O-O|Black castles.
    O-O|White castles.
    Re8|Attacks e4.|e8e4`,
  'Push e5 at the right moment and use the square c4 for a knight.', 'Push b5 and use the extra pawn on the queen’s side.', [
    toUse('The loose e-pawn', `
      d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O
      Re8|Attacks e4.|e8e4
      Bf4|White develops, but e4 has only one defender.
      Nxe4|Black takes.
      Nxe4
      Rxe4|A pawn is won, and the rook attacks the bishop.|e4f4`),
    toAvoid('The same trick too early', `
      d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6
      e4|Is this pawn free?
      Nxe4|No. Black has not castled yet.
      Nxe4
      Qe7|Black hopes to win the knight back.|e7e4
      Qe2|White simply protects it, and is a piece ahead.|e2e4`)], [
    line('benoni-fianchetto', 'Fianchetto, with g3', MID, 10, 'White protects d5 with a bishop on g2.', `
      Nf3|White develops.
      g6|Prepares Bg7.
      g3|White prepares Bg2.|g2d5
      Bg7|Black develops.
      Bg2|Protects d5.|g2d5
      O-O|Black castles.
      O-O|White castles.
      a6|Prepares b5.|b7b5`,
    'Bring a knight to c4 and press on d6.', 'Push b5 and put a rook on e8.', [same('modern-benoni', 1)]),
    line('benoni-taimanov', 'Taimanov Attack', HARD, 12, 'White’s most dangerous plan. Know the first moves.', `
      f4|White prepares e5.|e4e5
      Bg7|Black develops.
      Bb5+|An annoying check.|b5e8
      Nfd7|The right way to block. It also stops e5.|d7e5
      a4|White stops b5.|a4b5
      O-O|Black castles.`,
    'Finish developing and push e5.', 'Play Na6 and Nb4, and attack the centre from the side.', [toAvoid('Blocking with the wrong knight', `
      d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 f4 Bg7
      Bb5+|Check.|b5e8
      Nbd7|Natural, but the other knight had to go there.
      e5|Now this push is strong.|e5f6
      dxe5 fxe5
      Nh5
      e6|White breaks through in the centre.|e6d7 e6f7`)]),
  ]),
];
