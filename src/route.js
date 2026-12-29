// Shareable addresses. Everything sits after the #, so nothing about a game is sent to the host.
//   #/game/<user>/<year>/<month>/<game id>/<move>     a Chess.com game, seen from that user's side
//   #/pgn/<encoded PGN>/<move>                        a pasted game
export function parseRoute(hash) {
  const g = /^#\/game\/([\w-]{1,50})\/(\d{4}\/\d{2})\/(\d{1,20})(?:\/(\d{1,4}))?$/.exec(hash);
  if (g) return { user: g[1], month: g[2], id: g[3], ply: +(g[4] ?? 0) };
  const p = /^#\/pgn\/([^/]+)(?:\/(\d{1,4}))?$/.exec(hash);
  if (!p) return null;
  try {
    return { pgn: decodeURIComponent(p[1]), ply: +(p[2] ?? 0) };
  } catch {
    return null;
  }
}

export const gameRoute = (user, game) => `#/game/${user}/${game.month}/${game.url.split('/').pop()}`;
export const pgnRoute = (pgn) => `#/pgn/${encodeURIComponent(pgn)}`;
