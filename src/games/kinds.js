// A small picture for each kind of mistake (THEMES in analysis.js): the props of <Mini>.
const picture = (fen, from, to, hot, ...arrows) => ({ fen, from, to, hot, arrows });

export const PICTURES = {
  missed: picture('6k1/5p1p/4R2n/8/8/8/8/8', 'e8', 'h5', 'h6', 'e6h6'),
  hanging: picture('8/5p2/2N2r2/8/3P4/8/8/8', 'c7', 'f4', 'c6', 'f6c6'),
  tactics: picture('8/8/8/8/3n4/8/3Q1PP1/6K1', 'd4', 'g1', 'f3', 'd4f3'),
  mate: picture('8/8/8/8/4r3/8/5PPP/6K1', 'e4', 'h1', 'e1', 'e4e1'),
  king: picture('8/8/8/8/8/5N2/5PPP/5RK1', 'e4', 'h1', 'g4', 'g2g4'),
  opening: picture('8/8/8/8/4P3/8/3P1PPP/3QKBNR', 'd4', 'g1', 'f3', 'd1f3'),
  structure: picture('8/8/1p6/2b5/3P4/2P5/8/8', 'a6', 'd3', 'c5', 'd4c5'),
  passive: picture('8/8/8/8/3P4/4P3/PPP5/RNB5', 'a4', 'd1', 'a1'),
  plan: picture('8/8/8/8/4P3/5N1P/5PP1/8', 'e4', 'h1', 'h4', 'f3h4'),
};
