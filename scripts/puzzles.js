// Makes src/content/puzzles.json and src/content/safe.json from the free (CC0) puzzle set at https://database.lichess.org
//   curl -r 0-12000000 https://database.lichess.org/lichess_db_puzzle.csv.zst | zstd -dc > puzzles.csv
//   node scripts/puzzles.js puzzles.csv
// The start of the file is a fair sample: puzzles are sorted by a random id.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';
import { parseInfo } from '../src/chess/analysis.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
// Our topic: Lichess's themes. The first topic that fits gets the puzzle, so rare ones come first.
const TOPICS = {
  'back-rank': ['backRankMate'],
  skewer: ['skewer'],
  trapped: ['trappedPiece'],
  discovery: ['discoveredAttack', 'discoveredCheck'],
  pin: ['pin'],
  mate: ['mateIn1'],
  mate2: ['mateIn2'],
  hanging: ['hangingPiece'],
  fork: ['fork'],
};
const PER_TOPIC = 300;
const [LOW, HIGH] = [500, 1700];
const PER_STEP = Math.ceil(PER_TOPIC / ((HIGH - LOW) / 100)); // the same number for every 100 rating points
const DRILL = 150; // safe moves, and as many unsafe ones
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 };

const toMove = (u) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
// Material won by the side to move over a line of moves.
function swing(fen, line) {
  const chess = new Chess(fen);
  const me = chess.turn();
  let sum = 0;
  for (const u of line) {
    const m = chess.move(toMove(u));
    sum += (m.color === me ? 1 : -1) * ((VALUE[m.captured] ?? 0) + (m.promotion ? VALUE[m.promotion] - 1 : 0));
  }
  return sum;
}

const rows = readFileSync(process.argv[2], 'utf8')
  .split('\n')
  .slice(1)
  .map((l) => l.split(','))
  .filter((r) => r.length > 8)
  .map(([id, fen, moves, rating, deviation, popularity, plays, themes]) => ({
    id,
    fen,
    moves: moves.split(' '),
    rating: +rating,
    deviation: +deviation,
    popularity: +popularity,
    plays: +plays,
    themes: themes.split(' '),
  }))
  .filter(
    (p) =>
      p.rating >= LOW &&
      p.rating < HIGH &&
      p.deviation <= 90 &&
      p.popularity >= 85 &&
      p.plays >= 500 &&
      p.moves.length <= 6,
  );

const topics = Object.fromEntries(Object.keys(TOPICS).map((t) => [t, []]));
const filled = {};
const used = new Set();
for (const p of rows) {
  const topic = Object.keys(TOPICS).find((t) => TOPICS[t].some((x) => p.themes.includes(x)));
  const step = `${topic}${Math.floor(p.rating / 100)}`;
  if (!topic || (filled[step] ?? 0) >= PER_STEP) continue;
  filled[step] = (filled[step] ?? 0) + 1;
  used.add(p.id);
  topics[topic].push([p.id, p.rating, p.fen, p.moves.join(' ')]);
}
for (const list of Object.values(topics)) list.sort((a, b) => a[1] - b[1]);
const lines = (list) => `[\n${list.map((x) => JSON.stringify(x)).join(',\n')}\n]`;
writeFileSync(
  here('../src/content/puzzles.json'),
  `{\n${Object.entries(topics)
    .map(([t, list]) => `"${t}": ${lines(list)}`)
    .join(',\n')}\n}\n`,
);
console.log(
  Object.entries(topics)
    .map(([t, l]) => `${t} ${l.length}`)
    .join(', '),
);

// ---------- "Is this move safe?": [fen, move, what follows, 1 if safe] ----------

// Node only runs the engine as a .cjs file, with its .wasm beside it.
const dir = mkdtempSync(join(tmpdir(), 'postgame-'));
for (const [from, to] of [
  ['js', 'cjs'],
  ['wasm', 'wasm'],
])
  copyFileSync(here(`../public/engine/stockfish-19-lite-single.${from}`), join(dir, `sf.${to}`));
function startEngine() {
  const engine = spawn(process.execPath, [join(dir, 'sf.cjs')]);
  let onLine = () => {};
  createInterface({ input: engine.stdout }).on('line', (l) => onLine(l));
  const ask = (commands, end) =>
    new Promise((done) => {
      const out = [];
      onLine = (l) => {
        out.push(l);
        if (l.startsWith(end)) done(out);
      };
      engine.stdin.write(`${commands.join('\n')}\n`);
    });
  return {
    stop: () => engine.kill(),
    // The best three moves, in centipawns for the side to move. Null if a mate can be forced.
    async best(fen) {
      const out = await ask(['setoption name MultiPV value 3', `position fen ${fen}`, 'go depth 11'], 'bestmove');
      const found = [];
      for (const i of out.map(parseInfo)) if (i) found[i.multipv - 1] = i;
      return found.length && found.every((i) => i?.cp !== undefined) ? found : null;
    },
  };
}

const drill = [];
const count = (safe) => drill.filter((d) => d[3] === safe).length;
const todo = rows.filter((r) => !used.has(r.id) && r.rating < 1300);
const isBlunder = (p) => swing(p.fen, p.moves) <= -3 && !p.themes.some((t) => t.startsWith('mate'));
async function work(engine) {
  while (todo.length && drill.length < 2 * DRILL) {
    const p = todo.shift();
    const safe = count(1) <= count(0) ? 1 : 0;
    if (!safe && !isBlunder(p)) continue;
    const found = await engine.best(p.fen);
    if (!found || Math.abs(found[0].cp) > 300) continue; // a normal position, not already decided
    if (!safe) {
      drill.push([p.fen, p.moves[0], p.moves.slice(1).join(' '), 0]);
      continue;
    } // the blunder that the puzzle punishes
    // Any of the engine's choices that is about as good as the first and loses nothing.
    const fine = found.filter(
      (i) => found[0].cp - i.cp <= 40 && i.pv.length > 3 && [2, 4].every((n) => swing(p.fen, i.pv.slice(0, n)) >= 0),
    );
    if (fine.length) drill.push([p.fen, fine.at(-1).pv[0], fine.at(-1).pv.slice(1, 4).join(' '), 1]);
  }
  engine.stop();
}
await Promise.all([1, 2, 3, 4].map(() => work(startEngine())));
rmSync(dir, { recursive: true });
const mixed = ([fen]) => createHash('md5').update(fen).digest('hex'); // an order that gives no answer away
drill.sort((a, b) => mixed(a).localeCompare(mixed(b)));
writeFileSync(here('../src/content/safe.json'), `${lines(drill)}\n`);
console.log(`safe ${count(1)}, unsafe ${count(0)}`);
