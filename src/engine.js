import { Chess } from 'chess.js';
import { makeScore, parseInfo, terminalEval } from './analysis.js';

const WORKER = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`;
const DEPTH = 16;
const MAX_MS = 3000; // per position, so slow phones still finish

function startEngine() {
  const worker = new Worker(WORKER);
  let onLine = () => {};
  worker.onmessage = (e) => onLine(String(e.data));
  const failed = new Promise((_, reject) => {
    worker.onerror = () => reject(new Error('The chess engine could not start in this browser.'));
  });
  const run = (commands, isDone, onInfo) =>
    Promise.race([failed, new Promise((resolve) => {
      onLine = (line) => (isDone(line) ? resolve() : onInfo?.(line));
      commands.forEach((c) => worker.postMessage(c));
    })]);

  return {
    init: () => run(['uci', 'setoption name MultiPV value 2', 'isready'], (l) => l === 'readyok'),
    stop: () => worker.terminate(),
    async evaluate(fen) {
      const turn = fen.split(' ')[1];
      const lines = [];
      // ucinewgame clears engine memory, so a game gets the same review every time.
      await run(['ucinewgame', `position fen ${fen}`, `go depth ${DEPTH} movetime ${MAX_MS}`], (l) => l.startsWith('bestmove'), (l) => {
        const info = parseInfo(l);
        if (info) lines[info.multipv - 1] = { score: makeScore(info, turn), pv: info.pv.slice(0, 10) };
      });
      if (!lines[0]) throw new Error('The engine returned no result for a position.');
      return { score: lines[0].score, lines };
    },
  };
}

// One-off evaluation, for a move the player tries out.
export async function evaluatePosition(chess, signal) {
  const over = terminalEval(chess);
  if (over) return over;
  const engine = startEngine();
  signal?.addEventListener('abort', engine.stop);
  try {
    await engine.init();
    return await engine.evaluate(chess.fen());
  } finally {
    engine.stop();
  }
}

// Evaluates the position before every move plus the final one, spread over a few workers.
export async function analyseGame(chess, onProgress, signal) {
  const moves = chess.history({ verbose: true });
  const fens = [...moves.map((m) => m.before), chess.fen()];
  const evals = new Array(fens.length);
  evals[moves.length] = terminalEval(chess) ?? undefined;
  const todo = fens.map((_, i) => i).filter((i) => !evals[i]);
  const total = todo.length;
  let done = 0;

  const size = Math.min(4, total, Math.max(1, Math.floor((navigator.hardwareConcurrency || 2) / 2)));
  const engines = Array.from({ length: size }, startEngine);
  const stop = () => engines.forEach((e) => e.stop());
  signal.addEventListener('abort', stop);
  try {
    await Promise.all(engines.map(async (engine) => {
      await engine.init();
      while (todo.length) {
        const i = todo.shift();
        evals[i] = await engine.evaluate(fens[i]);
        if (!signal.aborted) onProgress(++done / total);
      }
    }));
  } finally {
    stop();
  }
  return evals;
}
