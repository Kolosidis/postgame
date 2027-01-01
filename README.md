# Postgame

**Live site: https://kolosidis.github.io/postgame/**

Free chess game review. Enter a Chess.com or Lichess username, pick a game, and get move ratings, better moves and the reasons behind them. It is a static site: no server, no accounts, no API keys. Stockfish runs in the visitor's browser.

Visitors can also solve puzzles, follow a daily plan, play bots of any rating, practise their mistakes, explore any position, find patterns across recent games, and share a link to a position. Reviews and settings stay in their browser. The site can be installed as an app and opens offline.

See [GUIDE.md](GUIDE.md) for how to use every feature, with pictures.

    npm install
    npm run dev      # develop
    npm test         # check the analysis logic
    npm run test:ui  # check the pages in a browser (needs Chrome)
    npm run test:browsers  # the same in Firefox and Safari's engine (first: npx playwright install firefox webkit)
    npm run lint     # check the code for mistakes and formatting
    npm run format   # fix the formatting
    npm run build    # output in dist/
    npm run screenshots  # after a build: retake the pictures in GUIDE.md (needs Chrome)

## Publish

- **GitHub Pages:** push to a `main` branch on GitHub, then set Settings → Pages → Source to "GitHub Actions". `.github/workflows/deploy.yml` does the rest.
- **Netlify, Vercel, Cloudflare Pages:** build command `npm run build`, output folder `dist`.

If you replace the engine files or icons, change `CACHE` in `src/sw.js` so returning visitors get the new ones.

## Puzzles

`src/content/puzzles.json` and `src/content/safe.json` are made by `scripts/puzzles.js` from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0). The script says how to run it.

## Legends

`src/recap/habits.json` is made by `scripts/legends.js` from the game collections of [PGN Mentor](https://www.pgnmentor.com/files.html) and ordinary games from Lichess. The portraits in `src/assets/legends` come from Wikimedia Commons, cropped and made black and white. Their authors and licences are in `src/recap/legends.js`, and the app names the photographers at the end of its guide.

## Tests

`.github/workflows/test.yml` runs all tests on pull requests, and every Monday in the newest Chrome. GitHub emails you if one fails. It pauses the weekly run after 60 days without a commit; you can switch it on again on the Actions tab.

## Licence

Copyright © 2026 Stefanos Kolosidis. If you reuse the code, keep this notice and share your version under the same licence, with its source.

GPL-3.0-or-later, because the site ships [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2) (unmodified, in `public/engine`). If you publish the site, keep the source available and the footer link in place. The extra chess pieces have their own free licences, listed in [src/assets/pieces/README.md](src/assets/pieces/README.md). The styles build on [Pico](https://picocss.com) ([MIT](public/licences/pico.txt)), the font is [Figtree](https://github.com/erikdkennedy/figtree) ([OFL](public/licences/figtree.txt)) and the icons are [Lucide](https://lucide.dev) (ISC). The move sounds are mixed from [Kenney](https://kenney.nl)'s Impact Sounds (CC0). Not affiliated with Chess.com or Lichess.
