// Takes every picture in GUIDE.md again: npm run build && npm run screenshots (needs Chrome, takes about a minute).
// Chess.com is never contacted. The player is invented, and the games are famous short ones and opening traps.
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { Chess } from 'chess.js';
import { preview } from 'vite';

const ME = 'SamplePlayer';
const GAMES = [
  // [my side, opponent, winner, opening, moves], oldest first
  ['black', 'RookRunner', 'white', 'Philidor-Defense', 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#'],
  [
    'white',
    'QuietBishop',
    'white',
    'Caro-Kann-Defense',
    'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#',
  ],
  ['white', 'KnightOwl', 'black', 'Italian-Game', 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#'],
  [
    'black',
    'PawnStorm',
    'white',
    'Kings-Gambit-Accepted',
    'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#',
  ],
  [
    'black',
    'EndgameEve',
    'black',
    'Sicilian-Defense',
    'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4 hxg4 Nxe2+',
  ],
  [
    'white',
    'CastleKid',
    'white',
    'Philidor-Defense',
    'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#',
  ],
].map(([side, foe, winner, opening, moves], i) => {
  const chess = new Chess();
  const names = side === 'white' ? [ME, foe] : [foe, ME];
  const day = String(3 + i * 4).padStart(2, '0');
  const rating = (color) => 1180 + i * 13 + (color === 'white' ? 0 : 21);
  const tags = {
    White: names[0],
    Black: names[1],
    Result: winner === 'white' ? '1-0' : '0-1',
    UTCDate: `2026.11.${day}`,
    UTCTime: '18:00:00',
    ECOUrl: `https://www.chess.com/openings/${opening}`,
    WhiteElo: String(rating('white')),
    BlackElo: String(rating('black')),
  };
  for (const [k, v] of Object.entries(tags)) chess.setHeader(k, v);
  moves.split(' ').forEach((m) => chess.move(m));
  const player = (color) => ({
    username: names[color === 'white' ? 0 : 1],
    rating: rating(color),
    result: color === winner ? 'win' : 'resigned',
  });
  return {
    url: `https://www.chess.com/game/live/${101 + i}`,
    rules: 'chess',
    time_class: i % 2 ? 'blitz' : 'rapid',
    end_time: Date.UTC(2026, 10, +day, 18) / 1000,
    pgn: chess.pgn(),
    white: player('white'),
    black: player('black'),
  };
});

const server = await preview({
  root: fileURLToPath(new URL('..', import.meta.url)),
  preview: { port: 4198, strictPort: true },
});
const browser = await chromium.launch({ channel: 'chrome' });
// Each visitor has storage of their own, so the two tours below can run side by side.
async function visitor() {
  const context = await browser.newContext({
    viewport: { width: 1240, height: 800 },
    colorScheme: 'dark',
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
  });
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({
      json: route.request().url().endsWith('/archives') ? { archives: ['x/2026/11'] } : { games: GAMES },
    }),
  );
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date(2026, 10, 24, 12)); // the day after the last game
  await page.addInitScript(() => {
    Math.random = () => 0;
  }); // the same pictures every time
  page.setDefaultTimeout(20000);

  const open = async (hash) => {
    await page.goto('about:blank');
    await page.goto(`http://localhost:4198/${hash}`);
  };
  const button = (name, exact = true) => page.getByRole('button', { name, exact }).filter({ visible: true }).first();
  const heading = (name) => page.getByRole('heading', { name }).filter({ visible: true }).first().waitFor();
  const shot = async (name, options) => {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(700); // pieces slide into place
    await page.screenshot({ path: fileURLToPath(new URL(`../docs/images/${name}.png`, import.meta.url)), ...options });
    console.log(name);
  };
  const square = (name) => page.locator(`[data-square="${name}"]`).filter({ visible: true });
  const play = async (from, to) => {
    await square(from).click();
    await square(to).click();
  };
  return { page, open, button, heading, shot, play };
}

