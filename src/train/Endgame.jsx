import { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { legalMove, terminalEval, toMove } from '../chess/analysis.js';
import { LessonHead } from '../components/Back.jsx';
import { ENDGAMES } from '../content/basics.js';
import Board from '../components/Board.jsx';
import { evaluatePosition } from '../chess/engine.js';
import { PlanNext } from './Plan.jsx';
import { MoveInput } from '../review/Retry.jsx';
import { playMove } from '../lib/sound.js';
import { useTitle } from '../lib/title.js';
import { finish } from '../lib/train.js';
import { plural } from '../lib/words.js';

const HOLD = 12; // moves to survive when the goal is a draw
const has = (fen, pieces) => [...fen.split(' ')[0]].some((c) => pieces.includes(c));

// An endgame against the engine, with a goal to reach.
export default function Endgame({ game }) {
  useTitle(game.name);
  const [line, setLine] = useState([]); // moves played, both sides
  const [state, setState] = useState('play'); // 'play', 'wait', 'won', 'lost' or 'error'
  const [why, setWhy] = useState('');
  const [hint, setHint] = useState(null);
  const ctl = useRef(null);
  useEffect(() => () => ctl.current?.abort(), []);
  // One question to the engine at a time, so a late hint never lands on a newer position.
  const begin = () => {
    ctl.current?.abort();
    return (ctl.current = new AbortController()).signal;
  };
  const color = game.fen.split(' ')[1];
  const last = line.at(-1);
  const fen = last?.after ?? game.fen;
  const mine = line.filter((m) => m.color === color).length;
  const win = (text) => {
    finish(game.id);
    setWhy(text);
    setState('won');
  };
  const lose = (text) => {
    setWhy(text);
    setState('lost');
  };

  // Has the game ended, or has the goal slipped away? Every goal is judged from White's winning chances.
  function verdict(m, score, played) {
    const chess = new Chess(m.after);
    if (chess.isCheckmate())
      return m.color === color ? win(`Checkmate in ${plural(played, 'move')}.`) : lose('That was checkmate.');
    if (game.goal === 'draw') {
      if (chess.isDraw() || !has(m.after, 'PQR')) win('The game is a draw. You saved it.');
      else if (score.win > 80)
        lose('Now White wins. Stay in front of the pawn, and keep one square between the kings.');
      else if (played >= HOLD) win(`You held on for ${HOLD} moves. White cannot make progress.`);
      else return false;
      return true;
    }
    if (chess.isStalemate())
      return lose('Stalemate: Black has no move but is not in check, so it is a draw. Always leave the king a square.');
    if (chess.isDraw() || !has(m.after, 'PQR')) return lose('Now it is a draw: there is not enough left to win.');
    if (game.goal === 'promote' && m.promotion)
      return score.win > 80
        ? win('The pawn became a queen. From here you know how to win.')
        : lose('The new queen can be taken.');
    if (game.goal === 'promote' && score.win < 80) return lose('That lets the win go. Black can now stop the pawn.');
    return false;
  }

  async function onMove(uci) {
    const m = state === 'play' && legalMove(fen, uci);
    if (!m) return false;
    playMove(m.san);
    const now = [...line, m];
    setLine(now);
    setHint(null);
    setState('wait');
    const signal = begin();
    try {
      const chess = new Chess(m.after);
      const [r] = await Promise.all([evaluatePosition(chess, signal), new Promise((done) => setTimeout(done, 500))]);
      if (signal.aborted) return;
      if (verdict(m, r.score, mine + 1) !== false) return;
      const reply = chess.move(toMove(r.lines[0].pv[0]));
      playMove(reply.san);
      setLine([...now, reply]);
      const over = terminalEval(chess);
      if (verdict(reply, over?.score ?? r.score, mine + 1) === false) setState('play');
    } catch (e) {
      if (!signal.aborted) {
        setWhy(e.message);
        setState('error');
      }
    }
  }
  // Takes back the player's last move, and the reply if there was one.
  function undo() {
    ctl.current?.abort();
    setLine(
      line.slice(
        0,
        line.findLastIndex((m) => m.color === color),
      ),
    );
    setHint(null);
    setState('play');
  }
  function restart() {
    ctl.current?.abort();
    setLine([]);
    setHint(null);
    setState('play');
  }
  async function help() {
    const signal = begin();
    try {
      const r = await evaluatePosition(new Chess(fen), signal);
      if (!signal.aborted) setHint(r.lines[0].pv[0]);
    } catch (e) {
      if (!signal.aborted) {
        setWhy(e.message);
        setState('error');
      }
    }
  }
  const following = ENDGAMES[ENDGAMES.indexOf(game) + 1];
  const goal = {
    mate: 'Give checkmate.',
    promote: 'Turn the pawn into a queen.',
    draw: `Do not let the pawn through. Hold for ${HOLD} moves.`,
  }[game.goal];
  return (
    <main className="review lesson">
      <LessonHead>{game.name}</LessonHead>
      <section className="boardcol">
        <Board
          id="endgame"
          fen={fen}
          orientation={color === 'w' ? 'white' : 'black'}
          playable={state === 'play' ? fen : null}
          onMove={(u) => {
            onMove(u);
            return true;
          }}
          last={last}
          arrows={hint ? [hint] : []}
        />
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          <h2>
            {
              {
                play: 'Your move',
                wait: 'The engine is thinking…',
                won: 'Well done',
                lost: 'Not quite',
                error: 'Something went wrong',
              }[state]
            }{' '}
            <small>{mine > 0 && plural(mine, 'move')}</small>
          </h2>
          <p>{state === 'play' || state === 'wait' ? `You play ${color === 'w' ? 'White' : 'Black'}. ${goal}` : why}</p>
          {state === 'play' && <MoveInput fen={fen} label="Type a move" onMove={onMove} />}
          {state === 'won' ? (
            <PlanNext
              kind="endgame"
              next={following && { label: `Next: ${following.name}`, href: `#/train/${following.id}` }}
              more={`More endgames: ${following?.name.toLowerCase()}`}
            >
              <button onClick={restart}>Start again</button>
            </PlanNext>
          ) : (
            <div className="actions">
              {(state === 'lost' || state === 'error') && (
                <button className="primary" onClick={undo}>
                  Take that move back
                </button>
              )}
              {state === 'play' && <button onClick={help}>Show me a good move</button>}
              {state === 'play' && mine > 0 && <button onClick={undo}>Take back</button>}
              {line.length > 0 && <button onClick={restart}>Start again</button>}
            </div>
          )}
        </div>
        <div className="card">
          <h2>How to do it</h2>
          <ol className="tips">
            {game.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
