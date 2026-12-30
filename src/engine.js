import { makeScore, parseInfo, terminalEval } from './analysis.js';
import { choose, OPPONENTS } from './opponent.js';

const WORKER = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`;
const START_MS = 60000; // most time to start, once downloaded

// The engine never says that its .wasm file failed to load. So that file is fetched here first, which
// reports a failure at once and leaves it in the browser's cache for every worker.
let ready;
const download = () =>
  (ready ??= (async () => {
    try {
      const res = await fetch(WORKER.replace(/js$/, 'wasm'));
      if (!res.ok) throw new Error(res.status);
      await res.arrayBuffer();
    } catch {
      ready = null; // so the next try downloads again
      throw new Error('The chess engine could not be loaded. Check your connection and try again.');
    }
  })());
// Search depth and most milliseconds per position, so slow phones still finish. Measured against a
// 14-second search on 28 real positions: same best move 64% of the time for normal, 89% for deep.
// `quick` is for the coach during a game: enough to see a lost piece.
const LEVELS = { quick: [12, 800], normal: [16, 3000], deep: [22, 8000] };

function startEngine(level = 'normal', [depth, ms] = LEVELS[level], count = 2) {
  const worker = new Worker(WORKER);
  let onLine = () => {};
  worker.onmessage = (e) => onLine(String(e.data));
  const failed = new Promise((_, reject) => {
    worker.onerror = () => reject(new Error('The chess engine could not start in this browser.'));
  });
  const run = (commands, isDone, onInfo) =>
    Promise.race([
      failed,
      new Promise((resolve) => {
        onLine = (line) => (isDone(line) ? resolve() : onInfo?.(line));
        commands.forEach((c) => worker.postMessage(c));
      }),
    ]);

  return {
    init: () =>
      Promise.race([
        run(['uci', `setoption name MultiPV value ${count}`, 'isready'], (l) => l === 'readyok'),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('The chess engine could not start in this browser.')), START_MS),
        ),
      ]),
    stop: () => worker.terminate(),
    async evaluate(fen) {
      const turn = fen.split(' ')[1];
      const lines = [];
      // ucinewgame clears engine memory, so a game gets the same review every time.
      await run(
        ['ucinewgame', `position fen ${fen}`, `go depth ${depth} movetime ${ms}`],
        (l) => l.startsWith('bestmove'),
        (l) => {
          const info = parseInfo(l);
          if (info) lines[info.multipv - 1] = { score: makeScore(info, turn), pv: info.pv.slice(0, 10) };
        },
      );
      if (!lines[0]) throw new Error('The engine returned no result for a position.');
      return { score: lines[0].score, lines };
    },
  };
}

// One-off evaluation, for a move the player tries out.
export async function evaluatePosition(chess, signal, level) {
  const over = terminalEval(chess);
  if (over) return over;
  await download();
  signal?.throwIfAborted();
  const engine = startEngine(level);
  signal?.addEventListener('abort', engine.stop);
  try {
    await engine.init();
    return await engine.evaluate(chess.fen());
  } finally {
    engine.stop();
  }
}

// The computer's move in a game, as UCI. Weaker opponents look less far and pick poor moves more often.
export async function opponentMove(chess, id, signal) {
  const { depth, spread } = OPPONENTS.find((o) => o.id === id);
  await download();
  signal.throwIfAborted();
  const engine = startEngine('normal', [depth, 1500], spread ? 50 : 1);
  signal.addEventListener('abort', engine.stop);
  try {
    await engine.init();
    return choose((await engine.evaluate(chess.fen())).lines, chess.turn(), spread);
  } finally {
    engine.stop();
  }
}

// Evaluates the position before every move plus the final one, spread over a few workers.
export async function analyseGame(chess, onProgress, signal, level) {
  await download();
  signal.throwIfAborted();
  const moves = chess.history({ verbose: true });
  const fens = [...moves.map((m) => m.before), chess.fen()];
  const evals = new Array(fens.length);
  evals[moves.length] = terminalEval(chess) ?? undefined;
  const todo = fens.map((_, i) => i).filter((i) => !evals[i]);
  const total = todo.length;
  let done = 0;

  const size = Math.min(4, total, Math.max(1, Math.floor((navigator.hardwareConcurrency || 2) / 2)));
  const engines = Array.from({ length: size }, () => startEngine(level));
  const stop = () => engines.forEach((e) => e.stop());
  signal.addEventListener('abort', stop);
  try {
    await Promise.all(
      engines.map(async (engine) => {
        await engine.init();
        while (todo.length) {
          const i = todo.shift();
          evals[i] = await engine.evaluate(fens[i]);
          if (!signal.aborted) onProgress(++done / total);
        }
      }),
    );
  } finally {
    stop();
  }
  if (level === 'deep') evals[0].deep = true; // saved with the review
  return evals;
}
