import { siteOf } from './sites.js';

// Shareable addresses. Everything sits after the #, so nothing about a game is sent to the host.
//   #/game/<user>/<year>/<month>/<game id>/<move>     a Chess.com game, seen from that user's side
//   #/lichess/<user>/<year>/<month>/<game id>/<move>  the same for a Lichess game
//   #/openings  and  #/openings/<lesson>             opening lessons
//   #/train  and  #/train/<lesson>                 practice, basics and endgames
//   #/recap                                       the years of the remembered player
//   #/stats  and  #/stats/turning                the strength and the turning points of the remembered player
//   #/play  and  #/play/<FEN with _ for spaces>     a game against a bot, or a new one from a position,
//                                                 with /<FEN>_<white or black>_<rating> to choose the side and the bot
//   #/guide  and  #/guide/<section>                 the user guide
//   #/analysis  and  #/analysis/<FEN with _ for spaces>   any position
//   #/pgn/<encoded PGN>/<move>                        a pasted game, or .../black/<move> from Black's side
export function parseRoute(hash) {
  const o = /^#\/openings(?:\/([a-z0-9-]{1,40}))?$/.exec(hash);
  if (o) return { openings: o[1] ?? '' };
  const t = /^#\/train(?:\/([a-z0-9-]{1,40}))?$/.exec(hash);
  if (t) return { train: t[1] ?? '' };
  const a = /^#\/analysis(?:\/([\w/-]{1,120}))?$/.exec(hash);
  if (a) return { analysis: (a[1] ?? '').replaceAll('_', ' ') };
  const u = /^#\/guide(?:\/([a-z0-9-]{1,60}))?$/.exec(hash);
  if (u) return { guide: u[1] ?? '' };
  const s = /^#\/stats(?:\/(turning))?$/.exec(hash);
  if (s) return { stats: s[1] ?? '' };
  if (hash === '#/recap') return { recap: '' };
  const c = /^#\/play(?:\/([\w/-]{1,120}))?$/.exec(hash);
  if (c) return { play: (c[1] ?? '').replaceAll('_', ' ') };
  const g = /^#\/game\/([\w-]{1,50})\/(\d{4}\/\d{2})\/(\d{1,20})(?:\/(\d{1,4}))?$/.exec(hash);
  if (g) return { user: g[1], month: g[2], id: g[3], ply: +(g[4] ?? 0) };
  const l = /^#\/lichess\/([\w-]{1,50})\/(\d{4}\/\d{2})\/(\w{8})(?:\/(\d{1,4}))?$/.exec(hash);
  if (l) return { site: 'lichess', user: l[1], month: l[2], id: l[3], ply: +(l[4] ?? 0) };
  const p = /^#\/pgn\/([^/]+)(\/black)?(?:\/(\d{1,4}))?$/.exec(hash);
  if (!p) return null;
  try {
    return { pgn: decodeURIComponent(p[1]), side: p[2] ? 'black' : 'white', ply: +(p[3] ?? 0) };
  } catch {
    return null;
  }
}

export const gameRoute = (user, game) =>
  `#/${siteOf(game.url) === 'lichess' ? 'lichess' : 'game'}/${user}/${game.month}/${game.url.split('/').pop()}`;
export const positionRoute = (fen) => `#/analysis/${fen.replaceAll(' ', '_')}`;
// `side` ('white' or 'black') and `rating` say who plays, and against how strong a bot.
export const playRoute = (fen, side, rating) =>
  `#/play/${[...fen.split(' '), side && (rating ? `${side}_${rating}` : side)].filter(Boolean).join('_')}`;
export const pgnRoute = (pgn, side) => `#/pgn/${encodeURIComponent(pgn)}${side === 'black' ? '/black' : ''}`;
