// Everything worth keeping, as one file: practice, progress, learned lessons, username and settings.
// Reviews stay out: they are large, and the engine can make them again.
import { Chess } from 'chess.js';
import { toMove } from '../chess/analysis.js';
import { BASICS } from '../content/basics.js';
import { download } from './download.js';
import { DEFAULTS, settings } from './settings.js';
import { storage } from './storage.js';
import { readObject, save } from './store.js';
import { dayOf } from './periods.js';
import { queensOf, today } from './train.js';

const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const read = (key) => {
  const x = readObject(key);
  return isObject(x) ? x : {};
};
const texts = (...all) => all.every((t) => typeof t === 'string');
const isRoute = (r) => texts(r) && r.startsWith('#/');

// A file can be damaged or edited by hand, so only entries the pages can show get in.
const VALID = {
  cards(c) {
    const [line] = c.before.lines;
    new Chess(c.move.before).move(c.move.san); // both throw when the position or move is impossible
    new Chess(c.move.before).move(toMove(line.pv[0]));
    return (
      texts(c.user, c.best.san, ...c.best.reasons) &&
      'wb'.includes(c.move.color) &&
      isRoute(c.route) &&
      (!c.idea || BASICS.some((b) => b.id === c.idea)) &&
      [c.before.score.win, c.loss, c.streak, c.due].every(Number.isFinite)
    );
  },
  log: (g) =>
    texts(g.user, g.date, g.foe, g.result) &&
    isRoute(g.route) &&
    Number.isFinite(g.accuracy) &&
    Number.isFinite(g.serious) &&
    (g.like == null || Number.isFinite(g.like)),
  trained: (x) => x === true,
  lessons: Number.isInteger,
  puzzles: Number.isInteger,
  levels: Number.isInteger,
  best: Number.isInteger,
  plan: (x, id) => ['streak', 'last', 'queens'].includes(id) && Number.isInteger(x) && x >= 0,
};
// When both sides have an entry, the one with more practice behind it stays.
const BETTER = {
  cards: (a, b) => (a.learned ? Infinity : a.due) >= (b.learned ? Infinity : b.due),
  log: (a, b) => !!a.like && !b.like, // reviewed again since the backup
  lessons: (a, b) => a >= b,
  best: (a, b) => a >= b,
  puzzles: (a, b) => a === 0 || b !== 0,
  // An older part of the same streak would count its last days, and their queen, twice.
  plan: (a, b, id, mine, theirs) =>
    id === 'queens' ? a >= b : mine.last > theirs.last && mine.streak >= theirs.streak,
};

export const makeBackup = () =>
  JSON.stringify({
    app: 'postgame',
    username: storage.getItem('username') ?? '',
    site: storage.getItem('site') ?? '',
    settings: settings(),
    ...Object.fromEntries(Object.keys(VALID).map((key) => [key, read(key)])),
  });

export function downloadBackup() {
  download(new Blob([makeBackup()], { type: 'application/json' }), `postgame-backup-${dayOf(new Date())}.json`);
  putOffBackup();
}

// A reminder comes once there is something to lose, and again a month after the last backup or "Not now".
const ENOUGH = 10; // positions, reviewed games and puzzles together
const AGAIN = 30; // days
export const putOffBackup = () => save('backup', String(today()));
export const backupDue = () =>
  today() - Number(storage.getItem('backup')) >= AGAIN &&
  ['cards', 'log', 'puzzles'].reduce((n, key) => n + Object.keys(read(key)).length, 0) >= ENOUGH;

// Adds a backup to what this browser already has. Throws a readable error if it can't.
export async function restoreBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    /* handled below */
  }
  if (!isObject(data) || data.app !== 'postgame') throw new Error('That file is not a Postgame backup.');
  let ok = true;
  for (const [key, valid] of Object.entries(VALID)) {
    const mine = read(key);
    const theirs = isObject(data[key]) ? data[key] : {};
    if (key === 'plan') for (const p of [mine, theirs]) p.queens = queensOf(p);
    const all = { ...mine };
    for (const [id, x] of Object.entries(theirs)) {
      try {
        if (!valid(x, id)) continue;
      } catch {
        continue;
      }
      if (!Object.hasOwn(all, id) || !BETTER[key]?.(mine[id], x, id, mine, theirs)) all[id] = x;
    }
    ok = (await save(key, JSON.stringify(all))) && ok;
  }
  if (/^[\w-]{1,50}$/.test(data.username)) {
    ok = (await save('username', data.username)) && ok;
    ok = (await save('site', data.site === 'lichess' ? 'lichess' : 'chesscom')) && ok;
  }
  const known = Object.entries(isObject(data.settings) ? data.settings : {}).filter(
    ([k, v]) => Object.hasOwn(DEFAULTS, k) && typeof v === typeof DEFAULTS[k],
  );
  ok = (await save('settings', JSON.stringify({ ...settings(), ...Object.fromEntries(known) }))) && ok;
  if (!ok) throw new Error('This browser has no room to save the backup, or blocks saving.');
}
