import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import Back, { LessonHead } from '../components/Back.jsx';
import { Mini } from '../components/Cards.jsx';
import { makeScore, suggest, toMove } from '../chess/analysis.js';
import Board from '../components/Board.jsx';
import { PlanNext } from './Plan.jsx';
import Puzzle from './Puzzle.jsx';
import all from '../content/puzzles.json';
import { answerPuzzle, answerSafe, listOf, nextPuzzle, safeAt, solvedOf, TOPICS } from '../lib/puzzles.js';
import drill from '../content/safe.json';
import { useSettings } from '../lib/settings.js';
import { playMove } from '../lib/sound.js';
import { useTitle } from '../lib/title.js';
import { solution } from '../lib/train.js';
import { capital, moveInWords } from '../lib/words.js';

// `topic`: '' for the list, 'safe' for the drill, else a key of TOPICS.
export default function Puzzles({ topic }) {
  if (topic === 'safe') return <Safe />;
  return TOPICS[topic] ? <Trainer key={topic} topic={topic} /> : <Index />;
}

// A puzzle as a small picture: the part of the board where its first move lands, seen by whoever has to find it.
function scene([, , fen, line]) {
  const { start, moves } = solution({ fen, line });
  const file = Math.min(2, Math.max(0, moves[0].to.charCodeAt(0) - 97 - 3));
  const rank = Math.min(8, Math.max(4, +moves[0].to[1] + 2));
  return {
    fen: start,
    from: 'abc'[file] + rank,
    to: 'fgh'[file] + (rank - 3),
    flip: moves[0].color === 'b',
  };
}

