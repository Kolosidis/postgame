import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import Board from './Board.jsx';
import { opponentMove } from './engine.js';
import { OPPONENTS } from './opponent.js';
import { MoveInput } from './Retry.jsx';
import { pgnRoute } from './route.js';
import { useSettings } from './settings.js';
import { playMove } from './sound.js';
import { storage } from './storage.js';
import { save } from './store.js';
import { useTitle } from './title.js';
import { moveInWords } from './words.js';

const toMove = (u) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
function replay(moves) {
  const chess = new Chess();
  moves.forEach((u) => chess.move(toMove(u)));
  return chess;
}
// The game goes on after a reload: { level, side, moves, resigned }.
function saved() {
  try {
    const g = JSON.parse(storage.getItem('play'));
    replay(g.moves);
    return OPPONENTS.some((o) => o.id === g.level) ? g : null;
  } catch { return null; }
}

// Why the game ended, or null while it goes on. `result` is as in a PGN.
function ended(chess, game) {
  const lost = game.side === 'white' ? '0-1' : '1-0';
  if (game.resigned) return { title: 'You resigned', result: lost };
  if (chess.isCheckmate()) return chess.turn() === game.side[0] ? { title: 'Checkmate. The computer won', result: lost } : { title: 'Checkmate. You won!', result: game.side === 'white' ? '1-0' : '0-1' };
  if (chess.isStalemate()) return { title: 'A draw by stalemate', result: '1/2-1/2' };
  if (chess.isDraw()) return { title: 'A draw', result: '1/2-1/2' };
  return null;
}

export default function Play() {
  useTitle('Play the computer');
  const [game, setGame] = useState(saved);
  const change = (g) => { setGame(g); save('play', JSON.stringify(g)); };
  return (
    <main className={game ? 'review lesson' : 'home'}>
      {game ? <Game game={game} onChange={change} /> : <Choose onStart={change} />}
    </main>
  );
}

function Choose({ onStart }) {
  function start(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    const side = form.get('side') === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : form.get('side');
    onStart({ level: form.get('level'), side, moves: [], resigned: false });
  }
  return (
    <div className="start">
      <h1>Play the computer</h1>
      <p className="lead">Play a full game with no clock, then review it to see what to do better.</p>
      <form className="choose" onSubmit={start}>
        <fieldset>
          <legend>Opponent</legend>
          {OPPONENTS.map((o, i) => <label key={o.id} className="toggle"><input type="radio" name="level" value={o.id} defaultChecked={i === 0} /> <span><strong>{o.name}</strong> {o.about}</span></label>)}
        </fieldset>
        <label className="turn">You play
          <select name="side"><option value="white">White</option><option value="black">Black</option><option value="random">Surprise me</option></select>
        </label>
        <button className="primary">Start the game</button>
      </form>
    </div>
  );
}

function Game({ game, onChange }) {
  const { simple } = useSettings();
  const { level, side, moves } = game;
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);
  const chess = useMemo(() => replay(moves), [moves]);
  const history = useMemo(() => chess.history({ verbose: true }), [chess]);
  const over = ended(chess, game);
  const mine = !over && chess.turn() === side[0];
  const opponent = OPPONENTS.find((o) => o.id === level);
  const add = (m) => { playMove(m.san); onChange({ ...game, moves: [...moves, m.lan] }); };

  useEffect(() => {
    if (over || mine) return;
    const ctl = new AbortController();
    setError('');
    // A short pause, so the player sees their own move land first.
    Promise.all([opponentMove(chess, level, ctl.signal), new Promise((r) => setTimeout(r, 500))])
      .then(([uci]) => !ctl.signal.aborted && add(new Chess(chess.fen()).move(toMove(uci))))
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [game, tries]);

  function onMove(uci) {
    if (!mine) return false;
    try { add(new Chess(chess.fen()).move(toMove(uci))); } catch { return false; }
    return true;
  }
  // Back to the player's previous turn.
  const back = mine ? 2 : 1;
  const undo = () => onChange({ ...game, moves: moves.slice(0, -back) });
  const review = useMemo(() => {
    if (!over || !moves.length) return null;
    const copy = replay(moves);
    const names = ['You', `Computer (${opponent.name.toLowerCase()})`];
    copy.setHeader('White', names[side === 'white' ? 0 : 1]);
    copy.setHeader('Black', names[side === 'white' ? 1 : 0]);
    copy.setHeader('Result', over.result);
    return pgnRoute(copy.pgn(), side);
  }, [game]);
  const last = history.at(-1);
  return (
    <>
      <div className="lessonhead"><h1>Playing: {opponent.name}</h1></div>
      <section className="boardcol">
        <Board id="play" fen={chess.fen()} orientation={side} playable={mine ? chess.fen() : null} onMove={onMove} last={last} />
      </section>
      <section className="panel">
        {error && <div className="error" role="alert"><p>{error}</p><div className="actions"><button onClick={() => setTries(tries + 1)}>Try again</button></div></div>}
        <div className="card coach" aria-live="polite">
          <h2>{over ? over.title : mine ? 'Your move' : 'The computer is thinking…'}</h2>
          {last && !over && mine && <p>The computer played {simple ? moveInWords(last.san) : last.san}.{chess.isCheck() && ' You are in check.'}</p>}
          {!last && mine && <p>You play {side === 'white' ? 'White' : 'Black'}. Drag a piece, or tap it and then its square.</p>}
          {mine && <MoveInput fen={chess.fen()} label="Type a move" onMove={onMove} />}
          <div className="actions">
            {review && <a className="button primary" href={review}>Review this game</a>}
            {over && <button className={review ? undefined : 'primary'} onClick={() => onChange(null)}>New game</button>}
            {!over && moves.length >= back && <button onClick={undo}>Take back</button>}
            {!over && (moves.length ? <button onClick={() => onChange({ ...game, resigned: true })}>Resign</button> : <button onClick={() => onChange(null)}>Change opponent</button>)}
          </div>
        </div>
        {last && <div className="card"><p className="odds">Moves so far: {history.map((m, i) => (i % 2 ? m.san : `${i / 2 + 1}. ${m.san}`)).join(' ')}</p></div>}
      </section>
    </>
  );
}
