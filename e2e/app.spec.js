import { Chess } from 'chess.js';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const PGN = '[White "Ann"]\n[Black "Bob"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0';
const URL = 'https://www.chess.com/game/live/111';
const month = (ago = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() - ago, 15).toLocaleDateString('sv').slice(0, 7).replace('-', '/');
};
const GAME = {
  url: URL,
  rules: 'chess',
  time_class: 'blitz',
  end_time: Date.now() / 1000, // the list opens with the games of today
  pgn: PGN,
  white: { username: 'Ann', rating: 1500, result: 'win' },
  black: { username: 'Bob', rating: 1500, result: 'resigned' },
};
const REPEATED = `#/pgn/${encodeURIComponent('1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 1/2-1/2')}`;

// Chess.com is never contacted: every player has this one game.
test.beforeEach(({ context }) =>
  context.route('https://api.chess.com/**', (route) =>
    route.fulfill({
      json: route.request().url().endsWith('/archives') ? { archives: [`x/${month()}`] } : { games: [GAME] },
    }),
  ),
);

// What an earlier version left in localStorage, before the page first opens.
const remember = (page, items) =>
  page.addInitScript((all) => {
    if (sessionStorage.filled) return;
    sessionStorage.filled = 1;
    for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v);
  }, items);
// The home page keeps its own board, hidden, while another page is open.
const square = (page, name) => page.locator(`[data-square="${name}"]`).filter({ visible: true });
const more = (page) => page.getByLabel('More actions').click(); // in a review: the actions needed less often
const reviewBob = async (page) => {
  await page.getByRole('button', { name: /vs Bob/ }).click();
  await page.locator('.preview').getByRole('button', { name: 'Review this game' }).click();
};
const reviewed = (page) => expect(page.getByText('Your review is ready')).toBeVisible({ timeout: 35000 });