function Index() {
  useTitle('Puzzles');
  return (
    <main className="home openings">
      <div className="start">
        <p className="back">
          <Back />
        </p>
        <h1>Puzzles</h1>
        <p className="lead">
          {Object.values(all).flat().length.toLocaleString('en')} positions from real games. They start easy and follow
          your level. One you miss comes back another day.
        </p>
      </div>
      <ul className="lessons even">
        {Object.entries(TOPICS).map(([id, t]) => {
          const list = listOf(all, id);
          return (
            <li key={id}>
              <a className="pictured" href={`#/train/puzzles-${id}`}>
                <span className="art">
                  <Mini {...scene(list[id === 'mix' ? 7 : 0])} />
                </span>
                <span className="foe">
                  <strong>{t.name}</strong>
                  <span>{t.about}</span>
                </span>
                <span className="meta">
                  <span>
                    {solvedOf(list)} of {list.length}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="odds">
        From the free <a href="https://database.lichess.org/#puzzles">Lichess puzzle collection</a>.
      </p>
    </main>
  );
}

// The same kind of explanation as in a review, worked out from the solution.
function reasons({ fen, line }) {
  const { start, moves } = solution({ fen, line });
  const mate = moves.at(-1).san.endsWith('#') && Math.ceil(moves.length / 2);
  const score = makeScore(mate ? { mate } : { cp: 300 }, moves[0].color);
  return suggest(start, { score, lines: [{ score, pv: moves.map((m) => m.lan) }] }).reasons.join(' ');
}

function Trainer({ topic }) {
  useTitle(TOPICS[topic].name);
  const list = listOf(all, topic);
  const [now, setNow] = useState(() => nextPuzzle(list));
  const [tally, setTally] = useState([0, 0]); // right, tried
  const puzzle = useMemo(() => {
    if (!now) return null;
    const p = { fen: now[2], line: now[3] };
    return { ...p, text: reasons(p) };
  }, [now]);
  function onAnswer(right) {
    answerPuzzle(now[0], right);
    setTally(([a, b]) => [a + right, b + 1]);
  }
  return (
    <main className="review lesson">
      <LessonHead to="#/train/puzzles" back="Puzzles">
        {TOPICS[topic].name}{' '}
        {tally[1] > 0 && (
          <small>
            {tally[0]} of {tally[1]} right
          </small>
        )}
      </LessonHead>
      {puzzle ? (
        <Puzzle key={now[0]} puzzle={puzzle} title={`Level ${now[1]}`} onAnswer={onAnswer}>
          <PlanNext
            kind="puzzles"
            next={{ label: 'Next puzzle', onClick: () => setNow(nextPuzzle(list)) }}
            more="More puzzles"
          >
            <a className="button" href={`https://lichess.org/training/${now[0]}`} target="_blank" rel="noreferrer">
              See it on Lichess
            </a>
          </PlanNext>
        </Puzzle>
      ) : (
        <section className="panel">
          <div className="card">
            <h2>Nothing left here today</h2>
            <p>The ones you missed come back tomorrow.</p>
            <PlanNext
              kind="puzzles"
              next={{ label: 'Choose another topic', href: '#/train/puzzles' }}
              more="Choose another topic"
            />
          </div>
        </section>
      )}
    </main>
  );
}

// ---------- Is this move safe? ----------

function Safe() {
  useTitle('Is this move safe?');
  const { simple } = useSettings();
  const [at, setAt] = useState(safeAt);
  const [said, setSaid] = useState(null); // the player's answer: true for safe
  const [tally, setTally] = useState([0, 0]);
  const [flash, setFlash] = useState(null);
  const [fen, uci, line, isSafe] = drill[at % drill.length];
  const { move, replies } = useMemo(() => {
    const chess = new Chess(fen);
    return { move: chess.move(toMove(uci)), replies: line.split(' ').map((u) => chess.move(toMove(u))) };
  }, [at]);
  const say = (m) => (simple ? moveInWords(m.san) : m.san);
  const right = said === !!isSafe;
  const [me, foe] = move.color === 'w' ? ['White', 'Black'] : ['Black', 'White'];
  function answer(safe) {
    setSaid(safe);
    setTally(([a, b]) => [a + (safe === !!isSafe), b + 1]);
    playMove(move.san);
    answerSafe(safe === !!isSafe);
    setFlash({ to: move.to, good: safe === !!isSafe });
  }
  return (
    <main className="review lesson">
      <LessonHead>
        Is this move safe?{' '}
        {tally[1] > 0 && (
          <small>
            {tally[0]} of {tally[1]} right
          </small>
        )}
      </LessonHead>
      <section className="boardcol">
        <Board
          id="safe"
          fen={said === null ? fen : move.after}
          orientation={me.toLowerCase()}
          last={said === null ? null : move}
          flash={flash}
          arrows={[said === null ? move.lan : replies[0].lan]}
        />
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          {said === null ? (
            <>
              <h2>
                {me} wants to play {say(move)}
              </h2>
              <p>Would it lose a piece? Look at every check and every capture {foe} would have next.</p>
              <div className="actions">
                <button className="primary" onClick={() => answer(true)}>
                  It is safe
                </button>
                <button className="primary" onClick={() => answer(false)}>
                  It loses something
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>
                {right ? 'Right' : 'Not quite'}: {isSafe ? 'it is safe' : 'it loses material'}
              </h2>
              <p>
                {isSafe
                  ? `${capital(say(move))} is a good move here. A likely answer is ${say(replies[0])}, and nothing is lost.`
                  : `${foe} answers ${say(replies[0])}${replies.length > 1 ? `, and after ${replies.slice(1).map(say).join(', ')} ${me} is short of material` : ' and wins material'}.`}
              </p>
              <PlanNext
                kind="safe"
                next={{
                  label: 'Next move',
                  onClick: () => {
                    setSaid(null);
                    setAt(at + 1);
                  },
                }}
                more="More moves"
              >
                <a className="button" href={`#/analysis/${fen.replaceAll(' ', '_')}`}>
                  Analyse this position
                </a>
              </PlanNext>
            </>
          )}
        </div>
        <div className="card">
          <h2>A habit worth having</h2>
          <p>
            Before you let go of a piece, ask what your opponent can take, and what they can check. It takes a few
            seconds and saves more games than any opening.
          </p>
        </div>
      </section>
    </main>
  );
}