async function ownGames() {
  const { page, open, button, heading, shot, play } = await visitor();
  await open('');
  await heading('Review your chess games for free');
  await shot('first-page');

  await page.getByLabel('Chess.com username').fill(ME);
  await button('Find games').click();
  await page.getByRole('button', { name: /^Period/ }).click();
  await button('This month').click();
  await page.getByRole('heading', { name: 'against CastleKid' }).waitFor();

  // Patterns reviews every game, which also fills the training page.
  await button('Patterns').click();
  await button('Find my patterns').click();
  await page.getByRole('heading', { name: 'What keeps costing you' }).waitFor({ timeout: 180000 });
  await shot('patterns', { fullPage: true });
  await button('Games').click();
  await shot('game-list');

  await open(`#/game/${ME}/2026/11/106`);
  await heading('Your review is ready');
  await shot('review-summary');
  await open(`#/game/${ME}/2026/11/106/18`); // 9... b5
  await heading(/^.*b5 is/);
  await shot('review-move');
  await page.getByLabel('More actions').click();
  await button('Explore from here').click();
  await play('c4', 'd3');
  await heading(/^.*Bd3 is/); // the verdict on the move
  await shot('review-explore');

  await open('#/train');
  await heading('Train');
  await page.waitForTimeout(500);
  await shot('train', { fullPage: true });
  await open('#/train/practice');
  await heading(/Your own mistakes/);
  await shot('practice-own-mistakes');
  await open('#/train/fork');
  await heading('The idea');
  await shot('lesson-forks');
  await open('#/train/end-queen');
  await heading(/queen/i);
  await shot('endgame');

  await open('');
  await button('Settings').click();
  await shot('settings');

  // Beginner mode, then the same game on a phone.
  await page.getByLabel('Beginner mode').check();
  await page.waitForTimeout(500); // settings are stored in the background
  await open(`#/game/${ME}/2026/11/106/18`);
  await heading(/pawn to b5/i);
  await shot('review-beginner-mode');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await heading(/pawn to b5/i);
  await shot('review-phone');
}

async function lessonsAndAnalysis() {
  const { page, open, button, heading, shot, play } = await visitor();
  await open('#/train/m-knight');
  await heading('The idea');
  await shot('lesson-knight');
  await open('#/train/h-scholar');
  await heading('The idea');
  await shot('lesson-scholars-mate');
  await open('#/train/a-liver');
  await heading('The idea');
  await shot('lesson-fried-liver');
  await open('#/train/puzzles');
  await heading('Puzzles');
  await shot('puzzle-topics');
  await open('#/train/puzzles-fork');
  await heading(/Find the best move/);
  await shot('puzzle');
  await open('#/train/safe');
  await heading(/wants to play/);
  await shot('safe-moves');
  await open('#/train/rush');
  await button('Start').click();
  await heading(/Find the best move/);
  await shot('puzzle-sprint');
  await open('#/play/r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R_w_KQkq_-_0_6');
  await heading('Play bots');
  await shot('bot-from-position');
  await open('#/play');
  await heading('Play bots');
  await shot('bots');
  await button('Start the game').click();
  await play('f2', 'f3');
  await page
    .getByText(/The bot played|Careful with/)
    .first()
    .waitFor();
  if (await button('Play it anyway').isVisible()) await button('Play it anyway').click();
  await heading('Your move');
  await play('g2', 'g4');
  await heading(/Careful with g4/);
  await shot('bot-coach');

  await open('#/openings');
  await heading('Learn an opening');
  await shot('openings');
  await page.locator('.lessons a').first().click();
  for (let i = 0; i < 5; i++) await page.locator('.coach .primary').click();
  await shot('opening-lesson');

  await open('#/analysis/r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R_w_KQkq_-_0_6');
  await heading(/Best move/);
  await shot('analysis');
  await button('Set up').click();
  await heading('Set up a position');
  await shot('analysis-setup');
  await open('#/analysis/8/4P1k1/8/8/8/8/6K1/8_w_-_-_0_1');
  await heading(/Best move/);
  await play('e7', 'e8');
  await page.getByRole('dialog').waitFor();
  await shot('analysis-promotion');
}

try {
  await Promise.all([ownGames(), lessonsAndAnalysis()]);
} finally {
  await browser.close();
  await server.close();
}