const dropdown = (page, label) => page.locator('.select').filter({ has: page.getByRole('combobox', { name: label }) });
async function choose(page, label, option) {
  await dropdown(page, label).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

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
  await more(page);
  await expect(page.getByRole('button', { name: 'Share this position' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Explore from here' })).toHaveCount(0);
  await square(page, 'e2').click();
  await square(page, 'e4').click();
  await expect(square(page, 'e2').locator('[data-piece]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Previous move' }).click();
  await more(page);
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
  await reviewBob(page);
  await expect(page).toHaveURL(new RegExp(`#/game/Ann/${month()}/111$`));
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
  test('the app opens without internet after one visit', async ({ page, context, browserName }) => {
    test.skip(browserName === 'firefox', 'Playwright’s offline switch also blocks the saved copy there');
    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await context.setOffline(true);
    expect(
      await page.evaluate(() =>
        fetch('./images/social-preview.png').then(
          () => 'online',
          () => 'offline',
        ),
      ),
    ).toBe('offline');
    // The look for a new version asks the site itself, not the saved copy.
    expect(
      await page.evaluate(() =>
        fetch('./?version').then(
          () => 'saved copy',
          () => 'site',
        ),
      ),
    ).toBe('site');
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Review your chess games for free' })).toBeVisible();
    // Pages that load on demand are saved too.
    await page.getByRole('link', { name: 'Openings', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Learn an opening' })).toBeVisible();
    await page.getByRole('link', { name: 'Guide', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Postgame user guide' })).toBeVisible();
    await page.getByText('Photo credits').click();
    await expect(page.getByRole('link', { name: /, CC BY-SA 2.0$/ }).first()).toBeVisible();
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
  await page.getByRole('button', { name: /vs Bob/ }).click(); // the saved reviews, without a preview
  await reviewed(page);
  await page.reload();
  await reviewed(page);
});

test('a game pasted as Black is about Black, also after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Paste a PGN', { exact: true }).click();
  await page.getByLabel('PGN', { exact: true }).fill('1. e4 e5 2. Qh5 Ke7 3. Qxe5# 1-0');
  await choose(page, 'Your side', 'Black');
  await page.getByRole('button', { name: 'Review this game' }).click();
  await reviewed(page);
  await expect(page.getByRole('button', { name: /Practise Black’s mistakes/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /Practise Black’s mistakes/ })).toBeVisible();
  // Also from the summary in the middle of the game.
  await page.getByRole('button', { name: 'Start review' }).click();
  await page.getByRole('button', { name: 'Summary', exact: true }).click();
  await more(page);
  await page.getByRole('button', { name: 'Save these mistakes for daily practice' }).click();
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

test('the first page turns on beginner mode, and the review says what to learn', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel(/new to chess/).check();
  await page.getByText('Paste a PGN', { exact: true }).click();
  await page.getByLabel('PGN', { exact: true }).fill('1. e4 e5 2. Qh5 Ke7 3. Qxe5# 1-0');
  await choose(page, 'Your side', 'Black');
  await page.getByRole('button', { name: 'Review this game' }).click();
  await reviewed(page);
  await expect(page.getByRole('heading', { name: 'What Black can learn from this game' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Short lesson/ })).toBeVisible();
  await page.getByRole('button', { name: 'Move 2: king to e7' }).click();
  await page.getByRole('button', { name: 'Try it yourself' }).click();
  await page.getByRole('button', { name: 'Give me a hint' }).click();
  await expect(page.getByText(/Hint: look at the \w+ on [a-h][78]/)).toBeVisible();
});

test('squares a piece can go to are marked for a tap and during a drag', async ({ page }) => {
  await page.goto('/#/analysis/4k3/8/8/3p4/8/2N5/8/4K3_w_-_-_0_1');
  await expect(page.getByRole('heading', { name: 'Analysis' })).toBeVisible();
  const over = async (name) => {
    const b = await square(page, name).boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 });
  };
  const marked = page.locator('[data-square] div[style*="radial-gradient"]').filter({ visible: true });
  await square(page, 'c3').click();
  await expect(marked).toHaveCount(8);
  await square(page, 'c3').click();
  await expect(marked).toHaveCount(0);
  await over('c3');
  await page.mouse.down();
  await over('d4');
  await expect(marked).toHaveCount(8);
  await over('d5');
  await page.mouse.up();
  await expect(square(page, 'd5').locator('[data-piece="wN"]')).toHaveCount(1);
  await expect(marked).toHaveCount(0);
});

test('a piece let go quickly lands where it was let go, or stays when that is beside the board', async ({ page }) => {
  await page.goto('/#/analysis/4k3/8/8/3p4/8/2N5/8/4K3_w_-_-_0_1');
  await expect(square(page, 'c3').locator('[data-piece="wN"]')).toBeVisible();
  // Over one square for a while, then on to the next place and let go before the page can draw that.
  const flick = async (from, over, to) => {
    const centre = async (name) => {
      const b = await square(page, name).boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    await page.mouse.move(...(await centre(from)));
    await page.mouse.down();
    await page.mouse.move(...(await centre(over)), { steps: 5 });
    await page.waitForTimeout(200);
    await page.evaluate(
      ([x, y]) => {
        for (const type of ['pointermove', 'pointerup'])
          document.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, clientX: x, clientY: y }));
      },
      to ? await centre(to) : [2, 2],
    );
    await page.mouse.up();
  };
  await flick('c3', 'd5');
  await expect(square(page, 'c3').locator('[data-piece="wN"]')).toHaveCount(1);
  await expect(square(page, 'd5').locator('[data-piece="bP"]')).toHaveCount(1);
  await flick('c3', 'd4', 'd5');
  await expect(square(page, 'd5').locator('[data-piece="wN"]')).toHaveCount(1);
});

test('a game against a bot survives a reload and can be reviewed', async ({ page }) => {
  await page.goto('/#/play');
  await page.getByRole('button', { name: 'Start the game' }).click();
  await square(page, 'e2').click();
  await square(page, 'e4').click();
  await expect(page.getByText(/The bot played/)).toBeVisible({ timeout: 15000 });
  await page.reload();
  await expect(page.getByText(/The bot played/)).toBeVisible();
  await expect(square(page, 'e4').locator('[data-piece="wP"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Resign' }).click();
  await page.getByRole('link', { name: 'Review this game' }).click();
  await reviewed(page);
  await expect(page).toHaveTitle('You against First steps (bot) - Postgame');
});

test('puzzles and the safe-move drill count towards the daily plan', async ({ page }) => {
  // Without chance, the first puzzle is the one closest to the starting level.
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  const all = Object.values(JSON.parse(readFileSync('src/content/puzzles.json'))).flat();
  const [, , , line] = all.sort((a, b) => Math.abs(a[1] - 700) - Math.abs(b[1] - 700))[0];
  await page.goto('/#/train');
  await page.getByRole('link', { name: 'Start today’s plan' }).click();
  await expect(page.getByRole('heading', { name: 'Mixed puzzles' })).toBeVisible();
  for (const uci of line.split(' ').filter((_, i) => i % 2)) {
    await expect(page.getByLabel('Type a move')).toBeVisible();
    await square(page, uci.slice(0, 2)).click();
    await square(page, uci.slice(2, 4)).click();
  }
  await expect(page.getByText('1 of 1 right')).toBeVisible();
  await expect(page.getByText('Today’s plan: 1 of 5')).toBeVisible();

  await page.goto('/#/train/safe');
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: 'It is safe' }).click();
    if (i < 4) await page.getByRole('button', { name: 'Next move' }).click();
  }
  // The goal is reached: moving on comes first, and carrying on is still possible.
  await expect(page.getByText('5 of 5 done.')).toBeVisible();
  await expect(page.locator('.actions .primary')).toHaveText('Next: Puzzles');
  await page.getByRole('button', { name: 'More moves' }).click();
  await page.getByRole('button', { name: 'It is safe' }).click();
  await expect(page.locator('.actions .primary')).toHaveText('Next move');
  await page.getByRole('link', { name: 'Next: Puzzles' }).click();
  await expect(page.getByRole('heading', { name: 'Mixed puzzles' })).toBeVisible();
  await page.goto('/#/train');
  await expect(page.getByRole('link', { name: 'Continue today’s plan' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Puzzles: continue' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Is this move safe?: do more' })).toBeVisible();
  const plan = page.locator('.plan');
  await expect(plan.locator('.next')).toContainText('Puzzles');
  const lefts = () => plan.locator('li strong').evaluateAll((all) => all.map((el) => el.getBoundingClientRect().x));
  for (const width of [1240, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const [first, ...others] = await lefts();
    // Side by side, and below each other on a phone.
    expect(others.every((x) => (width < 500 ? x === first : x > first + 100))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('the lessons of one course are open at a time, and stay chosen', async ({ page }) => {
  await remember(page, { trained: '{"fork":true}' });
  await page.goto('/#/train');
  const course = (name) => page.getByRole('button', { name });
  await expect(course('The basics')).toHaveAttribute('aria-expanded', 'true'); // the one under way
  await expect(course('The basics')).toContainText('1 of 8 done');
  await expect(page.getByRole('link', { name: 'Forks' })).toContainText('Done');
  await course('Attacks to aim for').click();
  await expect(page.getByRole('link', { name: 'Forks' })).toBeHidden();
  const lesson = page.getByRole('link', { name: 'The Greek gift' });
  await lesson.click();
  await expect(page.getByRole('heading', { name: 'The Greek gift' })).toBeVisible();
  await page.goBack();
  await expect(lesson).toBeVisible();
  for (const width of [1240, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const [name, first] = await Promise.all([course('Attacks to aim for').boundingBox(), lesson.boundingBox()]);
    expect(width > 860 ? first.x > name.x + name.width : first.y > name.y).toBe(true); // beside it, or below
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  // On a phone the pressed name stays in sight, although the lessons above it close.
  await course('Endgames against the engine').click();
  await expect(course('Endgames against the engine')).toBeInViewport();
});

test('the progress cards compare two weeks and lead to the games', async ({ page }) => {
  const game = (ago, accuracy, serious) => ({
    user: 'ann',
    side: 'white',
    route: `#/game/chesscom/${ago}`,
    accuracy,
    like: 1000 + accuracy,
    serious,
    foe: 'Bob',
    result: 'Won',
    date: new Date(Date.now() - ago * 86400000).toISOString().slice(0, 10).replaceAll('-', '.'),
  });
  const card = (n) => ({ user: 'ann', idea: 'fork', due: 0, streak: 0, loss: 20, move: { color: 'w', san: `N${n}` } });
  await remember(page, {
    username: 'Ann',
    log: JSON.stringify({
      y: game(20, 60, 4),
      z: game(19, 60, 4),
      a: game(9, 60, 4),
      b: game(3, 70, 2),
      c: game(2, 80, 1),
    }),
    cards: JSON.stringify({ 'b#1': card(1), 'c#1': card(2) }),
  });
  await page.goto('/#/train');
  const progress = page.locator('.progress');
  await expect(progress).toContainText('Your last seven days: 2 games reviewed');
  await expect(progress).toContainText('75.0');
  await expect(progress).toContainText('15.0 better than the week before');
  await expect(progress).toContainText('down from 4.0 the week before');
  await expect(progress).toContainText('In your last 5 rated games you played like about 1050');
  await expect(progress.getByRole('link', { name: 'Practise forks' })).toHaveAttribute('href', '#/train/puzzles-fork');
  await expect(progress.getByRole('link', { name: 'Won against Bob' })).toHaveCount(5);
  await progress.getByText('Show as a table').click();
  await expect(page.locator('table.stats')).toHaveCSS('display', 'table'); // no other style shares its name
  await expect(progress.getByRole('row')).toHaveCount(6);
  for (const width of [1240, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('the rating you played like looks past games that have none', async ({ page }) => {
  const game = (n, like) => ({
    user: like ? 'ann' : '',
    side: 'white',
    route: `#/game/chesscom/${n}`,
    accuracy: 70,
    like,
    serious: 1,
    foe: 'Bob',
    result: 'Won',
    date: `2026.01.${String(n).padStart(2, '0')}`,
  });
  const games = [...Array(31).keys()].map((i) => [`g${i}`, game(i + 1, i < 5 ? 1200 : null)]);
  const bots = [...Array(10).keys()].map((i) => [`b${i}`, game(31, null)]);
  await remember(page, { username: 'Ann', log: JSON.stringify(Object.fromEntries([...games, ...bots])) });
  await page.goto('/#/train');
  await expect(page.locator('.progress')).toContainText('In your last 5 rated games you played like about 1200');
});

test('the last part of the plan ends it', async ({ page }) => {
  await page.goto('/#/train/safe');
  await expect(page.getByRole('button', { name: 'It is safe' })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise((done) => {
        const now = new Date();
        const day = Math.floor((now - now.getTimezoneOffset() * 60000) / 86400000);
        indexedDB.open('postgame', 1).onsuccess = (e) => {
          const tx = e.target.result.transaction('kept', 'readwrite');
          tx.objectStore('kept').put(
            JSON.stringify({ day, puzzles: 5, safe: 4, endgame: 1, streak: 2, last: day - 1 }),
            'plan',
          );
          tx.oncomplete = done;
        };
      }),
  );
  await page.reload();
  await page.getByRole('button', { name: 'It is safe' }).click();
  await expect(page.getByText('Today’s plan is done. Well played! 3 days in a row.')).toBeVisible();
  await page.getByRole('link', { name: 'Finish' }).click();
  await expect(page.getByRole('heading', { name: '3 days in a row. Well played!' })).toBeVisible();
  await expect(page.getByText('5 more days and it becomes a queen.')).toBeVisible();
  await expect(page.locator('.walk .now')).toHaveText('Day 3');
  await expect(page.getByRole('link', { name: /^Puzzle sprint/ })).toBeVisible();
});

test('a complete beginner can learn how the pieces move', async ({ page }) => {
  await page.goto('/#/train/m-castle');
  for (const name of ['Next', 'Next', 'Try it yourself']) await page.getByRole('button', { name, exact: true }).click();
  await square(page, 'e1').click();
  await square(page, 'g1').click();
  await expect(square(page, 'f1').locator('[data-piece="wR"]')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Solved' })).toBeVisible();
});

test('Lichess games can be found, reviewed and reopened', async ({ page, context }) => {
  const line = {
    id: 'abcd1234',
    variant: 'standard',
    speed: 'rapid',
    lastMoveAt: 1.7e12,
    winner: 'white',
    moves: 'e4 e5 Nf3 Nc6',
    pgn: PGN.replace('[Result', '[Opening "King\'s Knight Opening"]\n[Result'),
    players: { white: { user: { name: 'Ann' }, rating: 1500 }, black: { user: { name: 'Bob' }, rating: 1500 } },
  };
  await context.route('https://lichess.org/api/**', (route) =>
    route.request().url().includes('/api/user/')
      ? route.fulfill({ json: { createdAt: 1.7e12, seenAt: 1.7e12, count: { all: 1 } } })
      : route.fulfill({ body: JSON.stringify(line) }),
  );
  await page.goto('/');
  await page.getByRole('radio', { name: 'Lichess' }).check();
  await page.getByLabel('Lichess username').fill('Ann');
  await page.getByRole('button', { name: 'Find games' }).click();
  await expect(page.getByRole('heading', { name: 'No games today' })).toBeVisible();
  await page.getByRole('button', { name: 'Show November 2023' }).click(); // the newest month there is
  await reviewBob(page);
  await reviewed(page);
  await expect(page).toHaveURL(/#\/lichess\/Ann\/2023\/11\/abcd1234$/);
  await more(page);
  await expect(page.getByRole('link', { name: 'View this game on Lichess' })).toBeVisible();
  await page.goto('/#/');
  await page.reload();
  await page.getByRole('button', { name: 'Show November 2023' }).click();
  await expect(page.getByRole('button', { name: /vs Bob.*Reviewed/ })).toBeVisible(); // still on Lichess
});

test('the coach warns, and mistakes against a bot are kept for practice', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  }); // the bot picks its best move
  await page.goto('/#/play');
  await expect(page.getByRole('button', { name: 'Start the game' })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise((done) => {
        indexedDB.open('postgame', 1).onsuccess = (e) => {
          const tx = e.target.result.transaction('kept', 'readwrite');
          tx.objectStore('kept').put(
            JSON.stringify({ level: 'new', side: 'white', moves: ['f2f3', 'e7e5'], resigned: false, coach: true }),
            'play',
          );
          tx.oncomplete = done;
        };
      }),
  );
  await page.reload();
  const blunder = async () => {
    await expect(page.getByRole('heading', { name: 'Your move' })).toBeVisible();
    await square(page, 'g2').click();
    await square(page, 'g4').click();
    await expect(page.getByRole('heading', { name: 'Careful with g4' })).toBeVisible({ timeout: 15000 });
  };
  await blunder();
  await expect(page.getByText(/allows a forced checkmate/)).toBeVisible();
  await page.getByRole('button', { name: 'Take it back' }).click();
  await blunder();
  await page.getByRole('button', { name: 'Play it anyway' }).click();
  await expect(page.getByRole('heading', { name: 'Checkmate. The bot won' })).toBeVisible({ timeout: 15000 });
  await page.getByRole('link', { name: 'Review this game' }).click();
  await reviewed(page);
  await more(page);
  await expect(page.getByRole('button', { name: 'Saved in Train' })).toBeVisible();
  await page.getByRole('link', { name: 'Train', exact: true }).click();
  await expect(page.getByText(/positions? ready\./)).toBeVisible();
});

test('the guide opens in the app, with working links and pictures', async ({ page }) => {
  await page.goto('/#/train');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('link', { name: 'Guide: how everything works' }).click();
  await expect(page.getByRole('heading', { name: 'Postgame user guide' })).toBeVisible();
  await expect(page.locator('#settings')).toBeHidden();
  const broken = await page.evaluate(async () => [
    ...[...document.querySelectorAll('.guide a[href^="#"]')]
      .filter((a) => !document.getElementById(`g-${a.hash.split('/')[2]}`))
      .map((a) => a.hash),
    ...(
      await Promise.all(
        [...document.querySelectorAll('.guide img')].map(async (i) =>
          (await fetch(i.src)).headers.get('content-type') === 'image/png' && i.width ? '' : i.src,
        ),
      )
    ).filter(Boolean),
  ]);
  expect(broken).toEqual([]);
  const topics = page.getByRole('navigation', { name: 'Guide' });
  // The menu has every section, in the order of the page.
  expect(await topics.getByRole('link').allTextContents()).toEqual(
    await page.locator('.guide article h2').allTextContents(),
  );
  await expect(topics.getByRole('link').first()).toBeInViewport({ ratio: 1 });
  const link = topics.getByRole('link', { name: 'Playing bots' });
  for (let i = 0; i < 2; i++) {
    // the second time the address stays the same
    await link.click();
    await expect(page.getByRole('heading', { name: 'Playing bots' })).toBeInViewport();
    await expect(link).toHaveAttribute('aria-current', 'true');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(topics.getByRole('link', { name: "What's in the app" })).toHaveAttribute('aria-current', 'true');
  }
  // Near the end of the page there is no room to bring a short section to the top.
  await topics.getByRole('link', { name: 'Limits' }).click();
  await expect(topics.getByRole('link', { name: 'Limits' })).toHaveAttribute('aria-current', 'true');
  await page.getByRole('searchbox', { name: 'Search the guide' }).fill('Backup file');
  await expect(topics.getByRole('link', { name: 'Privacy and saved data' })).toBeVisible();
  await expect(topics.getByRole('link', { name: 'Limits' })).toHaveCount(0);
  await page.getByRole('searchbox').fill('zzz');
  await expect(topics.getByRole('status')).toHaveText('No topic has these words.');
});

test('on a phone the topics of the guide open from a button that stays in view', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#/guide/training');
  const button = page.getByRole('button', { name: 'You are reading' });
  await expect(button).toContainText('Training');
  await expect(button).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const topics = page.getByRole('navigation', { name: 'Guide' });
  await expect(topics).toBeHidden();
  await button.click();
  await topics.getByRole('link', { name: 'Keyboard shortcuts' }).click();
  await expect(topics).toBeHidden();
  const heading = page.getByRole('heading', { name: 'Keyboard shortcuts' });
  await expect(heading).toBeInViewport();
  await expect(button).toContainText('Keyboard shortcuts');
  const [title, bar] = [await heading.boundingBox(), await button.boundingBox()];
  expect(title.y).toBeGreaterThanOrEqual(bar.y + bar.height); // not under the button
  await button.click();
  await expect(topics.getByRole('link', { name: 'Keyboard shortcuts' })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(topics).toBeHidden();
});

test('after three of your own mistakes the plan moves on', async ({ page }) => {
  await page.goto('/#/train');
  await expect(page.getByRole('heading', { name: 'Train', exact: true })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise((done) => {
        const card = {
          user: '',
          loss: 20,
          theme: 'plan',
          idea: 'fork',
          route: '#/game/ann/2024/01/1/1',
          best: { san: 'e4', reasons: ['It claims space.'] },
          streak: 0,
          due: 0,
          move: { before: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', color: 'w', san: 'a3' },
          before: { score: { win: 52 }, lines: [{ pv: ['e2e4'] }] },
        };
        indexedDB.open('postgame', 1).onsuccess = (e) => {
          const tx = e.target.result.transaction('kept', 'readwrite');
          tx.objectStore('kept').put(JSON.stringify({ a: card, b: card, c: card, d: card }), 'cards');
          tx.oncomplete = done;
        };
      }),
  );
  await page.reload();
  await page.getByRole('link', { name: 'Your own mistakes: start' }).click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Show the answer' }).click();
    if (i < 2) await page.getByRole('button', { name: 'Next position' }).click();
  }
  await expect(page.getByText('3 of 3 done.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'More of my mistakes' })).toBeVisible();
  // Four mistakes about forks: the puzzles are about them too.
  await page.getByRole('link', { name: 'Next: Puzzles: forks' }).click();
  await expect(page.getByRole('heading', { name: 'Forks' })).toBeVisible();
});

test('a position can be played against a bot, then reviewed', async ({ page }) => {
  await page.goto('/#/analysis/6k1/5ppp/8/8/8/8/5PPP/R5K1_w_-_-_0_1');
  await page.getByRole('link', { name: 'Play this against a bot' }).click();
  await expect(page.getByText('with White to move')).toBeVisible();
  await page.getByRole('button', { name: 'Start the game' }).click();
  await expect(page).toHaveURL(/#\/play$/);
  await page.reload(); // the game and its starting position are kept
  await square(page, 'a1').click();
  await square(page, 'a8').click();
  await expect(page.getByRole('heading', { name: 'Checkmate. You won!' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Same position again' })).toBeVisible();
  await page.getByRole('link', { name: 'Review this game' }).click();
  await reviewed(page);
  await expect(square(page, 'a1').locator('[data-piece="wR"]')).toHaveCount(1);
  await page.goto('/#/play/nonsense');
  await expect(page.getByText('could not be read')).toBeVisible();
});

test('the games against the clock count and keep the best score', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/train/squares');
  await page.getByRole('button', { name: 'Start' }).click();
  for (let i = 0; i < 3; i++) {
    const name = (await page.getByRole('heading', { name: /^Tap/ }).textContent()).slice(4);
    await square(page, name).click();
    await expect(page.getByText(`${i + 1} found`)).toBeVisible();
  }
  await page.clock.runFor(61000);
  await expect(page.getByRole('heading', { name: '3 found' })).toBeVisible();
  await expect(page.getByText('A new best.')).toBeVisible();

  await page.goto('/#/train/rush');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('heading', { name: /Find the best move/ })).toBeVisible();
  await page.clock.runFor(181000);
  await expect(page.getByRole('heading', { name: '0 solved' })).toBeVisible();
});

test('other pieces can be chosen, and a right move lights up', async ({ page }) => {
  await page.goto('/#/train/m-rook');
  await page.getByRole('button', { name: 'Settings' }).click();
  await choose(page, 'Pieces', 'Merida');
  await page.keyboard.press('Escape');
  const picture = page.locator('main:not([hidden]) .board img.piece').first();
  await expect.poll(() => picture.evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
  await page.goto('/#/train/safe');
  await page.evaluate(() => {
    const old = Element.prototype.animate;
    Element.prototype.animate = function (...a) {
      if (this.dataset?.square) window.lit = a[0][0].boxShadow;
      return old.apply(this, a);
    };
  });
  await page.getByRole('button', { name: 'It is safe' }).click();
  expect(await page.evaluate(() => window.lit)).toMatch(/#3fae5a|#d9483b/);
});

test('the puzzle of the day is the same for everyone, and counts once', async ({ page }) => {
  const list = Object.values(JSON.parse(readFileSync('src/content/puzzles.json')))
    .flat()
    .filter((p) => p[1] >= 800 && p[1] <= 1300);
  await page.goto('/#/train');
  const day = await page.evaluate(() => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
  const [, , , line] = list[(day * 7919) % list.length];
  const card = page.locator('.card.wide').filter({ hasText: 'Puzzle of the day' });
  for (const width of [1240, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(card).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await card.getByRole('link', { name: 'Solve it' }).click();
  await expect(page.getByRole('heading', { name: 'Puzzle of the day' })).toBeVisible();
  const mine = line.split(' ').filter((_, i) => i % 2);
  for (const uci of mine) {
    await expect(page.getByLabel('Type a move')).toBeVisible();
    await square(page, uci.slice(0, 2)).click();
    await square(page, uci.slice(2, 4)).click();
    const queen = page.getByRole('button', { name: 'queen', exact: true });
    if (uci[4]) await queen.click();
  }
  await expect(page.getByText('A new one comes tomorrow.')).toBeVisible();
  await expect(page.getByText('Today’s plan: 1 of 5')).toBeVisible();
  await page.goBack();
  await expect(card).toContainText('Solved at the first try.');
  await expect(card.getByRole('link', { name: 'See it again' })).toBeVisible();
});

test('puzzle sprint counts a solved puzzle and moves on after a wrong move', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  }); // always the puzzle closest to the level
  const all = Object.values(JSON.parse(readFileSync('src/content/puzzles.json'))).flat();
  const closest = (level, ...used) =>
    all.filter((p) => !used.includes(p[0])).sort((a, b) => Math.abs(a[1] - level) - Math.abs(b[1] - level))[0];
  const type = async (san) => {
    await page.getByLabel('Type a move').fill(san);
    await page.keyboard.press('Enter');
  };
  const open = (p) => {
    const chess = new Chess(p[2]);
    return p[3].split(' ').map((u) => chess.move(u));
  };
  await page.goto('/#/train/rush');
  await page.getByRole('button', { name: 'Start' }).click();
  const first = closest(600);
  for (const m of open(first).filter((_, i) => i % 2)) {
    await expect(page.getByLabel('Type a move')).toBeVisible();
    await type(m.san);
  }
  await expect(page.getByText('1 solved')).toBeVisible();
  const second = closest(625, first[0]);
  const [before, best] = open(second);
  const shown = page.locator('main:not([hidden]) .board [data-piece]'); // the first page stays loaded, with a board of its own
  const count = (fen) => fen.split(' ')[0].replace(/[^a-z]/gi, '').length;
  await expect(page.getByText(`Level ${second[1]}`)).toBeVisible();
  await expect(shown).toHaveCount(count(before.after));
  await type(
    new Chess(before.after).moves({ verbose: true }).find((m) => m.san !== best.san && !m.san.includes('#')).san,
  );
  const [third] = open(closest(625, first[0], second[0]));
  await expect(shown).toHaveCount(count(third.after));
  await expect(page.getByText('1 solved')).toBeVisible();
});

test('patterns can look at the last games played as one colour', async ({ page, context }) => {
  const game = (id, white, black, moves) => ({
    ...GAME,
    url: URL + id,
    pgn: `[White "${white}"]\n[Black "${black}"]\n[Result "1-0"]\n\n${moves} 1-0`,
    white: { username: white, rating: 1500, result: 'win' },
    black: { username: black, rating: 1500, result: 'checkmated' },
  });
  // Oldest first, as Chess.com sends them: one game as White with mistakes, then ten as Black, too short to learn from.
  const games = [
    game(1, 'Ann', 'Bob', '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2'),
    ...Array.from({ length: 10 }, (_, i) => game(20 + i, 'Bob', 'Ann', '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#')),
  ];
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({ json: route.request().url().endsWith('/archives') ? { archives: [`x/${month()}`] } : { games } }),
  );
  await page.goto('/');
  await page.getByLabel('Chess.com username').fill('Ann');
  await page.getByRole('button', { name: 'Find games' }).click();
  await page.getByRole('button', { name: 'Patterns' }).click();
  const find = page.getByRole('button', { name: 'Find my patterns' });
  await expect(dropdown(page, 'Your colour')).toHaveText(/All colours$/);
  await find.click();
  await expect(page.getByText('Those games were too short')).toBeVisible(); // the last ten are all as Black
  await choose(page, 'Your colour', 'White');
  await find.click();
  const tile = page.locator('.patterns .tiles .card').first();
  await expect(tile).toHaveText(/^Games1$/, { timeout: 40000 }); // looks past them
  const kinds = page.locator('.kinds details');
  await expect(kinds.first().getByRole('button').first()).toBeVisible(); // the costliest kind shows its moves
  await expect(page.locator('.kinds .mini')).toHaveCount(await kinds.count());
  await kinds.first().locator('summary').click();
  await expect(kinds.first().getByRole('button').first()).toBeHidden();
  const opening = page.locator('details.opening').first(); // folded, and unfolds
  await expect(opening.getByText(/To improve|No weak moves/).first()).toBeHidden();
  await opening.locator('summary').click();
  await expect(opening.getByText(/To improve|No weak moves/).first()).toBeVisible();
  await choose(page, 'Your colour', 'Black');
  await find.click();
  await expect(page.getByText('Those games were too short')).toBeVisible();
});

test('stopping the search for patterns stops it, and says when there is nothing to show', async ({ page, context }) => {
  const pgn = '1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0'; // long enough to be analysed
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({
      json: route.request().url().endsWith('/archives')
        ? { archives: [`x/${month()}`] }
        : { games: [{ ...GAME, pgn }] },
    }),
  );
  await page.goto('/');
  await page.getByLabel('Chess.com username').fill('Ann');
  await page.getByRole('button', { name: 'Find games' }).click();
  await page.getByRole('button', { name: 'Patterns' }).click();
  await page.getByRole('button', { name: 'Find my patterns' }).click();
  await page.getByRole('button', { name: 'Stop and show results' }).click();
  // The Stop button once became the submit button during the click, and the search started again.
  await expect(page.getByRole('button', { name: 'Find my patterns' })).toBeVisible();
  const message = page.getByRole('alert');
  await expect(message).toContainText('Stopped before the first game');
  await message.getByRole('button', { name: 'Close this message' }).click();
  await expect(message).toHaveCount(0);
});

test('a first move the coach warns about can be taken back', async ({ page }) => {
  await page.goto('/#/play/rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR_w_KQkq_-_0_2_white');
  await page.getByRole('button', { name: 'Start the game' }).click();
  await page.getByLabel('Type a move').fill('Qg4');
  await page.getByRole('button', { name: 'Try', exact: true }).click();
  await expect(page.getByText('Careful with Qg4')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Take it back' }).click(); // this once broke the page
  await expect(page.getByRole('heading', { name: 'Your move' })).toBeVisible();
  await expect(page.getByText('Careful with Qg4')).toHaveCount(0);
});

test('a mistyped name keeps the games on screen', async ({ page, context }) => {
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: /vs Bob/ })).toBeVisible();
  await context.route('https://api.chess.com/**', (route) => route.fulfill({ status: 404, json: {} }));
  await page.getByRole('button', { name: 'Another player' }).click();
  await page.getByLabel('Chess.com username').fill('Nobody');
  await page.getByRole('button', { name: 'Find games' }).click();
  await expect(page.getByRole('alert')).toContainText('no player with that username');
  await expect(page.getByRole('heading', { name: 'Ann’s games' })).toBeVisible();
});

test('the last lesson leads on to the endgames', async ({ page }) => {
  await page.goto('/#/train/a-shilling');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Try it yourself' }).click();
  for (const [move, button] of [
    ['Qg5', 'Next puzzle'],
    ['Nxd4', 'Finish'],
  ]) {
    await page.getByLabel('Type a move').fill(move);
    await page.getByRole('button', { name: 'Try', exact: true }).click();
    await page.getByRole('button', { name: button }).click();
  }
  await page.getByRole('link', { name: 'Next: Checkmate with two rooks' }).click();
  await expect(page.getByRole('heading', { name: 'Checkmate with two rooks' })).toBeVisible();
});

test('an opening shows the position its lesson ends with', async ({ page }) => {
  await page.goto('/#/openings');
  const board = page.getByRole('link', { name: /^Italian Game/ }).locator('.mini > span');
  await expect(board).toHaveCount(64);
  await expect(board.nth(16)).toHaveClass('hot'); // a6, where the last move went
});

test('the lessons on beginner mistakes can be finished', async ({ page }) => {
  await page.goto('/#/train');
  await page.getByText('Beginner mistakes to avoid').click();
  await expect(page.getByRole('link', { name: 'bad trades' })).toBeVisible();
  await page.getByRole('link', { name: /^Falling for Scholar/ }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Try it yourself' }).click();
  await page.getByLabel('Type a move').fill('g6');
  await page.getByRole('button', { name: 'Try', exact: true }).click();
  await page.getByRole('button', { name: 'Next puzzle' }).click();
  await page.getByLabel('Type a move').fill('nf6'); // small letters work too
  await page.getByRole('button', { name: 'Try', exact: true }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('heading', { name: 'Lesson finished' })).toBeVisible();
  await page.goto('/#/train');
  await expect(page.getByText('1 of 5 done')).toBeVisible();
});

test('a review rates the game, and a bot plays on at the rating of the opponent', async ({ page, context }) => {
  const moves =
    '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O O-O 7. Re1 a6 8. Bb3 Ba7 9. h3 h6 10. Nbd2 Re8 11. Nf1 Be6';
  const pgn = `[White "Ann"]\n[Black "Bob"]\n[Result "1-0"]\n[WhiteElo "1500"]\n[BlackElo "1737"]\n\n${moves} 1-0`;
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({
      json: route.request().url().endsWith('/archives')
        ? { archives: [`x/${month()}`] }
        : { games: [{ ...GAME, pgn, black: { ...GAME.black, rating: 1737 } }] },
    }),
  );
  await page.goto('/#/game/Ann/2024/01/111/3');
  await page.getByLabel('More actions').click({ timeout: 40000 });
  await expect(page.getByRole('link', { name: /against a bot rated about 1700/ })).toBeVisible();
  await page.getByRole('button', { name: 'First position' }).click();
  await expect(page.locator('.overview .side').filter({ hasText: /Played like about \d+[05]0$/ })).toHaveCount(2);
  await expect(page.locator('.evalbar span')).toHaveText(/^(0\.0|[+-]\d+\.\d)$/);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next move' }).click();
  await more(page);
  await page.getByRole('link', { name: 'Play on against a bot rated about 1700' }).click();
  await expect(page.getByRole('radio', { name: /Like your opponent \(1700\)/ })).toBeChecked();
  await expect(dropdown(page, 'You play')).toHaveText(/White$/);
  await page.getByRole('button', { name: 'Start the game' }).click();
  await expect(page.getByText(/The bot played/)).toBeVisible({ timeout: 15000 }); // Black was to move
  await expect(page.getByRole('heading', { name: /Rated 1700/ })).toBeVisible();
});

test('an attack is taught from both sides', async ({ page }) => {
  await page.goto('/#/train');
  await page.getByText('Attacks to aim for and watch out for').click();
  await page.getByRole('link', { name: /^The Fried Liver Attack/ }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Try it yourself' }).click();
  const play = async (san) => {
    await page.getByLabel('Type a move').fill(san);
    await page.getByRole('button', { name: 'Try', exact: true }).click();
  };
  await play('Nxf7');
  await expect(square(page, 'f7').locator('[data-piece="bK"]')).toHaveCount(1); // the king took the knight
  await play('Qf3+');
  await page.getByRole('button', { name: 'Next puzzle' }).click();
  await play('Na5'); // and now as Black
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('link', { name: /Next: Légal/ })).toBeVisible();
});

test('the coach still warns after a kept move was taken back', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  const blunder = async () => {
    await expect(page.getByRole('heading', { name: 'Your move' })).toBeVisible({ timeout: 15000 });
    await square(page, 'd1').click();
    await square(page, 'g4').click();
    await expect(page.getByRole('heading', { name: 'Careful with Qg4' })).toBeVisible({ timeout: 15000 });
  };
  // The queen on g4 can be taken by the bishop on c8.
  await page.goto('/#/play/rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR_w_KQkq_-_0_2_white');
  await page.getByRole('button', { name: 'Start the game' }).click();
  await blunder();
  await page.getByRole('button', { name: 'Play it anyway' }).click();
  await expect(page.getByText(/The bot played/)).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'Take back' }).click();
  await blunder();
});

test('stepping on while a pawn waits for its new piece does no harm', async ({ page }) => {
  const pgn = '[SetUp "1"]\n[FEN "7k/P7/6K1/8/8/8/8/8 w - - 0 1"]\n[Result "1-0"]\n\n1. a8=Q# 1-0';
  await page.goto(`/#/pgn/${encodeURIComponent(pgn)}`);
  await reviewed(page);
  await square(page, 'a7').click();
  await square(page, 'a8').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(square(page, 'a8').locator('[data-piece="wQ"]')).toHaveCount(1);
  await expect(page.getByText('Something went wrong')).toHaveCount(0);
});

test('a reviewed game can play by itself', async ({ page }) => {
  await page.goto(`/#/pgn/${encodeURIComponent('1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6')}`);
  await reviewed(page);
  const [play, pause] = ['Play the moves', 'Pause'].map((name) => page.getByRole('button', { name, exact: true }));
  await play.click();
  await expect(square(page, 'e5').locator('[data-piece="bP"]')).toBeVisible();
  await pause.click();
  await expect(play).toBeVisible();
  await page.waitForTimeout(1500); // longer than one move takes
  await expect(square(page, 'g1').locator('[data-piece="wN"]')).toBeVisible(); // the third move has not come

  await play.click();
  await page.keyboard.press('ArrowLeft'); // stepping by hand takes over
  await expect(play).toBeVisible();
  await play.click();
  await expect(square(page, 'f6').locator('[data-piece="bN"]')).toBeVisible({ timeout: 12000 });
  await expect(play).toBeVisible(); // it stopped at the end
  await play.click(); // and starts over
  await expect(page.getByRole('heading', { name: /^e4 / })).toBeVisible();
  await page.getByRole('button', { name: 'Summary', exact: true }).click(); // a page to read stays open
  await expect(play).toBeVisible();
});

test('a move, a capture, a check and a checkmate each have one sound of their own', async ({ page }) => {
  await page.addInitScript(() => {
    window.played = [];
    const { start } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...when) {
      window.played.push(this.buffer.length);
      return start.apply(this, when);
    };
  });
  const pgn = '1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0';
  await page.goto(`/#/pgn/${encodeURIComponent(pgn)}`);
  await reviewed(page);
  const played = () => page.evaluate(() => window.played);
  for (let ply = 1; ply <= 13; ply++) {
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => (await played()).length).toBe(ply);
  }
  const all = await played();
  const [move, capture, check, checkmate] = [all[0], all[8], all[10], all[12]];
  expect(new Set([move, capture, check, checkmate]).size).toBe(4);
  expect(all).toEqual([...Array(8).fill(move), capture, capture, check, move, checkmate]);
});

test('the browser runs only the site’s own code, and blocks nothing the pages need', async ({ page }) => {
  await page.addInitScript(() => {
    window.blocked = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      window.blocked.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
  await page.goto('/');
  for (const [route, title] of [
    ['openings', 'Learn an opening'],
    ['guide', 'Postgame user guide'],
  ]) {
    await page.goto(`/#/${route}`);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }
  await page.goto(`/#/pgn/${encodeURIComponent('1. e4 e5 2. Nf3')}`);
  await reviewed(page); // the engine runs
  await page.keyboard.press('ArrowRight'); // and a sound plays
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => window.blocked)).toEqual([]);

  const strange = await page.evaluate(async () => {
    const script = document.createElement('script');
    script.textContent = 'window.strange = true';
    document.head.append(script);
    const reached = await fetch('https://example.com/').then(
      () => true,
      () => false,
    );
    return [!!window.strange, reached];
  });
  expect(strange).toEqual([false, false]);
});

test('openings keep their pictures when a level or a search narrows them', async ({ page }) => {
  await page.goto('/#/openings');
  const cards = page.locator('.lessons > li');
  const pictured = cards.filter({ has: page.locator('.mini') });
  await choose(page, 'Level', 'Harder');
  await expect(cards.filter({ hasText: 'Easy to start' })).toHaveCount(0);
  await expect(pictured).toHaveCount(await cards.count());
  await choose(page, 'Level', 'Any level');
  await page.getByRole('searchbox', { name: 'Search openings' }).fill('fried liver');
  await expect(cards.first()).toContainText('Italian Game'); // and the other lessons that show the trap
  await expect(cards.filter({ hasText: 'London System' })).toHaveCount(0);
  await expect(pictured).toHaveCount(await cards.count());
});

test('coming back to an open app offers the new version', async ({ page }) => {
  const comeBack = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  const message = page.getByText('A new version is ready.');
  await page.goto('/#/openings');
  await expect(page.getByRole('heading', { name: 'Learn an opening' })).toBeVisible();
  const looked = page.waitForResponse((res) => new globalThis.URL(res.url()).pathname === '/');
  await comeBack();
  await (await looked).finished();
  await page.waitForTimeout(200);
  await expect(message).toHaveCount(0); // the same version
  const site = (url) => url.pathname === '/';
  await page.route(site, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace(/index-[\w-]+\.js/, 'index-newer.js') });
  });
  await comeBack();
  await expect(message).toBeVisible();
  await page.unroute(site);
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(message).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Learn an opening' })).toBeVisible();
});

test('Train reminds of a backup once there is progress to lose', async ({ page }) => {
  let kept = false; // whether the browser promises to keep the data
  await page.exposeFunction('isKept', () => kept);
  // On the prototype: Safari's engine now and then makes navigator.storage anew, without what was put on it.
  await page.addInitScript(() => (StorageManager.prototype.persisted = () => window.isKept()));
  await page.goto('/#/train');
  const reminder = page.getByText('Keep your progress safe.');
  await expect(page.getByRole('heading', { name: 'Train', exact: true })).toBeVisible();
  await expect(reminder).toHaveCount(0);
  await page.evaluate(
    () =>
      new Promise((done) => {
        indexedDB.open('postgame', 1).onsuccess = (e) => {
          const tx = e.target.result.transaction('kept', 'readwrite');
          tx.objectStore('kept').put(
            JSON.stringify(Object.fromEntries([...'abcdefghij'].map((id) => [id, 0]))),
            'puzzles',
          );
          tx.oncomplete = done;
        };
      }),
  );
  await page.reload();
  await expect(reminder).toBeVisible();
  kept = true;
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Train', exact: true })).toBeVisible();
  await expect(reminder).toHaveCount(0);
  kept = false;
  await page.reload();
  const file = page.waitForEvent('download');
  await page.locator('main').getByRole('button', { name: 'Save a backup' }).click();
  expect((await file).suggestedFilename()).toMatch(/^postgame-backup-.*\.json$/);
  await expect(page.getByText('Backup saved to your downloads.').filter({ visible: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Train', exact: true })).toBeVisible();
  await expect(reminder).toHaveCount(0);
});

test('a page file that a new version replaced is fetched again', async ({ page }) => {
  let fail = true;
  await page.goto('/#/');
  await page.route(/assets\/Openings-.*\.js/, (route) => {
    if (!fail) return route.continue();
    fail = false;
    return route.fulfill({ status: 404 });
  });
  await page.getByRole('link', { name: 'Openings', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Learn an opening' })).toBeVisible();
});

test('a review points to the attack that was played', async ({ page }) => {
  const pgn = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 *';
  await page.goto(`/#/pgn/${encodeURIComponent(pgn)}/black`);
  await reviewed(page);
  await page.getByRole('button', { name: 'Learn', exact: true }).click();
  await expect(page.getByText(/Move 5, Nxd5, is about the Fried Liver Attack/)).toBeVisible();
  await page.getByRole('link', { name: 'Learn to play it and to stop it' }).click();
  await expect(page.getByRole('heading', { name: 'The Fried Liver Attack' })).toBeVisible();
});

test('a whole game against a bot counts in your progress', async ({ page }) => {
  await page.goto('/#/play');
  await expect(page.getByRole('button', { name: 'Start the game' })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise((done) => {
        const moves =
          'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 f1e1 a7a6 c4b3 c5a7 h2h3 h7h6 b1d2 f8e8';
        const game = { level: 400, side: 'white', moves: moves.split(' '), resigned: true, coach: false };
        indexedDB.open('postgame', 1).onsuccess = (e) => {
          const tx = e.target.result.transaction('kept', 'readwrite');
          tx.objectStore('kept').put(JSON.stringify({ ...game, began: new Date().toISOString() }), 'play');
          tx.oncomplete = done;
        };
      }),
  );
  await page.reload();
  await page.getByRole('link', { name: 'Review this game' }).click();
  await reviewed(page);
  await page.getByRole('link', { name: 'Train', exact: true }).click();
  await expect(page.getByText(/1 game reviewed/)).toBeVisible();
});

test('a review stays as tall as the board, and its tabs hold the rest', async ({ page }) => {
  const pgn = '1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0';
  await page.setViewportSize({ width: 1240, height: 800 });
  await page.goto(`/#/pgn/${encodeURIComponent(pgn)}/black`);
  await reviewed(page);
  const height = (part) => page.locator(`main.review ${part}`).evaluate((e) => Math.round(e.offsetHeight));
  const tab = (name) => page.getByRole('button', { name, exact: true }).click();
  expect(await height('.panel')).toBe(await height('.boardcol'));
  await tab('Learn');
  await expect(page.getByText('A sacrifice that works')).toBeVisible();
  await tab('Moves');
  await page.keyboard.press('ArrowRight'); // the arrows keep the list open
  await expect(page.locator('.moves [aria-current]')).toContainText('e4');
  await page.locator('.moves').getByRole('button', { name: 'Bxd1' }).click(); // a click explains the move
  await expect(page.getByRole('heading', { name: /Bxd1 is a/ })).toBeVisible();
  await page.getByRole('button', { name: /^Better / }).click();
  await expect(page.getByText(/could continue/)).toBeVisible();
  await expect(square(page, 'd1').locator('[data-piece="wQ"]')).toHaveCount(1); // the board shows the better move
  expect(await height('.panel')).toBe(await height('.boardcol'));
  await page.getByRole('button', { name: /^Played / }).click();
  await expect(square(page, 'd1').locator('[data-piece="bB"]')).toHaveCount(1);
  await page.keyboard.press('End');
  const [edge, end] = await page.locator('.strip').evaluate((e) => {
    const right = (x) => x.getBoundingClientRect().right;
    return [right(e), right(e.querySelector('[aria-current]'))];
  });
  expect(end).toBeLessThan(edge - 1); // the last move is not cut off
  await page.locator('.strip').getByRole('button', { name: 'Bxd1' }).click();
  await tab('Summary'); // also from the middle of the game
  await expect(page.getByText('Your review is ready')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('heading', { name: /^\W*Nxe5 is/ })).toBeVisible();
  expect(await height('.panel')).toBe(await height('.boardcol'));
  await more(page);
  await expect(page.getByRole('button', { name: 'Explore from here' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Explore from here' })).toBeHidden();
});

test('the meaning of a word opens beside the word', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel(/new to chess/).check();
  await page.goto(`/#/pgn/${encodeURIComponent('1. e4 e5 2. Nf3 Nc6 *')}/3`);
  const word = page.locator('.term').first();
  await expect(word).toBeVisible({ timeout: 35000 });
  const next = page.locator('.line .san').first(); // a picture instead of the piece's name
  await expect(next.locator('svg')).toBeVisible();
  await expect(next).toHaveText(/^\s*(to|takes on) [a-h][1-8]/);
  for (const width of [1240, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await word.click();
    const box = await page.locator('.meaning:popover-open').boundingBox();
    const at = await word.boundingBox();
    const gap = Math.max(box.y - (at.y + at.height), at.y - (box.y + box.height));
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(20);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
  }
});

test('a dropdown works with the keys, and inside Settings', async ({ page }) => {
  await page.goto('/#/play');
  const side = page.getByRole('combobox', { name: 'You play' });
  await side.focus();
  await page.keyboard.press('ArrowDown'); // opens at the current choice
  await expect(page.getByRole('option')).toHaveText(['White', 'Black', 'Surprise me']);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(dropdown(page, 'You play')).toHaveText(/Black$/);
  await expect(page.getByRole('option')).toHaveCount(0);
  await page.getByRole('button', { name: 'Settings' }).click();
  await choose(page, 'Theme', 'Dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await dropdown(page, 'Theme').click();
  await page.keyboard.press('Escape'); // closes the list only, then Settings
  await expect(page.getByRole('option')).toHaveCount(0);
  await expect(page.locator('#settings')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings')).toBeHidden();
});

test('the game list shows a period, or the days between two dates', async ({ page, context }) => {
  const now = new Date();
  const [y, m, d] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const at = (id, ...day) => ({
    ...GAME,
    url: URL + id,
    end_time: new Date(...day, 0, 1) / 1000,
    black: { ...GAME.black, username: `Foe${id}` },
  });
  // Today, yesterday, and the 10th and 20th of the month before last, each in its own month's archive.
  const games = [at(1, y, m, d), at(2, y, m, d - 1), at(3, y, m - 2, 20), at(4, y, m - 2, 10)];
  const asked = [];
  const inMonth = (g) => new Date(g.end_time * 1000).toLocaleDateString('sv').slice(0, 7).replace('-', '/');
  await context.route('https://api.chess.com/**', (route) => {
    const url = route.request().url();
    if (url.endsWith('/archives')) return route.fulfill({ json: { archives: [2, 1, 0].map((n) => `x/${month(n)}`) } });
    asked.push(url.split('/').slice(-2).join('/'));
    return route.fulfill({ json: { games: games.filter((g) => inMonth(g) === asked.at(-1)).reverse() } });
  });
  await page.goto('/');
  await page.getByLabel('Chess.com username').fill('Ann');
  await page.getByRole('button', { name: 'Find games' }).click();
  const foes = page.locator('.games .foe > span');
  const opener = page.getByRole('button', { name: /^Period/ });
  const period = async (name) => {
    await opener.click();
    await page.getByRole('button', { name, exact: true }).click();
    await expect(opener).toHaveText(name);
  };
  await expect(opener).toHaveText('Today so far');
  await expect(foes).toHaveText([/Foe1/]);
  await period('Yesterday');
  await expect(foes).toHaveText([/Foe2/]);

  const days = page.locator('.react-datepicker__day:not(.react-datepicker__day--outside-month)');
  const day = (n) => days.getByText(String(n), { exact: true }).click();
  await opener.click();
  const old = new Date(y, m - 2).toLocaleDateString('en', { month: 'long', year: 'numeric' });
  while (!(await page.locator('.calhead').getByText(old).isVisible()))
    // yesterday may be in the month before
    await page.getByRole('button', { name: 'Previous month' }).click();
  await day(1);
  await day(15); // the calendar closes by itself
  await expect(days).toHaveCount(0);
  await expect(foes).toHaveText([/Foe4/]);
  await opener.focus();
  await page.keyboard.press('Enter');
  await day(10);
  await day(25);
  await expect(foes).toHaveText([/Foe3/, /Foe4/]);
  await opener.click(); // half a choice is dropped for a period with a name
  await day(22);
  await page.getByRole('button', { name: 'Yesterday', exact: true }).click();
  await expect(opener).toHaveText('Yesterday');
  await expect(foes).toHaveText([/Foe2/]);
  await opener.click(); // one day only, then away: nothing there, and the newest month is one press away
  await page.getByRole('button', { name: 'Previous month' }).click();
  await day(15);
  await page.keyboard.press('Escape');
  await expect(foes).toHaveCount(0);
  await page.getByRole('button', { name: /^Show / }).click();
  await expect(foes.first()).toHaveText(/Foe1/);
  await expect(page.getByText('Loading more games…')).toHaveCount(0);
  const before = asked.length;
  await period('Yesterday');
  await expect(foes).toHaveText([/Foe2/]);
  expect(asked.length).toBe(before); // a loaded month is not asked for again
  await page.setViewportSize({ width: 340, height: 700 });
  await opener.click();
  const box = await page.locator('.react-datepicker').boundingBox();
  expect(Math.min(box.x, box.y)).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(340); // fits on a small phone
});

test('the game list sums up the period, and its cards and buttons work', async ({ page, context }) => {
  const game = (id, side, won) => {
    const me = { username: 'Ann', rating: 1500, result: won ? 'win' : 'resigned' };
    const foe = { username: `Foe${id}`, rating: 1500, result: won ? 'resigned' : 'win' };
    const [white, black] = side === 'white' ? [me, foe] : [foe, me];
    return { ...GAME, url: URL + id, white, black };
  };
  const games = [game(1, 'white', true), game(2, 'black', false), game(3, 'black', true)]; // the newest is last
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({ json: route.request().url().endsWith('/archives') ? { archives: [`x/${month()}`] } : { games } }),
  );
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  const glance = page.locator('.glance');
  await expect(glance.locator('.score')).toHaveText('2 won, 1 lost');
  await expect(glance.locator('.run')).toHaveText('WLW');
  await expect(glance.locator('.colourrow')).toHaveText([/White.*1\/1/, /Black.*1\/2/]);
  const parts = glance.locator('.colourrow').nth(1).locator('[data-tip]');
  await parts.last().hover();
  await expect(glance.locator('.tallybar').first()).toHaveCSS('overflow', 'visible'); // or the tooltip is cut off
  await expect.poll(() => parts.last().evaluate((el) => getComputedStyle(el, '::after').content)).toBe('"1 loss"');
  expect(await parts.evaluateAll((all) => all.map((el) => el.dataset.tip))).toEqual(['1 win', '1 loss']);
  await expect(page.getByRole('heading', { name: /^Today, .* 3 games$/ })).toBeVisible();

  const foes = page.locator('.games .foe');
  const preview = page.locator('.preview');
  await expect(preview).toContainText('against Foe3'); // the newest, until another is picked
  await page.getByRole('button', { name: /vs Foe1/ }).click();
  await expect(preview).toContainText('against Foe1');
  await expect(preview).toContainText('Final position, after 2 moves');
  await page.emulateMedia({ reducedMotion: 'reduce' }); // the loader must not stay on the board
  for (const part of ['::before', '::after'])
    expect(await preview.locator('.board').evaluate((el, p) => getComputedStyle(el, p).opacity, part)).toBe('0');
  await expect(preview.locator('[data-square="c6"] [data-piece="bN"]')).toBeVisible();
  await expect(preview.getByRole('link', { name: 'Open on Chess.com' })).toHaveAttribute('href', `${URL}1`);
  await page.getByRole('button', { name: 'Lost 1' }).click();
  await expect(foes).toHaveText([/Foe2/]);
  await expect(glance.locator('.score')).toHaveText('2 won, 1 lost'); // still about every game
  await page.getByRole('button', { name: 'White 0' }).click(); // no losses as White
  await expect(page.getByRole('heading', { name: 'No lost games as White today' })).toBeVisible();
  await page.getByRole('button', { name: 'Show all games' }).click();
  await expect(foes).toHaveCount(3);
  await page.getByRole('button', { name: 'White 1' }).click();
  await page.getByRole('button', { name: 'All 1' }).click();
  await expect(foes).toHaveText([/Foe1/]);
  await page.getByRole('button', { name: 'Both 3' }).click();
  await page.setViewportSize({ width: 390, height: 844 }); // a dropdown instead of the buttons
  await expect(page.getByRole('button', { name: 'Lost 1' })).toBeHidden();
  await choose(page, 'Result', 'Won');
  await expect(foes).toHaveText([/Foe3/, /Foe1/]);
  await choose(page, 'Colour', 'Black');
  await expect(foes).toHaveText([/Foe3/]);

  await expect(preview).toBeHidden(); // no room: a game opens right away
  await page.getByRole('button', { name: /vs Foe3/ }).click();
  await expect(page).toHaveURL(/1113$/);
  await page.goBack();
});

test('the game list can show one speed', async ({ page, context }) => {
  const games = ['rapid', 'blitz', 'rapid'].map((time_class, i) => ({ ...GAME, time_class, url: `${URL}${i}` }));
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({ json: route.request().url().endsWith('/archives') ? { archives: [`x/${month()}`] } : { games } }),
  );
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  const rows = page.locator('.games li');
  await expect(rows).toHaveCount(3);
  await choose(page, 'Game speed', 'Rapid');
  await expect(rows).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Won 2' })).toBeVisible(); // the counts follow
  await expect(page.locator('.glance .score')).toHaveText('2 won, 0 lost'); // and so does the summary
  await choose(page, 'Game speed', 'Bullet');
  await expect(page.getByRole('heading', { name: 'No bullet games today' })).toBeVisible();
  await page.getByRole('button', { name: 'Show all games' }).click();
  await expect(rows).toHaveCount(3);
});

test('the game list scrolls beside the preview, and its end brings more games', async ({ page, context }) => {
  const games = Array.from({ length: 50 }, (_, i) => ({ ...GAME, url: `${URL}${i}` }));
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({ json: route.request().url().endsWith('/archives') ? { archives: [`x/${month()}`] } : { games } }),
  );
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  const rows = page.locator('.games li');
  await expect(rows).toHaveCount(20);
  const [list, preview] = [page.locator('.list'), page.locator('.preview')];
  expect((await list.boundingBox()).height).toBeCloseTo((await preview.boundingBox()).height, 0);
  for (const count of [40, 50]) {
    await list.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    if (count === 40) await expect(list.getByText('Loading more games…')).toBeVisible();
    await expect(rows).toHaveCount(count);
  }
  const spare = () =>
    document.documentElement.scrollHeight - scrollY - document.querySelector('footer').getBoundingClientRect().bottom;
  expect(await page.evaluate(spare)).toBeLessThan(100); // the page ends at its footer
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(rows).toHaveCount(20);
  await page.getByRole('button', { name: 'Show more (30 left)' }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Show more (30 left)' }).click();
  await expect(rows).toHaveCount(40);
});

test('the placeholders have the shape of the page that follows', async ({ page, context }) => {
  let answer;
  const held = new Promise((done) => (answer = done));
  await context.route('https://api.chess.com/**', async (route) => {
    await held;
    await route.fallback();
  });
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ann’s games' })).toBeVisible();
  await expect(page.getByText('Loading games…')).toBeAttached();
  const places = () =>
    page.evaluate(() =>
      ['.listhead', '.glance', '.browse', '.preview'].flatMap((name) => {
        const { top, height } = document.querySelector(`.home ${name}`).getBoundingClientRect();
        return [top, height];
      }),
    );
  const before = await places();
  answer();
  await expect(page.getByRole('button', { name: /vs Bob/ })).toBeVisible();
  await expect(page.locator('.ghosts')).toHaveCount(0);
  const after = await places();
  for (const [i, place] of before.entries()) expect(Math.abs(place - after[i])).toBeLessThan(4);
});

test('another player without games today is one step from games, or from your own', async ({ page, context }) => {
  const then = new Date(new Date().getFullYear() - 1, 4, 10);
  const old = { ...GAME, end_time: then / 1000, white: { ...GAME.white, username: 'Zoe' } };
  await context.route('**/player/zoe/**', (route) =>
    route.fulfill({
      json: route.request().url().endsWith('/archives')
        ? { archives: [`x/${then.getFullYear()}/05`] }
        : { games: [old] },
    }),
  );
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: /vs Bob/ })).toBeVisible();
  await expect(page.locator('.other')).toHaveCount(0);
  await page.getByRole('button', { name: 'Another player' }).click();
  await page.getByLabel('Chess.com username').fill('Zoe');
  await page.getByRole('button', { name: 'Find games' }).click();
  await expect(page.locator('.other')).toContainText('Your practice stays with Ann.');
  await expect(page.getByRole('heading', { name: 'No games today' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'All 0' })).toHaveCount(0); // nothing to filter
  await page.getByRole('button', { name: `Show May ${then.getFullYear()}` }).click();
  await expect(page.getByRole('button', { name: /vs Bob/ })).toBeVisible();
  await page.getByRole('button', { name: 'Back to Ann' }).click();
  await expect(page.getByRole('heading', { name: 'Ann’s games' })).toBeVisible();
  await expect(page.locator('.other')).toHaveCount(0);
});

test('a mistyped player leaves the period and the filters as they were', async ({ page, context }) => {
  await context.route('**/player/nobody/**', (route) => route.fulfill({ status: 404, json: {} }));
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: /vs Bob/ })).toBeVisible();
  const period = page.getByRole('button', { name: /^Period/ });
  await period.click();
  await page.getByRole('button', { name: 'This year' }).click();
  await page.getByRole('button', { name: /^Won/ }).first().click();
  await page.getByRole('button', { name: 'Another player' }).click();
  await page.getByLabel('Chess.com username').fill('nobody');
  await page.getByRole('button', { name: 'Find games' }).click();
  await expect(page.locator('.flash')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ann’s games' })).toBeVisible();
  await expect(period).toContainText('This year');
  await expect(page.getByRole('group', { name: 'Result' }).getByRole('button', { pressed: true })).toContainText('Won');
});

test('a sync after a month ends brings the last games of that month too', async ({ page, context }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 1, 12));
  const game = (foe, month, day) => ({
    ...GAME,
    url: `${URL}${month}${day}`,
    end_time: new Date(2026, month - 1, day, 12) / 1000,
    black: { ...GAME.black, username: foe },
  });
  const months = { '2026/11': [game('Early', 11, 20)] };
  await context.route('**/player/ann/**', (route) => {
    const url = route.request().url();
    return route.fulfill({
      json: url.endsWith('/archives')
        ? { archives: Object.keys(months).map((m) => `x/${m}`) }
        : { games: months[url.slice(-7)] },
    });
  });
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await page.getByRole('button', { name: /^Period/ }).click();
  await page.getByRole('button', { name: 'This year' }).click();
  await expect(page.getByRole('button', { name: /vs Early/ })).toBeVisible();
  months['2026/11'].push(game('Late', 11, 30));
  months['2026/12'] = [game('New', 12, 1)];
  await page.getByRole('button', { name: 'Sync games' }).click();
  for (const foe of ['New', 'Late', 'Early'])
    await expect(page.getByRole('button', { name: `vs ${foe}` })).toBeVisible();
});

test('the period already chosen can be chosen again after a first day', async ({ page }) => {
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  const period = page.getByRole('button', { name: /^Period/ });
  await period.click();
  await page.locator('.react-datepicker__day--today').click();
  await expect(period).toContainText('…');
  await page.getByRole('button', { name: 'Today so far', exact: true }).last().click();
  await expect(period).toContainText('Today so far');
});

test('days chosen by hand get the name of the period they match', async ({ page, context }) => {
  await context.route('https://api.chess.com/**/archives', (route) =>
    route.fulfill({ json: { archives: ['x/2026/12'] } }),
  );
  await page.clock.setFixedTime(new Date(2026, 11, 17, 12)); // a Thursday
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  const period = page.getByRole('button', { name: /^Period/ });
  const day = (n) =>
    page
      .locator('.react-datepicker__day:not(.react-datepicker__day--outside-month)')
      .getByText(String(n), { exact: true })
      .click();
  for (const [from, to, name] of [
    [16, 16, 'Yesterday'],
    [14, 17, 'This week'],
    [1, 31, 'This month'],
    [2, 17, '2 Dec 2026 – 17 Dec 2026'],
    [17, 17, 'Today so far'],
    [17, 17, 'Today so far'], // already chosen
  ]) {
    await period.click();
    await day(from);
    await day(to);
    await expect(period).toHaveText(name);
  }
  await period.click(); // and that name is the one marked beside the calendar
  await expect(page.locator('.react-datepicker').getByRole('button', { name: 'Today so far' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('the list is where you left it after a review and a visit to another page', async ({ page, context }) => {
  const many = Array.from({ length: 20 }, (_, i) => ({
    ...GAME,
    url: `${URL}${i}`,
    end_time: GAME.end_time - i,
    black: { ...GAME.black, username: `Foe${i}` },
  }));
  await context.route('https://api.chess.com/**', (route) =>
    route.fulfill({
      json: route.request().url().endsWith('/archives') ? { archives: [`x/${month()}`] } : { games: many },
    }),
  );
  await page.setViewportSize({ width: 390, height: 700 }); // a phone, where the whole page scrolls
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await page.getByRole('button', { name: 'vs Foe15' }).scrollIntoViewIfNeeded();
  const place = await page.evaluate(() => window.scrollY);
  expect(place).toBeGreaterThan(300);
  await page.getByRole('button', { name: 'vs Foe15' }).click();
  await reviewed(page);
  await page.getByRole('link', { name: 'Train', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Train', exact: true })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 60));
  await page.goBack();
  await reviewed(page);
  await page.getByRole('link', { name: 'Games', exact: true }).click();
  await expect(page.getByRole('button', { name: 'vs Foe15' })).toBeVisible();
  await expect.poll(() => page.evaluate((y) => Math.abs(window.scrollY - y), place)).toBeLessThan(5);
});

test('taking back a move clears the message of a bot that could not answer', async ({ page, context }) => {
  await context.route('**/engine/**', (route) => route.abort());
  await page.goto('/#/play');
  await page.getByRole('button', { name: 'Start the game' }).click();
  await square(page, 'e2').click();
  await square(page, 'e4').click();
  const again = page.getByRole('button', { name: 'Try again' });
  await expect(again).toBeVisible();
  await page.getByRole('button', { name: 'Take back' }).click();
  await expect(square(page, 'e2').locator('[data-piece]')).toBeVisible();
  await expect(again).toHaveCount(0);
});

test('the way back from a lesson leads to its place in the list', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/#/train');
  const lesson = page.locator('a[href="#/train/fork"]');
  await lesson.scrollIntoViewIfNeeded();
  const place = await page.evaluate(() => window.scrollY);
  expect(place).toBeGreaterThan(300);
  await lesson.click();
  await page.getByRole('link', { name: 'Back to Train' }).click();
  await expect(lesson).toBeVisible();
  await expect.poll(() => page.evaluate((y) => Math.abs(window.scrollY - y), place)).toBeLessThan(5);
});

test('a typed promotion without a piece says what is missing', async ({ page }) => {
  await page.goto('/#/analysis/7k/P7/8/8/8/8/8/K7_w_-_-_0_1');
  const box = page.getByRole('textbox', { name: 'Type a move for White' });
  const said = () => box.evaluate((input) => input.validationMessage);
  await box.fill('a7a8');
  await box.press('Enter');
  expect(await said()).toBe('Add the piece the pawn becomes, such as a8=Q.');
  await box.fill('a7a6');
  await box.press('Enter');
  expect(await said()).toContain('not a legal move');
});

test('a safe pawn move is written in small letters', async ({ page }) => {
  const drill = JSON.parse(readFileSync('src/content/safe.json'));
  const at = drill.findIndex(([fen, uci, , safe]) => safe && /^[a-h]\d$/.test(new Chess(fen).move(uci).san));
  const { san } = new Chess(drill[at][0]).move(drill[at][1]);
  await page.goto('/#/train/safe');
  await expect(page.getByRole('button', { name: 'It is safe' })).toBeVisible();
  await page.evaluate(
    (saved) =>
      new Promise((resolve) => {
        indexedDB.open('postgame').onsuccess = ({ target: { result: db } }) => {
          const tx = db.transaction('kept', 'readwrite');
          tx.objectStore('kept').put(saved, 'puzzles');
          tx.oncomplete = resolve;
        };
      }),
    JSON.stringify({ _safe: at }),
  );
  await page.reload();
  await page.getByRole('button', { name: 'It is safe' }).click();
  await expect(page.locator('.coach')).toContainText(`${san} is a good move here.`);
});

test('the choice of a new piece fits a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#/analysis/7k/P7/8/8/8/8/8/K7_w_-_-_0_1');
  await square(page, 'a7').click();
  await square(page, 'a8').click();
  const pieces = page.getByRole('dialog').locator('.brushes');
  await expect(pieces).toBeVisible();
  expect(await pieces.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});

for (const [name, address, file, username] of [
  ['the openings', '#/openings', 'Openings'],
  ['an opening', '#/openings/italian-game', 'Openings'],
  ['the bots', '#/play', 'Play'],
  ['the analysis', '#/analysis', 'Analysis'],
  ['the recap', '#/recap', 'Recaps', 'Ann'],
  ['the recap without a player', '#/recap', 'Recaps'],
  ['the stats', '#/stats', 'Stats', 'Ann'],
  ['the stats without a player', '#/stats', 'Stats'],
  ['the guide', '#/guide', 'Guide'],
  ['the puzzles', '#/train/puzzles', 'Puzzles'],
  ['a puzzle', '#/train/puzzles-fork', 'Puzzles'],
  ['the puzzle of the day', '#/train/puzzles-daily', 'Puzzles'],
  ['a timed game', '#/train/rush', 'Timed'],
  ['a review', `#/pgn/${encodeURIComponent('1. e4 e5 2. Nf3 Nc6 1-0')}`, 'Review'],
])
  for (const width of [1240, 390])
    test(`the placeholder of ${name} has the shape of the page at ${width}px`, async ({ page, context }) => {
      let answer;
      const held = new Promise((done) => (answer = done));
      await context.route(`**/assets/${file}-*.js`, async (route) => {
        await held;
        await route.continue();
      });
      if (username) await remember(page, { username });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/${address}`, { waitUntil: 'commit' });
      const ghost = page.locator('main.ghosts').last();
      await expect(ghost).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const places = () =>
        page.evaluate(() =>
          ['h1:not(.unseen)', '.lead', '.boardrow, .boardcol > .board', '.lessons a, .bots label'].map((part) =>
            [...document.querySelectorAll('main')]
              .flatMap((main) => [...main.querySelectorAll(part)])
              .find((el) => el.offsetHeight)
              ?.getBoundingClientRect()
              .top.toFixed(),
          ),
        );
      const before = await places();
      expect(before.some(Boolean)).toBe(true);
      answer();
      await expect(page.locator('main.ghosts')).toHaveCount(0);
      const after = await places();
      for (const [i, top] of after.entries()) if (top) expect(Math.abs(top - before[i])).toBeLessThan(12);
    });

test('a message is at the top right for five seconds, or longer while the pointer is on it', async ({
  page,
  context,
}) => {
  await context.route('**/player/nobody/**', (route) => route.fulfill({ status: 404, json: {} }));
  await page.clock.install();
  await page.goto('/');
  await page.clock.pauseAt(Date.now() + 60000); // from here time only passes with runFor
  const flash = page.locator('.flash');
  const search = async () => {
    await page.getByLabel('Chess.com username').fill('nobody');
    await page.getByRole('button', { name: 'Find games' }).click();
    await expect(flash).toContainText('no player with that username');
  };
  const faded = async () => {
    await expect(flash).toHaveCSS('opacity', '0');
    await page.clock.runFor(400);
    await expect(flash).toHaveCount(0);
  };
  for (const width of [1240, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await search();
    const { x, y, width: wide } = await flash.boundingBox();
    const menu = await page.locator('header.top').boundingBox();
    expect(Math.round(await page.evaluate(() => document.documentElement.clientWidth)) - Math.round(x + wide)).toBe(16);
    expect(x).toBeGreaterThanOrEqual(16);
    expect(y).toBeGreaterThanOrEqual(menu.height);
    expect(y).toBeLessThan(menu.height + 36);
    await page.clock.runFor(4500);
    await expect(flash).toBeVisible();
    await page.clock.runFor(600);
    await faded();
  }
  await search();
  await flash.hover();
  await page.clock.runFor(20000);
  await expect(flash).toBeVisible();
  await page.mouse.move(0, 700);
  await page.clock.runFor(5100);
  await faded();
  await search();
  await page.getByRole('button', { name: 'Close this message' }).click();
  await page.mouse.move(0, 700); // leaving it must not bring it back
  await faded();
});

test('the summary of a review explains its bars and ratings where you point', async ({ page }) => {
  await page.goto(
    `/#/pgn/${encodeURIComponent('[White "Ann"]\n[Black "Bob"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1')}`,
  );
  await reviewed(page);
  const overview = page.locator('.overview');
  const tip = (el) => el.evaluate((node) => getComputedStyle(node, '::after').content);
  await expect(overview.locator('.parts')).toHaveCount(2);
  for (const width of [1240, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const el of await overview.locator('[data-tip]').all()) {
      await el.hover();
      expect(await tip(el)).toBe(JSON.stringify(await el.getAttribute('data-tip')));
      const [left, right] = await el.evaluate((node) => {
        const at = getComputedStyle(node, '::after');
        const { x } = node.getBoundingClientRect();
        const card = node.closest('.overview').getBoundingClientRect();
        const start = x + parseFloat(at.left);
        const size = node.offsetWidth - parseFloat(at.left) - parseFloat(at.right);
        return [start - card.x, card.right - start - size];
      });
      expect(left).toBeGreaterThan(-16);
      expect(right).toBeGreaterThan(-16);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await expect(overview.locator('.counts li').filter({ hasText: 'Best' })).toHaveAttribute('data-tip', /first choice/);
});

test('long moves in words stay inside their cards in beginner mode', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('settings', JSON.stringify({ simple: true })));
  await page.goto(`/#/pgn/${encodeURIComponent('1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Bxf7+ Ke7 *')}`);
  await reviewed(page);
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowLeft');
  const moves = page.locator('.versus .san');
  await expect(moves.first()).toHaveAccessibleName('bishop takes on f7 (check)');
  await expect(moves.last()).toHaveAccessibleName('queen takes on f7 (checkmate)');
  for (const width of [1240, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const move of await moves.all()) {
      const room = await move.evaluate((el) => {
        const card = el.closest('button').getBoundingClientRect();
        return card.right - Math.max(...[...el.getClientRects()].map((r) => r.right));
      });
      expect(room).toBeGreaterThan(8);
      const lines = await move.evaluate((el) => {
        const text = el.lastChild;
        const word = document.createRange();
        word.setStart(text, text.data.indexOf('('));
        word.setEnd(text, text.data.length);
        return word.getClientRects().length;
      });
      expect(lines).toBe(1); // "(checkmate)" is not cut in two
    }
  }
});

test('the recap of a year: a story on the picture, and a page with every year', async ({ page, context }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 2, 12));
  const pgn = '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0';
  const games = [2025, 2026, 2026].map((y, i) => ({
    ...GAME,
    pgn,
    url: URL + i,
    end_time: new Date(y, 5, i + 1, 12) / 1000,
  }));
  await context.route('https://api.chess.com/**', (route) => {
    const url = route.request().url();
    if (url.endsWith('/archives'))
      return route.fulfill({ json: { archives: ['x/2025/06', 'x/2026/06', 'x/2027/01'] } });
    const year = /games\/(\d{4})/.exec(url)?.[1];
    if (year)
      return route.fulfill({
        json: { games: games.filter((g) => new Date(g.end_time * 1000).getFullYear() === +year) },
      });
    return route.fulfill({ json: {} });
  });
  await remember(page, { username: 'Ann', site: 'chesscom' });
  await page.goto('/');
  const ring = page.locator('.avatar.story');
  const story = page.locator('.storybox');
  await ring.click();
  await page.keyboard.press('ArrowRight'); // while it loads: nothing to go to yet, and it stays open
  await expect(story.getByText('Ann, this was')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(story.getByRole('heading', { name: '2', exact: true })).toBeVisible(); // games this year
  await story.getByRole('button', { name: 'Previous' }).click();
  await expect(story.getByText('Ann, this was')).toBeVisible();
  await story.getByRole('button', { name: 'Close' }).click();
  await expect(story).toHaveCount(0);
  await expect(ring).toHaveClass(/seen/);
  await ring.click();
  await expect(story.getByText('Ann, this was')).toBeVisible();
  await page.evaluate(() => (location.hash = '#/guide')); // as the links in the story do
  await expect(story).toHaveCount(0);
  await page.goBack();
  await expect(ring).toBeVisible();
  await expect(story).toHaveCount(0);

  await page.getByRole('link', { name: 'Recap' }).click();
  await expect(page.locator('.recaps').getByText('You captured')).toBeVisible();
  await expect(page.locator('.years button')).toHaveText(['2026', '2025']); // 2027 opens on its 1 December
  await page.getByRole('button', { name: '2025' }).click();
  await expect(page.getByRole('heading', { name: 'your 2025' }).first()).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('outside the holidays the picture is no story', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 11, 12));
  await remember(page, { username: 'Ann', site: 'chesscom' });
  await page.goto('/');
  await expect(page.locator('.avatar')).toBeVisible();
  await expect(page.locator('.avatar.story')).toHaveCount(0);
});

test('a first year has no recap before 1 December', async ({ page }) => {
  await page.clock.setFixedTime(new Date(+month().slice(0, 4), 5, 15, 12)); // the one game is from this year
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Recap' }).click();
  await expect(page.getByText('Your first recap opens on 1 December.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Watch as a story' })).toHaveCount(0);
});

test('the recap opens the share menu of a device, or offers apps where there is none', async ({ page }) => {
  await page.clock.setFixedTime(new Date(+month().slice(0, 4), 11, 15, 12)); // the one game is from this year
  await page.addInitScript(() => {
    navigator.canShare = () => !window.noMenu;
    navigator.share = async ({ files }) => {
      window.shared = files[0].type; // the message goes first while the picture is drawn
    };
  });
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Recap' }).click();
  const share = page.getByRole('button', { name: 'Share as a picture' });
  await share.click();
  await expect.poll(() => page.evaluate(() => window.shared)).toBe('image/png');
  await page.evaluate(() => {
    window.noMenu = true;
  });
  const saved = page.waitForEvent('download');
  await share.click();
  expect((await saved).suggestedFilename()).toMatch(/^my-\d{4}-in-chess\.png$/);
  await expect(page.getByText(/^Picture (copied and )?saved/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
    'href',
    /wa\.me\/\?text=My%20\d{4}%20in%20chess/,
  );
});

test('a recap goes on after a refusal, and is kept for the next visit', async ({ page, context }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 5, 12));
  const asked = [];
  let refusing = true;
  await context.route('https://api.chess.com/**', (route) => {
    const url = route.request().url();
    if (url.endsWith('/archives')) return route.fulfill({ json: { archives: ['x/2026/05', 'x/2026/06'] } });
    const m = /games\/(.*)$/.exec(url)?.[1];
    if (!m) return route.fulfill({ json: {} });
    asked.push(m);
    if (m === '2026/05' && refusing) return route.fulfill({ status: 429 });
    return route.fulfill({ json: { games: [{ ...GAME, url: URL + m, end_time: new Date(`${m}/10`) / 1000 }] } });
  });
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Recap' }).click();
  const again = page.getByRole('button', { name: 'Try again' });
  await expect(again).toBeVisible({ timeout: 20000 }); // after two more tries by itself
  refusing = false;
  await again.click();
  const ready = page.getByRole('heading', { name: 'your 2026' }).first();
  await expect(ready).toBeVisible();
  expect(asked).toEqual(['2026/06', '2026/05', '2026/05', '2026/05', '2026/05']); // June only once
  await page.reload();
  await page.getByRole('link', { name: 'Recap' }).click();
  await expect(ready).toBeVisible();
  expect(asked).toHaveLength(5);
});

test('a recap waits for the newest months, and a saved one opens without the site', async ({ page, context }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 5, 12));
  const asked = [];
  let down = false;
  await context.route('https://api.chess.com/**', (route) => {
    const url = route.request().url();
    if (down) return route.abort();
    if (url.endsWith('/archives')) return route.fulfill({ json: { archives: ['x/2025/06', 'x/2026/06'] } });
    const m = /games\/(.*)$/.exec(url)?.[1];
    if (!m) return route.fulfill({ json: {} });
    asked.push(m);
    return route.fulfill({ json: { games: [{ ...GAME, url: URL + m, end_time: new Date(`${m}/10`) / 1000 }] } });
  });
  await remember(page, { username: 'Ann' });
  await page.goto('/#/recap');
  await expect(page.getByRole('heading', { name: 'your 2026' }).first()).toBeVisible();
  down = true;
  const before = asked.length;
  await page.reload();
  await expect(page.getByRole('heading', { name: 'your 2026' }).first()).toBeVisible();
  await page.getByRole('button', { name: '2025' }).click(); // never made, and its months may have changed
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  expect(asked).toHaveLength(before);
});

const savedMonths = () =>
  new Promise((resolve) => {
    const ask = indexedDB.open('postgame-months', 1);
    ask.onsuccess = () => {
      const count = ask.result.transaction('months').objectStore('months').count();
      count.onsuccess = () => {
        ask.result.close();
        resolve(count.result);
      };
    };
  });
test('a finished month is asked for once, also after a reload', async ({ page, context }) => {
  await page.clock.setFixedTime(new Date(2026, 6, 15, 12));
  const asked = [];
  await context.route('https://api.chess.com/**', (route) => {
    const url = route.request().url();
    if (url.endsWith('/archives')) return route.fulfill({ json: { archives: ['x/2025/06', 'x/2025/07'] } });
    const m = /games\/(.*)$/.exec(url)?.[1];
    if (!m) return route.fulfill({ json: {} });
    asked.push(m);
    return route.fulfill({ json: { games: [{ ...GAME, url: URL + m, end_time: new Date(`${m}/10`) / 1000 }] } });
  });
  await remember(page, { username: 'Ann' });
  for (const visit of ['first', 'second']) {
    await page.goto(`/?${visit}#/recap`);
    await expect(page.getByRole('heading', { name: 'your 2025' }).first()).toBeVisible();
    await page.getByRole('link', { name: 'Games' }).click();
    await expect(page.getByRole('heading', { name: 'Ann’s games' })).toBeVisible();
    await expect.poll(() => page.evaluate(savedMonths)).toBe(2);
  }
  expect(asked.toSorted()).toEqual(['2025/06', '2025/07']);
});

test('a recap with many games has the year before, the endings and the chess type', async ({ page, context }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 5, 12));
  const long =
    '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 d6 6. c3 a6 7. a4 h6 8. h3 O-O 9. Re1 Re8 10. Nbd2 Be6 1-0';
  await context.route('https://api.chess.com/**', (route) => {
    const url = route.request().url();
    if (url.endsWith('/archives')) return route.fulfill({ json: { archives: ['x/2025/06', 'x/2026/06'] } });
    const m = /games\/(.*)$/.exec(url)?.[1];
    if (!m) return route.fulfill({ json: {} });
    const games = [...Array(m.startsWith('2025') ? 12 : 24).keys()].map((i) => ({
      ...GAME,
      pgn: long,
      url: `${URL}${m}${i}`,
      end_time: new Date(`${m}/${i + 1} 21:00`) / 1000,
    }));
    return route.fulfill({ json: { games } });
  });
  await remember(page, { username: 'Ann' });
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/#/recap');
  const recap = page.locator('.recaps');
  await expect(recap.getByText('You against last year’s you')).toBeVisible();
  await expect(recap.getByRole('row', { name: 'Games 12 24' })).toBeVisible();
  await expect(recap.getByText('Most of your games end')).toBeVisible();
  await expect(recap.getByRole('heading', { name: /^The evening / })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('the whole menu fits every screen', async ({ page }) => {
  await page.goto('/#/guide');
  const items = page.getByRole('navigation', { name: 'Main' }).locator('> a, > button');
  await expect(items).toHaveCount(8);
  for (const width of [1240, 860, 700, 640, 540, 440, 390, 375, 366, 360, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const boxes = await items.evaluateAll((all) =>
      all.map((el) => el.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })),
    );
    for (const [i, a] of boxes.entries()) {
      expect(a.left).toBeGreaterThanOrEqual(0);
      expect(a.right).toBeLessThanOrEqual(width);
      for (const b of boxes.slice(i + 1))
        expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
    }
  }
});

// Ann's 30 blitz games and 12 rapid games of the last days, half of them won.
const played = [...Array(42).keys()]
  .map((i) => {
    const won = i % 2 === 0;
    return {
      ...GAME,
      url: `https://www.chess.com/game/live/${500 + i}`,
      time_class: i < 30 ? 'blitz' : 'rapid',
      end_time: Date.now() / 1000 - i * 3600,
      pgn: `[ECOUrl "https://www.chess.com/openings/Italian-Game"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 ${won ? 'Qg5 4. Nxg5 a6 5. a3' : 'Bc5 4. Bxf7+ Kxf7 5. a3 a6'} ${won ? '1-0' : '0-1'}`,
      white: { username: 'Ann', rating: 1530 - i, result: won ? 'win' : 'resigned' },
      black: { username: `Foe${i}`, rating: 1400 + i * 5, result: won ? 'resigned' : 'win' },
    };
  })
  .reverse(); // Chess.com sends the oldest first
const showPlayed = (context) =>
  context.route('https://api.chess.com/**', (route) => {
    const url = route.request().url();
    const newest = url.endsWith(month());
    return route.fulfill({
      json: url.endsWith('/archives') ? { archives: [`x/${month()}`] } : { games: newest ? played : [] },
    });
  });

test('the stats show how strong a player is and where games turn', async ({ page, context }) => {
  await showPlayed(context);
  await remember(page, { username: 'Ann' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Stats' }).click();
  await expect(page.getByRole('heading', { name: /^29 points up since/ })).toBeVisible();
  await expect(page.getByText('Your best win. Won against Foe28 (1540)')).toBeVisible();
  await expect(page.locator('.boards li')).toContainText(['50%']);

  // Another game by keyboard, and its review.
  await page.getByRole('slider', { name: 'Choose a game' }).press('End');
  await expect(page.locator('.chosengame')).toContainText('Won against Foe0 (1400)');
  const [ring, chart] = await Promise.all(['.chosen', '.everygame svg'].map((x) => page.locator(x).boundingBox()));
  expect(ring.x + ring.width / 2 - chart.x).toBeCloseTo(chart.width * (29.5 / 30), 0); // the last of 30 games
  await expect(page.getByRole('link', { name: 'Review this game' })).toHaveAttribute('href', /#\/game\/Ann\/.*\/500$/);

  await choose(page, 'Game speed', 'Rapid');
  await expect(page.getByText('Rapid rating')).toBeVisible();

  // The choice stays when the other page opens.
  await page.getByRole('link', { name: 'Turning points' }).click();
  await expect(page).toHaveURL(/#\/stats\/turning$/);
  await expect(
    page.getByText('In your 6 losses you were behind 6 times, level 0 times and ahead 0 times'),
  ).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Ahead at move 15 and won: 6. Behind at move 15 and lost: 6' }),
  ).toBeVisible();
  for (const address of ['#/stats', '#/stats/turning']) {
    await page.goto(`/${address}`);
    for (const width of [1240, 800, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  }
  await choose(page, 'Your colour', 'Black');
  await expect(page.getByText('No games of this kind in the last 90 days.')).toBeVisible();
});

test('stats that could not be read can be tried again', async ({ page, context }) => {
  await showPlayed(context);
  await context.route('**/games/archives', (route) => route.fulfill({ status: 500, json: {} }));
  await remember(page, { username: 'Ann' });
  await page.goto('/#/stats');
  await expect(page.getByText('Your games could not be read.')).toBeVisible();
  await context.unroute('**/games/archives');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Blitz rating')).toBeVisible();
});

test('the live site counts visits by page name only, and a copy of it counts nothing', async ({
  page,
  context,
  baseURL,
}) => {
  const counted = [];
  await context.route('https://postgame.goatcounter.com/**', (route) => {
    counted.push(route.request().url());
    return route.fulfill({ status: 200 });
  });
  await page.goto('/#/openings');
  await expect(page.getByRole('heading', { name: 'Learn an opening' })).toBeVisible();
  expect(counted).toEqual([]);

  // The built app, at the address of the live site. Without the headers: the test server refuses another site's name.
  const live = 'https://kolosidis.github.io/postgame/';
  await context.route(`${live}**`, async (route) =>
    route.fulfill({
      response: await route.fetch({ url: route.request().url().replace(live, `${baseURL}/`), headers: {} }),
    }),
  );
  const pages = () => counted.map((url) => new globalThis.URL(url).searchParams.get('p'));
  await page.goto(`${live}#/game/Ann/${month()}/111`, { referer: 'https://www.example.com/member/Ann' });
  await expect.poll(pages).toEqual(['/review']);
  await page.getByRole('link', { name: 'Openings' }).click();
  await expect.poll(pages).toEqual(['/review', '/openings']);
  await page.getByRole('link', { name: 'Italian Game' }).first().click();
  await page.getByRole('link', { name: 'Games', exact: true }).click();
  await expect.poll(pages).toEqual(['/review', '/openings', '/games']);
  expect(new globalThis.URL(counted[0]).searchParams.get('r')).toBe('https://www.example.com');
  expect(counted.join()).not.toMatch(/Ann|111|italian/i);
});
