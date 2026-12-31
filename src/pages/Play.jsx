import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { explain, legalMove, reviewGame, toMove } from '../chess/analysis.js';
import Board from '../components/Board.jsx';
import { botMove, evaluatePosition } from '../chess/engine.js';
import { BOTS, botOf, ratingOf, toBotRating } from '../chess/opponent.js';
import { MoveInput } from '../review/Retry.jsx';
import { readFen } from '../chess/position.js';
import { pgnRoute, playRoute } from '../lib/route.js';
import { usePieces } from '../components/pieces.jsx';
import Select from '../components/Select.jsx';
import { useSettings } from '../lib/settings.js';
import { playMove } from '../lib/sound.js';
import { storage } from '../lib/storage.js';
import { save } from '../lib/store.js';
import Text from '../components/Text.jsx';
import { useTitle } from '../lib/title.js';
import { moveInWords } from '../lib/words.js';

function replay(moves, start) {
  const chess = new Chess(start);
  moves.forEach((u) => chess.move(toMove(u)));
  return chess;
}
// The game goes on after a reload: { level, side, start, moves, resigned, coach, kept, began }.
// `level` is the bot's rating.
// `start` is a FEN, or missing for a normal game. `kept` is the
// number of moves when the player chose to keep a move the coach warned about.
function saved() {
  try {
    const g = JSON.parse(storage.getItem('play'));
    replay(g.moves, g.start);
    const level = ratingOf(g.level);
    return level ? { ...g, level } : null;
  } catch {
    return null;
  }
}

// Why the game ended, or null while it goes on. `result` is as in a PGN.
function ended(chess, game) {
  const lost = game.side === 'white' ? '0-1' : '1-0';
  if (game.resigned) return { title: 'You resigned', result: lost };
  if (chess.isCheckmate())
    return chess.turn() === game.side[0]
      ? { title: 'Checkmate. The bot won', result: lost }
      : { title: 'Checkmate. You won!', result: game.side === 'white' ? '1-0' : '0-1' };
  if (chess.isStalemate()) return { title: 'A draw by stalemate', result: '1/2-1/2' };
  if (chess.isDraw()) return { title: 'A draw', result: '1/2-1/2' };
  return null;
}

// `from`: a position to start a new game from, or ''. It may end in the player's side and the bot's rating.
export default function Play({ from }) {
  useTitle('Play bots');
  const [game, setGame] = useState(() => (from ? null : saved()));
  const change = (g) => {
    setGame(g);
    save('play', JSON.stringify(g));
  };
  return (
    <main className={game ? 'review lesson' : 'home'}>
      {game ? (
        <Game game={game} onChange={change} />
      ) : (
        <Choose
          from={from}
          onStart={(g) => {
            change(g);
            if (from) location.replace('#/play');
          }}
        />
      )}
    </main>
  );
}

