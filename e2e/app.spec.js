import { expect, test } from '@playwright/test';

const PGN = '[White "Ann"]\n[Black "Bob"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0';
const URL = 'https://www.chess.com/game/live/111';
const GAME = { url: URL, rules: 'chess', time_class: 'blitz', end_time: 1.7e9, pgn: PGN, white: { username: 'Ann', rating: 1500, result: 'win' }, black: { username: 'Bob', rating: 1500, result: 'resigned' } };
const REPEATED = `#/pgn/${encodeURIComponent('1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 1/2-1/2')}`;

// Chess.com is never contacted: every player has this one game.
test.beforeEach(({ context }) => context.route('https://api.chess.com/**', (route) =>
  route.fulfill({ json: route.request().url().endsWith('/archives') ? { archives: ['x/2024/01'] } : { games: [GAME] } })));

// What an earlier version left in localStorage, before the page first opens.
const remember = (page, items) => page.addInitScript((all) => {
  if (sessionStorage.filled) return;
  sessionStorage.filled = 1;
  for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v);
}, items);
// The home page keeps its own board, hidden, while another page is open.
const square = (page, name) => page.locator(`[data-square="${name}"]`).filter({ visible: true });
const reviewed = (page) => expect(page.getByText('Your review is ready')).toBeVisible({ timeout: 35000 });

test('a crash shows a way out instead of a blank page', async ({ page }) => {
  await remember(page, { [`review1:${URL}`]: `${Date.now()}[null,null,null,null,null]` }); // a damaged review
  await page.goto('/#/game/Ann/2024/01/111');
  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
  await page.getByRole('button', { name: 'Go to the first page' }).click();
  await expect(page.getByRole('heading', { name: 'Review your chess games for free' })).toBeVisible();
});

test('a drawn game can be reviewed to the end, and no move is possible there', async ({ page }) => {
  await page.goto(`/${REPEATED}`);
  await reviewed(page);
  await page.getByRole('button', { name: 'Last position' }).click();
  await expect(page.getByRole('button', { name: 'Explore from here' })).toHaveCount(0);
  await square(page, 'e2').click();
  await square(page, 'e4').click();
  await expect(square(page, 'e2').locator('[data-piece]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Previous move' }).click();
  await expect(page.getByRole('button', { name: 'Explore from here' })).toBeVisible();
});

test('the analysis board stops when a move ends the game', async ({ page }) => {
  await page.goto('/#/analysis/4k3/8/8/8/8/8/3p4/4K3_w_-_-_0_1');
  await expect(page.getByRole('heading', { name: 'Best move' })).toBeVisible({ timeout: 20000 });
  await square(page, 'e1').click();
  await square(page, 'd2').click();
  await expect(page.getByRole('heading', { name: 'Game over' })).toBeVisible();
  await square(page, 'e8').click();
  await square(page, 'e7').click();
  await expect(square(page, 'e8').locator('[data-piece]')).toHaveCount(1);
});

test('an engine that cannot be loaded says so, and can be tried again', async ({ page }) => {
  await page.route('**/*.wasm', (route) => route.fulfill({ status: 404 }));
  await page.goto(`/${REPEATED}`);
  await expect(page.getByText('The chess engine could not be loaded')).toBeVisible();
  await page.unroute('**/*.wasm');
  await page.getByRole('button', { name: 'Try again' }).click();
  await reviewed(page);
});

test('picking a game after a broken link corrects the address', async ({ page }) => {
  await remember(page, { username: 'Ann' });
  await page.goto('/#/game/Ann/2024/01/999');
  await expect(page.getByText('could not be found')).toBeVisible();
  await page.getByRole('button', { name: /vs Bob/ }).click();
  await expect(page).toHaveURL(/#\/game\/Ann\/2024\/01\/111$/);
});

test('data moves from localStorage to IndexedDB, and later changes last', async ({ page }) => {
  await remember(page, { username: 'Ann', trained: '{"fork":true}', other: 'not ours' });
  await page.goto('/#/train');
  await expect(page.getByRole('link', { name: /^Forks.*Done/ })).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['other']);
  await page.getByLabel('Beginner mode Moves in words').check();
  await page.reload();
  await expect(page.getByLabel('Beginner mode Moves in words')).toBeChecked();
  await expect(page.getByRole('link', { name: /^Forks.*Done/ })).toBeVisible();
});

test('a second tab sees a finished review', async ({ page, context }) => {
  await remember(page, { username: 'Ann' });
  await page.goto('/#/train');
  await expect(page.getByText('Review three of your games')).toBeVisible();
  const other = await context.newPage();
  await other.goto('/#/game/Ann/2024/01/111');
  await reviewed(other);
  await page.getByRole('link', { name: 'Openings', exact: true }).click();
  await page.getByRole('link', { name: 'Train', exact: true }).click();
  await expect(page.getByText('Review 2 more of your games')).toBeVisible();
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });
  test('the app opens without internet after one visit', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await context.setOffline(true);
    expect(await page.evaluate(() => fetch('./preview.png').then(() => 'online', () => 'offline'))).toBe('offline');
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Review your chess games for free' })).toBeVisible();
    // Pages that load on demand are saved too.
    await page.getByRole('link', { name: 'Openings', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Learn an opening' })).toBeVisible();
  });
});

test('a reviewed game opens again without Chess.com', async ({ page, context }) => {
  await remember(page, { username: 'Ann' });
  await page.goto('/#/game/Ann/2024/01/111');
  await reviewed(page);
  await expect(page).toHaveTitle('Ann against Bob - Postgame');
  await context.route('https://api.chess.com/**', (route) => route.abort());
  await page.goto('/#/');
  await page.reload();
  await expect(page.getByText('Could not reach Chess.com')).toBeVisible();
  await page.getByRole('button', { name: /vs Bob/ }).click();
  await reviewed(page);
  await page.reload();
  await reviewed(page);
});

test('a game pasted as Black is about Black, also after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Or paste a PGN').click();
  await page.getByLabel('PGN', { exact: true }).fill('1. e4 e5 2. Qh5 Ke7 3. Qxe5# 1-0');
  await page.getByLabel('Your side').selectOption('black');
  await page.getByRole('button', { name: 'Review this game' }).click();
  await reviewed(page);
  await expect(page.getByRole('button', { name: /Practise Black’s mistakes/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /Practise Black’s mistakes/ })).toBeVisible();
  await page.getByRole('button', { name: 'Save them for daily practice' }).click();
  await page.getByRole('link', { name: 'Train', exact: true }).click();
  await expect(page.getByText('1 position ready.')).toBeVisible();
  await expect(page).toHaveTitle('Train - Postgame');
});

test('a pawn becomes the piece you choose', async ({ page }) => {
  await page.goto('/#/analysis/8/P6k/8/8/8/8/8/K7_w_-_-_0_1');
  await expect(page.getByRole('heading', { name: 'Analysis' })).toBeVisible();
  await square(page, 'a7').click();
  await square(page, 'a8').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(square(page, 'a7').locator('[data-piece="wP"]')).toHaveCount(1);
  await square(page, 'a7').click();
  await square(page, 'a8').click();
  await page.getByRole('button', { name: 'rook', exact: true }).click();
  await expect(square(page, 'a8').locator('[data-piece="wR"]')).toHaveCount(1);
});
