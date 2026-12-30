// The rules, for people who have never played: each piece, then check, castling and the special pawn moves.
export const MOVES = [
  {
    id: 'm-pawn', name: 'The pawn', about: 'Small steps ahead, and a sideways bite.',
    steps: [
      { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', arrows: ['e2e3', 'e2e4'], text: 'A pawn moves one square straight ahead. On its first move it may go two. It never moves back.' },
      { fen: '4k3/8/8/3p1p2/4P3/8/8/4K3 w - - 0 1', arrows: ['e4d5', 'e4f5'], text: 'It takes in another way: one square diagonally ahead. This pawn can take either black pawn.' },
      { fen: '4k3/8/8/4p3/4P3/8/8/4K3 w - - 0 1', text: 'A pawn cannot take what stands right in front of it. These two are stuck until something changes.' },
    ],
    puzzles: [
      { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', solve: 'e4', ask: 'Move the pawn two squares.', text: 'Two squares are allowed only from the starting square.' },
      { fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', solve: 'exd5', ask: 'Take the black pawn.', text: 'Pawns take diagonally.' },
    ],
  },
  {
    id: 'm-rook', name: 'The rook', about: 'Straight lines, as far as it likes.',
    steps: [
      { fen: '4k3/8/8/8/3R4/8/8/4K3 w - - 0 1', arrows: ['d4d8', 'd4d1', 'd4a4', 'd4h4'], text: 'The rook moves in straight lines: ahead, back and sideways, any number of squares.' },
      { fen: '4k3/8/3p4/8/3R1P2/8/8/4K3 w - - 0 1', arrows: ['d4d6', 'd4e4'], text: 'It cannot jump. Your own piece stops it one square before. An enemy piece can be taken: you move onto its square and it leaves the board.' },
    ],
    puzzles: [
      { fen: '4k3/8/3n4/8/3R4/8/8/4K3 w - - 0 1', solve: 'Rxd6', ask: 'Take the knight with the rook.', text: 'Straight ahead, and nothing in between.' },
      { fen: '4k3/8/8/8/R6n/8/8/4K3 w - - 0 1', solve: 'Rxh4', ask: 'Take the knight with the rook.', text: 'A rook reaches across the whole board.' },
    ],
  },
  {
    id: 'm-bishop', name: 'The bishop', about: 'Diagonals only.',
    steps: [
      { fen: '4k3/8/8/8/3B4/8/8/4K3 w - - 0 1', arrows: ['d4h8', 'd4a7', 'd4a1', 'd4g1'], text: 'The bishop moves diagonally, any number of squares. It cannot jump either.' },
      { fen: '4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1', text: 'A bishop always stays on the colour it started on. You begin with one for each colour, and together they cover the whole board.' },
    ],
    puzzles: [
      { fen: '4k3/6r1/8/8/3B4/8/8/4K3 w - - 0 1', solve: 'Bxg7', ask: 'Take the rook with the bishop.', text: 'The rook stood on the same diagonal.' },
      { fen: '4k3/8/8/8/8/2B5/8/n3K3 w - - 0 1', solve: 'Bxa1', ask: 'Take the knight with the bishop.', text: 'Bishops go backwards too.' },
    ],
  },
  {
    id: 'm-queen', name: 'The queen', about: 'The strongest piece: rook and bishop in one.',
    steps: [
      { fen: '4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1', arrows: ['d4d8', 'd4d1', 'd4a4', 'd4h4', 'd4h8', 'd4a7', 'd4a1', 'd4g1'], text: 'The queen moves like a rook and like a bishop: straight or diagonally, as far as she likes.' },
      { fen: '4k3/8/2p5/3p4/8/8/8/3QK3 w - - 0 1', arrows: ['d1d5', 'c6d5'], text: 'She is worth more than any other piece, so be careful. If she takes this pawn, the other pawn takes her.' },
    ],
    puzzles: [
      { fen: '4k3/8/8/8/3Q3r/8/8/4K3 w - - 0 1', solve: 'Qxh4', ask: 'Take the rook with the queen.', text: 'She moved sideways, like a rook.' },
      { fen: '4k3/r7/8/8/3Q4/8/8/4K3 w - - 0 1', solve: 'Qxa7', ask: 'Take the rook with the queen.', text: 'This time she moved like a bishop.' },
    ],
  },
  {
    id: 'm-king', name: 'The king', about: 'Slow, and the one you must not lose.',
    steps: [
      { fen: '7k/8/8/8/3K4/8/8/8 w - - 0 1', arrows: ['d4c5', 'd4d5', 'd4e5', 'd4c4', 'd4e4', 'd4c3', 'd4d3', 'd4e3'], text: 'The king moves one square in any direction.' },
      { fen: '3r3k/8/8/8/4K3/8/8/8 w - - 0 1', arrows: ['d8d1'], text: 'He may never step onto a square the enemy attacks. The rook guards this whole line, so the king cannot cross it.' },
    ],
    puzzles: [
      { fen: '4k3/8/8/8/8/8/4r3/4K3 w - - 0 1', solve: 'Kxe2', ask: 'The rook attacks your king, and nobody protects it. Take it.', text: 'The king can take too, as long as the square is not protected.' },
    ],
  },
  {
    id: 'm-knight', name: 'The knight', about: 'The only piece that jumps.',
    steps: [
      { fen: '4k3/8/8/8/3N4/8/8/4K3 w - - 0 1', arrows: ['d4b3', 'd4b5', 'd4c2', 'd4c6', 'd4e2', 'd4e6', 'd4f3', 'd4f5'], text: 'The knight moves in the shape of an L: two squares straight, then one to the side. It always lands on the other colour.' },
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', arrows: ['b1c3', 'g1f3'], text: 'It jumps over everything in its way. That is why knights can come out before any pawn has moved.' },
    ],
    puzzles: [
      { fen: '4k3/8/2r5/8/3N4/8/8/4K3 w - - 0 1', solve: 'Nxc6', ask: 'Take the rook with the knight.', text: 'Two up, one to the side.' },
      { fen: '4k3/8/8/1q6/3N4/8/8/4K3 w - - 0 1', solve: 'Nxb5', ask: 'Take the queen with the knight.', text: 'Two to the side, one up.' },
    ],
  },
  {
    id: 'm-check', name: 'Check, checkmate and stalemate', about: 'How a game is won, or ends in a draw.',
    steps: [
      { fen: '4k3/8/8/8/8/8/4R3/4K3 b - - 0 1', arrows: ['e2e8'], text: 'Check means the king is attacked. You must answer at once: move the king, put something in between, or take the attacker.' },
      { fen: '4R1k1/5ppp/8/8/8/8/8/4K3 b - - 0 1', arrows: ['e8g8'], text: 'If none of the three is possible, it is checkmate and the game is over. This king is shut in by his own pawns.' },
      { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', text: 'Stalemate is different: the king is not attacked, but Black has no legal move at all. That is a draw. Watch out for it when you are winning.' },
    ],
    puzzles: [
      { fen: '4k3/4r3/8/8/7B/8/8/4K3 w - - 0 1', solve: 'Bxe7', ask: 'You are in check. Take the piece that attacks your king.', text: 'The best answer to a check is often to take the attacker.' },
      { fen: '6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1', solve: 'Re8#', ask: 'Give checkmate.', text: 'The king is attacked, cannot move, and nothing can help him.' },
    ],
  },
  {
    id: 'm-castle', name: 'Castling', about: 'Bring your king to safety.',
    steps: [
      { fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', arrows: ['e1g1', 'h1f1'], text: 'Once in a game, king and rook may move together. The king goes two squares towards the rook, and the rook jumps to his other side. On the board, just move the king.' },
      { fen: '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1', arrows: ['e1c1', 'a1d1'], text: 'It works on the other side as well. That is castling long.' },
      { fen: '4kr2/8/8/8/8/8/6PP/4K2R w K - 0 1', arrows: ['f8f1'], text: 'It is not allowed if the king or that rook has moved before, if something stands between them, or if the king is in check, passes an attacked square or lands on one. Here the rook guards f1.' },
    ],
    puzzles: [
      { fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', solve: 'O-O', ask: 'Castle: move the king two squares towards the rook.', text: 'The king is safe behind his pawns, and the rook joins the game.' },
      { fen: 'r3k3/ppp5/8/8/8/8/8/4K3 b q - 0 1', solve: 'O-O-O', ask: 'Now castle long, as Black.', text: 'Castling long also brings the rook straight to the middle.' },
    ],
  },
  {
    id: 'm-special', name: 'Special pawn moves', about: 'A pawn becomes a queen, and “en passant”.',
    steps: [
      { fen: '7k/P7/8/8/8/8/8/4K3 w - - 0 1', arrows: ['a7a8'], text: 'A pawn that reaches the last row becomes another piece. Choose a queen nearly every time.' },
      { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', arrows: ['d7d5', 'e5d6'], text: 'The strangest rule is “en passant”, in passing. Black’s pawn has just moved two squares and stands beside yours. You may take it as if it had moved only one, but only on the very next move.' },
    ],
    puzzles: [
      { fen: '7k/P7/8/8/8/8/8/4K3 w - - 0 1', solve: 'a8=Q+', ask: 'Turn the pawn into a queen.', text: 'From one point to nine.' },
      { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', solve: 'exd6', ask: 'Black has just played the pawn from d7 to d5. Take it in passing.', text: 'Your pawn lands on d6, and the black pawn leaves the board.' },
    ],
  },
];

// Short lessons on the ideas behind most beginner mistakes, and endgames to play out.
// A position is a FEN or a list of opening moves. In `solve`, every second move is the reply.
export const BASICS = [
  {
    id: 'hanging', name: 'Free pieces', about: 'Spot pieces nobody protects, yours and theirs.',
    steps: [
      { fen: 'r5k1/ppp2ppp/8/3n4/8/5B2/PPP2PPP/R5K1 w - - 0 1', arrows: ['f3d5'], text: 'A piece is free when it is attacked and nobody protects it. The knight on d5 stands alone, and White’s bishop attacks it.' },
      { fen: 'r5k1/pp3ppp/2p5/3n4/8/5B2/PPP2PPP/R5K1 w - - 0 1', arrows: ['c6d5'], text: 'Now a pawn on c6 protects the knight. If the bishop takes it, the pawn takes the bishop back. That is a trade, not a free piece.' },
      { fen: 'r5k1/ppp2ppp/8/3n4/8/5B2/PPP2PPP/R5K1 w - - 0 1', text: 'Make it a habit. After every move by your opponent, ask: what did that leave unprotected? Before every move of your own, ask: is everything still protected?' },
    ],
    puzzles: [
      { fen: 'r4rk1/ppp2ppp/3b4/3n4/8/5B2/PPP2PPP/R3R1K1 w - - 0 1', solve: 'Bxd5', text: 'Nothing protected the knight.' },
      { fen: '6k1/pp3ppp/2p5/3p3r/8/8/PPP2PPP/3Q2K1 w - - 0 1', solve: 'Qxh5', text: 'The rook was free. The pawn on d5 was protected, so taking it would have cost the queen.' },
      { fen: '6k1/r4ppp/8/4n3/3B4/8/5PPP/6K1 w - - 0 1', solve: 'Bxa7', text: 'Two pieces were free. A rook is worth more than a knight, so take the rook.' },
      { fen: 'r5k1/ppp2ppp/5n2/8/4N3/8/PPP2PPP/R5K1 b - - 0 1', solve: 'Nxe4', text: 'White’s knight had no protection either.' },
    ],
  },
  {
    id: 'fork', name: 'Forks', about: 'Attack two things with one move.',
    steps: [
      { fen: 'r3k3/ppN2ppp/8/8/8/8/PPP2PPP/6K1 b - - 0 1', arrows: ['c7e8', 'c7a8'], text: 'A fork is one piece attacking two at once. This knight attacks the king and the rook. The king must move, and then the rook falls.' },
      { fen: '4k3/ppp3pp/8/2n1n3/3P4/8/PP3PPP/R5K1 b - - 0 1', arrows: ['d4c5', 'd4e5'], text: 'Every piece can fork, even a pawn. Black can save only one of these knights.' },
      { fen: 'r3k3/ppp2ppp/8/3N4/8/8/PPP2PPP/6K1 w - - 0 1', arrows: ['d5c7'], text: 'Look for two enemy pieces a knight could reach from the same square. Forks that give check are the strongest, because the opponent has no time for anything else.' },
    ],
    puzzles: [
      { fen: 'r3k3/ppp2ppp/8/3N4/8/8/PPP2PPP/6K1 w - - 0 1', solve: 'Nxc7+ Kd7 Nxa8', text: 'Check to the king, and the rook was lost.' },
      { fen: '4k3/ppp3pp/8/2n1n3/8/8/PP1P1PPP/R5K1 w - - 0 1', solve: 'd4', text: 'The pawn attacks both knights, and only one can get away safely.' },
      { fen: 'r5k1/6pp/8/8/8/7P/5PP1/3Q2K1 w - - 0 1', solve: 'Qd5+ Kh8 Qxa8#', text: 'The queen looked along two diagonals at once: one to the king, one to the rook. Taking the rook was even checkmate.' },
      { fen: 'r5k1/ppp2ppp/8/8/3n4/8/PPP2PPP/R3K2R b - - 0 1', solve: 'Nxc2+ Kd2 Nxa1', text: 'This square, c2 or c7, is the most common fork in beginner games. Watch it on both sides.' },
    ],
  },
  {
    id: 'pin', name: 'Pins', about: 'Freeze a piece because something bigger stands behind it.',
    steps: [
      { fen: '4k3/pp3ppp/2n5/1B6/3P4/8/PP3PPP/6K1 w - - 0 1', arrows: ['b5e8'], text: 'The knight on c6 is pinned. If it moved, the bishop would attack the king, so the rules forbid it.' },
      { fen: '4k3/pp3ppp/2n5/1B1P4/8/8/PP3PPP/6K1 b - - 0 1', arrows: ['d5c6'], text: 'A pinned piece cannot run away. So attack it again, best of all with a pawn.' },
      { fen: '4k3/pp3ppp/4p3/3n4/8/1B6/PP3PPP/4R1K1 w - - 0 1', arrows: ['e1e8'], text: 'A pinned piece is also a bad protector. The pawn on e6 seems to protect the knight, but it may not leave the e-file.' },
    ],
    puzzles: [
      { fen: '4k3/pp3ppp/2q5/8/P7/3B4/1P3PPP/6K1 w - - 0 1', solve: 'Bb5', text: 'The queen cannot leave the line to her king, so she is lost for a bishop.' },
      { fen: '4k3/pp3ppp/2n5/1B6/3P4/8/PP3PPP/6K1 w - - 0 1', solve: 'd5', text: 'The knight is pinned and now attacked by a pawn.' },
      { fen: '4k3/pp3ppp/4p3/3n4/8/1B6/PP3PPP/4R1K1 w - - 0 1', solve: 'Bxd5', text: 'The pawn on e6 is pinned by the rook, so it cannot take back.' },
      { fen: '3r2k1/ppn2ppp/8/8/8/4Q3/PP3PPP/4K3 b - - 0 1', solve: 'Re8', text: 'The queen is pinned to the king, and the knight protects your rook.' },
    ],
  },
  {
    id: 'skewer', name: 'Skewers', about: 'Attack a big piece and win what stands behind it.',
    steps: [
      { fen: '4q3/6pp/8/4k3/8/8/PP3PPP/4R1K1 b - - 0 1', arrows: ['e1e5', 'e5e8'], text: 'A skewer is a pin the other way round: the bigger piece stands in front. The king must step aside, and the rook takes the queen behind it.' },
      { fen: '6r1/pp4pp/8/3k4/8/1B6/PP3PPP/6K1 b - - 0 1', arrows: ['b3d5', 'd5g8'], text: 'Bishops do it on diagonals. Look for two enemy pieces on the same line with nothing between them.' },
    ],
    puzzles: [
      { fen: '4q3/6pp/8/4k3/8/8/PP3PPP/R5K1 w - - 0 1', solve: 'Re1+ Kd6 Rxe8', text: 'King and queen stood on the same file.' },
      { fen: '6r1/pp4pp/8/3k4/8/8/PP3PPP/3B2K1 w - - 0 1', solve: 'Bb3+ Kd6 Bxg8', text: 'King and rook stood on the same diagonal.' },
      { fen: 'r5k1/5ppp/8/8/3K4/8/5PPP/3Q4 b - - 0 1', solve: 'Rd8+ Kc3 Rxd1', text: 'In endgames the king walks into skewers easily. Check the lines before you step.' },
      { fen: '8/8/p7/b3k3/8/7R/5PP1/6K1 w - - 0 1', solve: 'Rh5+ Kd4 Rxa5', text: 'It works along a row as well. The bishop stood behind the king.' },
    ],
  },
  {
    id: 'discovery', name: 'Discovered attacks', about: 'Move one piece to open the line of another.',
    steps: [
      { fen: '3q2k1/pp3ppp/8/8/8/3B4/PP3PPP/3R2K1 w - - 0 1', arrows: ['d1d3'], text: 'White’s own bishop stands between the rook and the black queen. When the bishop moves, the rook attacks her.' },
      { fen: '3q2k1/pp3ppB/8/8/8/8/PP3PPP/3R2K1 b - - 0 1', arrows: ['h7g8', 'd1d8'], text: 'So let the bishop move with a threat of its own, best of all a check. Black must answer the check, and the queen is lost.' },
    ],
    puzzles: [
      { fen: '3q2k1/pp3ppp/8/8/8/3B4/PP3PPP/3R2K1 w - - 0 1', solve: 'Bxh7+ Kxh7 Rxd8', text: 'A bishop for a queen.' },
      { fen: '4k3/pp3ppp/3q4/4N3/8/8/PP3PPP/4R1K1 w - - 0 1', solve: 'Nc4+', text: 'The rook gives check and the knight attacks the queen at the same time.' },
      { fen: '3r2k1/pp3ppp/8/8/3b4/8/PP3PPP/3Q2K1 b - - 0 1', solve: 'Bxf2+ Kxf2 Rxd1', text: 'The same trick for Black, on f2.' },
      { fen: '4q2k/pp3ppp/8/4N3/8/8/PP3PPP/4R1K1 w - - 0 1', solve: 'Ng6+ hxg6 Rxe8+', text: 'The knight gives check and opens the e-file.' },
    ],
  },
  {
    id: 'back-rank', name: 'Back-rank checkmate', about: 'The most common checkmate in real games.',
    steps: [
      { fen: '3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', arrows: ['d8g8'], text: 'The king is shut in by his own pawns. A rook or queen on the last row is checkmate.' },
      { fen: '6k1/5pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1', arrows: ['g8h7'], text: 'One small pawn move, such as h6, gives the king a way out. Think of it when the rooks and queens are still on the board.' },
    ],
    puzzles: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', solve: 'Rd8#', text: 'No way out and nobody to block.' },
      { fen: '3r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', solve: 'Qxd8#', text: 'The rook was the only guard of the last row.' },
      { fen: 'r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', solve: 'Qxd8+ Rxd8 Rxd8#', text: 'Count: two attackers against two guards, and your last one gives checkmate. The queen was worth giving.' },
      { fen: '2r3k1/5ppp/8/8/8/5N2/5PPP/6K1 b - - 0 1', solve: 'Rc1+ Ne1 Rxe1#', text: 'Blocking only delays it by a move.' },
    ],
  },
  {
    id: 'mate', name: 'Checkmate in one', about: 'Four patterns worth knowing by heart.',
    steps: [
      { fen: '7k/6Q1/5K2/8/8/8/8/8 b - - 0 1', arrows: ['f6g7'], text: 'The queen next to the king, protected by a friend. The king cannot take her and has nowhere to go. This is the pattern you will use most.' },
      { fen: '1R5k/R7/8/8/8/8/8/6K1 b - - 0 1', arrows: ['b8h8', 'a7h7'], text: 'Two rooks: one keeps the king on the last row, the other gives check on it.' },
      { fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', text: 'Before you give a check, ask three questions. Can the king move? Can something block? Can something take my piece? Three times no is checkmate.' },
    ],
    puzzles: [
      { fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', solve: 'Qg7#', text: 'The king on f6 protects the queen.' },
      { fen: 'e4 e5 Bc4 Nc6 Qh5 Nf6', solve: 'Qxf7#', text: 'Scholar’s Mate. As Black, answer an early Qh5 by protecting f7 and e5 first.' },
      { fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', solve: 'Rb8#', text: 'The rook on a7 guards the seventh row.' },
      { fen: '6rk/6pp/8/6N1/8/8/6PP/6K1 w - - 0 1', solve: 'Nf7#', text: 'Smothered mate: the king is shut in by his own pieces, and only a knight can jump over them.' },
    ],
  },
  {
    id: 'trade', name: 'Good and bad trades', about: 'What pieces are worth, and when to swap them.',
    steps: [
      { fen: 'r1bqkbnr/pppppppp/2n5/8/8/2N5/PPPPPPPP/R1BQKBNR w KQkq - 0 1', text: 'Count like this: pawn 1, knight 3, bishop 3, rook 5, queen 9. A trade is good if you get more than you give.' },
      { fen: '6k1/pp3ppp/1qp5/3n4/8/1B6/PP3PPP/3Q2K1 w - - 0 1', arrows: ['b3d5', 'd1d5', 'c6d5'], text: 'Count attackers and protectors. Two pieces attack the knight and one pawn protects it, so White can take. Start with the least valuable piece.' },
      { fen: '3q2k1/pp3ppp/8/8/8/8/PP1Q1PPP/3R2K1 w - - 0 1', text: 'When you are ahead, trade pieces: fewer pieces mean fewer surprises. When you are behind, keep them on the board.' },
    ],
    puzzles: [
      { fen: '6k1/pp3ppp/1qp5/3n4/8/1B6/PP3PPP/3Q2K1 w - - 0 1', solve: 'Bxd5', text: 'The bishop goes first. If the queen took first, the pawn would take her.' },
      { fen: '5rk1/pp3pp1/7p/8/8/B7/PP3PPP/2R3K1 w - - 0 1', solve: 'Bxf8', text: 'The rook was protected, but a rook for a bishop is a good trade: 5 for 3.' },
      { fen: '2r3k1/pp3ppp/5b2/8/8/2R5/PP3PPP/2R3K1 b - - 0 1', solve: 'Bxc3', text: 'Bishop for rook. Taking with your own rook first would only swap rooks.' },
    ],
  },
];

// Habits that lose games early, with the same shape as the lessons above.
export const HABITS = [
  {
    id: 'h-queen', name: 'The queen too early', about: 'She is strong, so everyone chases her.',
    steps: [
      { fen: 'e4 e5 d4 exd4 Qxd4', arrows: ['d1d4'], text: 'White’s queen is out on move three. She looks strong in the middle, but she is also the piece White can least afford to lose.' },
      { fen: 'e4 e5 d4 exd4 Qxd4 Nc6', arrows: ['c6d4'], text: 'Black brings out a knight and attacks her at the same time. She has to move again, so White loses a turn while Black’s pieces come out.' },
      { fen: 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3', text: 'Bring out knights and bishops first, then castle. The queen can wait at home until you see a good square where nothing small can attack her.' },
    ],
    puzzles: [
      { fen: 'e4 e5 d4 exd4 Qxd4', solve: 'Nc6', ask: 'Bring out a knight and attack the queen with it.', text: 'White must spend another move on the queen.' },
      { fen: 'e4 d5 exd5 Qxd5 Nc3 Qc6', solve: 'Bb5', text: 'The queen is stuck in front of her king, and the knight protects the bishop. White wins her for a bishop, on move four.' },
    ],
  },
  {
    id: 'h-twice', name: 'Moving the same piece again and again', about: 'The rest of your army stays asleep.',
    steps: [
      { fen: 'd4 d5 Nf3 Nf6 Ne5 Nc6 Nxc6 bxc6', arrows: ['g1f3', 'f3e5', 'e5c6'], text: 'White’s knight moved three times, only to be swapped for a knight that moved once. White has no piece in play now. Black still has the knight on f6.' },
      { fen: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O', text: 'Here White moved every piece once. After five moves a knight and a bishop are out, and the king has castled. Try to use a new piece with every move.' },
      { fen: 'e4 Nf6 e5', arrows: ['e5f6'], text: 'There are good reasons to move a piece twice: it is attacked, as here, or it can win something. Without such a reason, bring out another one.' },
    ],
    puzzles: [
      { fen: 'e4 e5 Nf3 Nc6 Ng5', solve: 'Qxg5', text: 'The knight moved a second time without a reason, onto a square your queen attacks. Nothing protected it.' },
      { fen: 'e4 e5 Nf3', solve: 'Nc6', ask: 'The pawn on e5 is attacked. Protect it by bringing out a knight.', text: 'One move, two jobs: the pawn is safe and a new piece is in play.' },
    ],
  },
  {
    id: 'h-king', name: 'The king left in the centre', about: 'Castle early, before the lines open.',
    steps: [
      { fen: 'e4 e5 Nf3 Nc6 Bc4 Bc5', arrows: ['e1g1', 'h1f1'], text: 'White has moved the knight and the bishop out of the way, so White can castle now. The king goes behind his pawns and the rook comes into play.' },
      { fen: 'r1bqk2r/ppp2ppp/2n2n2/8/8/2N2N2/PPP2PPP/R1BQR1K1 b kq - 0 1', arrows: ['e1e8'], text: 'Here White has castled and Black has waited too long. The centre pawns are gone, and the rook gives check along the open line. You may not castle while you are in check.' },
      { fen: 'r1bqk2r/ppp2ppp/2n2n2/8/8/2N2N2/PPP2PPP/R1BQR1K1 b kq - 0 1', text: 'So try to castle within your first ten moves, and before you trade the pawns in the centre. If your opponent has not castled, open lines towards the king.' },
    ],
    puzzles: [
      { fen: 'e4 e5 Nf3 Nc6 Bc4 Bc5', solve: 'O-O', ask: 'Bring your king to safety.', text: 'To castle, move the king two squares towards the rook.' },
      { fen: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6', solve: 'Nc6+ Be7 Nxd8', text: 'The king still stood on the open line. The knight stepped aside with check from the queen, and attacked Black’s queen at the same time.' },
    ],
  },
  {
    id: 'h-pawns', name: 'Pushing the pawns in front of your king', about: 'They are his wall, and they never go back.',
    steps: [
      { fen: '5rk1/5ppp/8/8/8/8/5PPP/5RK1 w - - 0 1', text: 'After castling, three pawns stand in front of the king. Where they are now, they cover all the squares in front of him.' },
      { fen: '5rk1/5p1p/5QpB/8/8/8/5PPP/6K1 b - - 0 1', arrows: ['f6g7', 'h6g7'], text: 'Black has pushed the g-pawn. It no longer guards f6 and h6, and White’s queen and bishop moved in there. Checkmate on g7 is coming, and nothing can stop it.' },
      { fen: '5rk1/5pp1/7p/8/8/8/5PPP/5RK1 w - - 0 1', arrows: ['g8h7'], text: 'One small step with the h-pawn is often fine, because it gives the king a way out. Push the others only when you have a clear reason.' },
    ],
    puzzles: [
      { fen: 'f3 e5 g4', solve: 'Qh4#', text: 'The fastest checkmate in chess. White’s two pawn moves opened the line to the king.' },
      { fen: '5rk1/5p1p/5QpB/8/8/8/5PPP/6K1 w - - 0 1', solve: 'Qg7#', text: 'The bishop protects the queen, right where the pawn used to stand.' },
    ],
  },
  {
    id: 'h-scholar', name: 'Falling for Scholar’s Mate', about: 'Checkmate on move four, and how to stop it.',
    steps: [
      { fen: 'e4 e5 Bc4 Nc6 Qh5', arrows: ['h5f7', 'c4f7'], text: 'The queen and the bishop both attack f7, and only the king protects it. White wants to take there, and that would be checkmate.' },
      { fen: 'e4 e5 Bc4 Nc6 Qh5 g6', arrows: ['g6h5'], text: 'Stay calm and push the pawn to g6. It blocks the way to f7 and attacks the queen. The knight on c6 already protects the pawn on e5.' },
      { fen: 'e4 e5 Bc4 Nc6 Qh5 g6 Qf3 Nf6', arrows: ['f3f6'], text: 'White often tries again from f3. The knight blocks the line. Now Black has two knights out, while White’s queen has moved twice for nothing.' },
    ],
    puzzles: [
      { fen: 'e4 e5 Bc4 Nc6 Qh5', solve: 'g6', ask: 'Checkmate is coming on f7. Stop it with a pawn that attacks the queen.', text: 'The queen has to leave, and f7 is safe.' },
      { fen: 'e4 e5 Bc4 Nc6 Qh5 g6 Qf3', solve: 'Nf6', ask: 'White wants f7 again. Block the queen’s way with a knight.', text: 'You stopped the threat and brought out a piece.' },
    ],
  },
];

// `goal`: 'mate', 'promote' or 'draw'. The engine plays the other side.
export const ENDGAMES = [
  {
    id: 'end-two-rooks', name: 'Checkmate with two rooks', goal: 'mate', fen: '8/8/8/3k4/8/8/8/R3K2R w - - 0 1',
    about: 'The easiest one. The rooks climb the board like a ladder.',
    tips: ['Put one rook on a row in front of the king, so he cannot cross it.', 'Give check with the other rook on the next row. The king must step back.', 'If the king comes close to a rook, move that rook to the far side of the same row.'],
  },
  {
    id: 'end-queen', name: 'Checkmate with a queen', goal: 'mate', fen: '8/8/8/4k3/8/8/3QK3/8 w - - 0 1',
    about: 'You will need this one most often.',
    tips: ['Place the queen a knight’s move away from the king. His space gets smaller.', 'When he moves, copy his step with the queen until he is on the edge.', 'Then stop: leave him two squares to walk on, or it is stalemate and a draw.', 'Bring your king next to his, and give checkmate with the queen protected by your king.'],
  },
  {
    id: 'end-rook', name: 'Checkmate with a rook', goal: 'mate', fen: '8/8/8/4k3/8/8/4K3/7R w - - 0 1',
    about: 'It needs patience and help from your king.',
    tips: ['Use the rook to cut off the king along a row or file.', 'Walk your king up until the two kings face each other with one square between them.', 'Now a check from the side pushes him back one row.', 'If you need him to step in front of your king, make a waiting move with the rook.'],
  },
  {
    id: 'end-pawn', name: 'Win with a king and a pawn', goal: 'promote', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    about: 'Turn your last pawn into a queen.',
    tips: ['The king goes first, the pawn follows.', 'Step to the side with your king and take away the squares in front of the pawn.', 'Push the pawn when your king controls the square where it becomes a queen.'],
  },
  {
    id: 'end-hold', name: 'Save a draw against a pawn', goal: 'draw', fen: '8/4k3/8/4PK2/8/8/8/8 b - - 0 1',
    about: 'You are a pawn down, but you can hold.',
    tips: ['Stay in front of the pawn.', 'When you must step back, step straight back, in line with the pawn.', 'When the white king steps forward, step in front of him with one square between you.'],
  },
];
