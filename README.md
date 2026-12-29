# Postgame

Free chess game review. Enter a Chess.com username, pick a game, and get move ratings, better moves and the reasons behind them. It is a static site: no server, no accounts, no API keys. Stockfish runs in the visitor's browser.

    npm install
    npm run dev      # develop
    npm test         # check the analysis logic
    npm run build    # output in dist/

## Publish

- **GitHub Pages:** push to a `main` branch on GitHub, then set Settings → Pages → Source to "GitHub Actions". `.github/workflows/deploy.yml` does the rest.
- **Netlify, Vercel, Cloudflare Pages:** build command `npm run build`, output folder `dist`.

## Licence

GPL-3.0-or-later, because the site ships [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2) (unmodified, in `public/engine`). If you publish the site, keep the source available and the footer link in place. Not affiliated with Chess.com.
