// The moving parts of the review page: analysing the game, solving a mistake again, and trying other moves.
import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { explain, isOver, legalMove, reviewGame } from '../chess/analysis.js';
import { analyseGame, evaluatePosition } from '../chess/engine.js';
import { isSolved, judge } from '../chess/judge.js';
import { loadReview, saveReview } from '../lib/store.js';

// The engine's results for every position of the game: saved ones at once, else worked out now.
export function useAnalysis(chess, id, count, startDeep) {
  const [evals, setEvals] = useState(() => loadReview(id, count));
  const [deep, setDeep] = useState(startDeep); // how the next analysis runs
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0); // goes up to run a failed analysis again

  useEffect(() => {
    if (evals) return;
    const ctl = new AbortController();
    analyseGame(chess, setProgress, ctl.signal, deep ? 'deep' : 'normal')
      .then((r) => {
        if (ctl.signal.aborted) return;
        saveReview(id, r);
        setEvals(r);
      })
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [chess, id, evals, deep, tries]);

  const restart = () => {
    setError('');
    setProgress(0);
  };
  return {
    evals,
    deep,
    progress,
    error,
    again: () => {
      restart();
      setTries(tries + 1);
    },
    deepen: () => {
      restart();
      setDeep(true);
      setEvals(null);
    },
    // The normal review is still saved while a deep one runs, so stopping brings it straight back.
    stopDeep: () => {
      restart();
      setDeep(false);
      setEvals(loadReview(id, count));
    },
  };
}

// Solving one of the game's mistakes again. `retry` is { i, status, san?, fen?, flash? } for moves[i], or null.
export function useRetry(moves, evals, items) {
  const [retry, setRetry] = useState(null);
  const i = retry?.i;
  const target = retry && moves[i];
  const best = useMemo(() => (i === undefined ? null : explain(moves, evals, items, i).best), [i, moves, evals, items]);

  function attempt(uci) {
    const m = legalMove(target.before, uci);
    if (!m) return false;
    const pending = { i, status: 'checking', san: '', fen: m.after };
    setRetry(pending);
    // Ignore the verdict if the player has moved on in the meantime.
    const settle = (result) => setRetry((r) => (r === pending ? { i, ...result } : r));
    judge(target, evals[i], uci).then(
      (r) => settle({ ...r, flash: { to: m.to, good: isSolved(r) } }),
      (e) => settle({ status: 'error', message: e.message }),
    );
    return true;
  }
  return { retry, target, best, attempt, ask: (n) => setRetry({ i: n, status: 'ask' }), stop: () => setRetry(null) };
}

// Trying moves freely from the position after `ply` moves. `trail` holds the player's own moves, or is null.
export function useTrail(moves, evals, ply) {
  const [trail, setTrail] = useState(null);
  const [extra, setExtra] = useState({}); // engine results for positions outside the game, by FEN
  const [error, setError] = useState('');

  const move = moves[ply - 1];
  const base = move ? move.after : moves[0].before;
  const known = (fen) => (fen === base ? evals?.[ply] : extra[fen]);
  const last = trail?.at(-1);
  const here = last?.after ?? base;
  const missing = trail && [here, last?.before].find((fen) => fen && !known(fen));
  useEffect(() => {
    setError(''); // also when the player goes back to a position that is known
    if (!missing) return;
    const ctl = new AbortController();
    evaluatePosition(new Chess(missing), ctl.signal)
      .then((r) => !ctl.signal.aborted && setExtra((x) => ({ ...x, [missing]: r })))
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [missing]);

  // The last tried move, judged exactly like a game move (with the move before it for context).
  const verdict = useMemo(() => {
    if (!last || !known(last.before) || !known(last.after)) return null;
    const before = trail.at(-2) ?? move;
    const beforeEval = trail.length > 1 ? known(before.before) : ply > 0 ? evals[ply - 1] : null;
    const list = beforeEval ? [before, last] : [last];
    const scores = [...(beforeEval ? [beforeEval] : []), known(last.before), known(last.after)];
    const { items } = reviewGame(list, scores);
    return { item: items.at(-1), notes: explain(list, scores, items, list.length - 1) };
  }, [trail, extra, evals, ply]);

  return {
    trail,
    last,
    here,
    verdict,
    error,
    result: known(here),
    over: isOver(here, known(here)),
    open: () => setTrail([]),
    add: (m) => setTrail([...(trail ?? []), m]),
    undo: () => setTrail(trail.slice(0, -1)),
    close: () => setTrail(null),
  };
}
