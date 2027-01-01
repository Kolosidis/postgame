import { BotsArt, Mini, RushArt, SquaresArt } from '../components/Cards.jsx';

// A back-rank checkmate, and a queen about to step where a knight can take it.
const MATE = { fen: '6k1/5ppp/8/3R4/8/8/8/6K1', from: 'c8', to: 'h5', hot: 'd5', arrows: ['d5d8'] };
const TAKEN = { fen: '8/5pk1/5n2/4p3/2Q5/8/8/8', from: 'b7', to: 'g4', hot: 'e4', arrows: ['c4e4'] };

// What there is to practise and play, for `Cards`.
export const PUZZLES = [
  '#/train/puzzles',
  <Mini {...MATE} />,
  'Puzzles',
  'Thousands of positions from real games, by topic or mixed.',
];
export const SAFE = [
  '#/train/safe',
  <Mini {...TAKEN} />,
  'Is this move safe?',
  'Spot the move that loses a piece, before you play it.',
];
export const RUSH = ['#/train/rush', <RushArt />, 'Puzzle sprint', 'As many puzzles as you can in three minutes.'];
export const SQUARES = [
  '#/train/squares',
  <SquaresArt />,
  'Find the square',
  'Learn names like e4 and f7, one minute at a time.',
];
export const PLAY = [
  '#/play',
  <BotsArt />,
  'Play bots',
  'Twelve bots, rated from 400 to full strength. Review the game afterwards.',
];