function Choose({ from, onStart }) {
  const [, , , , , , wanted, rated] = from.split(' ');
  const [{ start: fen, problem }] = useState(() => {
    if (!from) return {};
    try {
      const start = readFen(from);
      return new Chess(start).isGameOver() ? { problem: 'The game is already over in that position.' } : { start };
    } catch {
      return { problem: 'The position in that link could not be read.' };
    }
  });
  const [side, setSide] = useState(
    ['white', 'black'].includes(wanted) ? wanted : fen?.split(' ')[1] === 'b' ? 'black' : 'white',
  );
  const [busy] = useState(() => {
    const g = fen && saved();
    return !!g && g.moves.length > 0 && !ended(replay(g.moves, g.start), g);
  });
  const rating = +rated ? toBotRating(+rated) : BOTS[0].rating;
  const bots = BOTS.some((b) => b.rating === rating)
    ? BOTS
    : [
        { rating, piece: 'K', name: 'Like your opponent', about: 'Plays at about the rating your opponent had.' },
        ...BOTS,
      ];
  function start(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    onStart({
      level: +form.get('level'),
      side: side === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : side,
      start: fen,
      moves: [],
      resigned: false,
      coach: form.has('coach'),
      began: new Date().toISOString(),
    });
  }
  return (
    <div className="start">
      <h1>Play bots</h1>
      <p className="lead">
        {fen
          ? `The game starts from this position, with ${fen.split(' ')[1] === 'w' ? 'White' : 'Black'} to move.`
          : 'Play a full game with no clock, then review it to see what to do better.'}
      </p>
      {problem && (
        <p className="error" role="alert">
          {problem}
        </p>
      )}
      {fen && (
        <div className="from">
          <Board id="from" fen={fen} orientation={side === 'black' ? 'black' : 'white'} />
        </div>
      )}
      {busy && <p>You have a game in progress. Starting this one replaces it.</p>}
      <form className="choose" onSubmit={start}>
        <fieldset className="bots">
          <legend>Bot</legend>
          {bots.map((b) => (
            <label key={b.rating}>
              <input type="radio" name="level" value={b.rating} defaultChecked={b.rating === rating} />{' '}
              <BotPiece type={b.piece} />
              <span>
                <strong>{b.name}</strong> <small>({b.rating})</small> <span>{b.about}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <label className="turn">
          You play
          <Select
            label="You play"
            options={{ white: 'White', black: 'Black', random: 'Surprise me' }}
            value={side}
            onChange={setSide}
          />
        </label>
        <label className="toggle">
          <input type="checkbox" name="coach" defaultChecked />{' '}
          <span>
            <strong>Coach</strong> Warns you after a serious mistake, so you can take the move back.
          </span>
        </label>
        <button className="primary">Start the game</button>
      </form>
    </div>
  );
}

function BotPiece({ type }) {
  const Piece = usePieces()[`w${type}`];
  return (
    <span className="tile" aria-hidden="true">
      <Piece />
    </span>
  );
}

function Game({ game, onChange }) {
  const { simple } = useSettings();
  const { level, side, moves } = game;
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);
  const chess = useMemo(() => replay(moves, game.start), [moves]);
  const history = useMemo(() => chess.history({ verbose: true }), [chess]);
  const over = ended(chess, game);
  const mine = !over && chess.turn() === side[0];
  const bot = botOf(level);
  const [warned, setWarned] = useState(null); // { game, text }: what the coach said about the last move
  const warning = warned?.game === game ? warned.text : null; // gone as soon as that move is taken back
  const evals = useRef({}); // the coach's results, by FEN
  const add = (m) => {
    playMove(m.san);
    onChange({ ...game, moves: [...moves, m.lan] });
  };

  useEffect(() => {
    if (over || mine) return;
    const ctl = new AbortController();
    setError('');
    (async () => {
      const wrong =
        game.coach && history.length && game.kept !== moves.length ? await check(history.at(-1), ctl.signal) : null;
      if (ctl.signal.aborted) return;
      if (wrong) {
        setWarned({ game, text: wrong });
        return;
      }
      // A short pause, so the player sees their own move land first.
      const [uci] = await Promise.all([botMove(chess, level, ctl.signal), new Promise((r) => setTimeout(r, 500))]);
      if (!ctl.signal.aborted) add(new Chess(chess.fen()).move(toMove(uci)));
    })().catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [game, tries]);

  async function look(fen, signal) {
    return (evals.current[fen] ??= await evaluatePosition(new Chess(fen), signal, 'quick'));
  }
  // The coach: the reason if the move is a serious mistake, else null.
  async function check(m, signal) {
    const both = await Promise.all([look(m.before, signal), look(m.after, signal)]);
    const { items } = reviewGame([m], both);
    return ['mistake', 'blunder'].includes(items[0].cls) ? explain([m], both, items, 0).played[0] : null;
  }
  // Looks at the position while the player thinks, so the coach answers sooner.
  useEffect(() => {
    if (!mine || !game.coach) return;
    const ctl = new AbortController();
    look(chess.fen(), ctl.signal).catch(() => {}); // the check after the move reports problems
    return () => ctl.abort();
  }, [game]);

  function onMove(uci) {
    const m = mine && legalMove(chess.fen(), uci);
    if (!m) return false;
    add(m);
    return true;
  }
  // Back to the player's previous turn.
  const back = mine ? 2 : 1;
  const undo = () => onChange({ ...game, moves: moves.slice(0, -back), kept: undefined });
  const review = useMemo(() => {
    if (!over || !moves.length) return null;
    const copy = replay(moves, game.start);
    const names = ['You', `${bot.name} (bot)`];
    copy.setHeader('White', names[side === 'white' ? 0 : 1]);
    copy.setHeader('Black', names[side === 'white' ? 1 : 0]);
    copy.setHeader(side === 'white' ? 'BlackElo' : 'WhiteElo', String(level));
    copy.setHeader('Result', over.result);
    if (game.began) {
      copy.setHeader('UTCDate', game.began.slice(0, 10).replaceAll('-', '.'));
      copy.setHeader('UTCTime', game.began.slice(11, 19));
    }
    return pgnRoute(copy.pgn(), side);
  }, [game]);
  const last = history.at(-1);
  return (
    <>
      <div className="lessonhead">
        <h1>
          Playing: {bot.name} <small>({level})</small>
        </h1>
      </div>
      <section className="boardcol">
        <Board
          id="play"
          fen={chess.fen()}
          orientation={side}
          playable={mine ? chess.fen() : null}
          onMove={onMove}
          last={last}
        />
      </section>
      <section className="panel">
        {error && (
          <div className="error" role="alert">
            <p>{error}</p>
            <div className="actions">
              <button onClick={() => setTries(tries + 1)}>Try again</button>
            </div>
          </div>
        )}
        <div className="card coach" aria-live="polite">
          <h2>
            {warning
              ? `Careful with ${simple ? moveInWords(last.san) : last.san}`
              : over
                ? over.title
                : mine
                  ? 'Your move'
                  : 'The bot is thinking…'}
          </h2>
          {warning && <Text>{warning}</Text>}
          {last && !over && mine && (
            <p>
              The bot played {simple ? moveInWords(last.san) : last.san}.{chess.isCheck() && ' You are in check.'}
            </p>
          )}
          {!last && mine && (
            <p>You play {side === 'white' ? 'White' : 'Black'}. Drag a piece, or tap it and then its square.</p>
          )}
          {mine && <MoveInput fen={chess.fen()} label="Type a move" onMove={onMove} />}
          <div className="actions">
            {warning && (
              <button className="primary" onClick={undo}>
                Take it back
              </button>
            )}
            {warning && <button onClick={() => onChange({ ...game, kept: moves.length })}>Play it anyway</button>}
            {review && (
              <a className="button primary" href={review}>
                Review this game
              </a>
            )}
            {over && (
              <button className={review ? undefined : 'primary'} onClick={() => onChange(null)}>
                New game
              </button>
            )}
            {over && game.start && (
              <button
                onClick={() =>
                  onChange({ ...game, moves: [], resigned: false, kept: undefined, began: new Date().toISOString() })
                }
              >
                Same position again
              </button>
            )}
            {!over && !warning && moves.length >= back && <button onClick={undo}>Take back</button>}
            {!over &&
              (moves.length ? (
                <button onClick={() => onChange({ ...game, resigned: true })}>Resign</button>
              ) : (
                <button
                  onClick={() => {
                    if (game.start) location.hash = playRoute(game.start, side, level);
                    else onChange(null);
                  }}
                >
                  Change bot
                </button>
              ))}
          </div>
        </div>
        {last && (
          <div className="card">
            <p className="odds">
              Moves so far:{' '}
              {history
                .map((m, i) =>
                  m.color === 'w'
                    ? `${m.before.split(' ')[5]}. ${m.san}`
                    : i
                      ? m.san
                      : `${m.before.split(' ')[5]}… ${m.san}`,
                )
                .join(' ')}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
