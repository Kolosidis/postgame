import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import Back, { LessonHead } from '../components/Back.jsx';
import { Mini } from '../components/Cards.jsx';
import { makeScore, suggest, toMove } from '../chess/analysis.js';
import Board from '../components/Board.jsx';
import { PlanNext } from './Plan.jsx';
import Puzzle from './Puzzle.jsx';
import all from '../content/puzzles.json';
import {
  answerDaily,
  answerPuzzle,
  answerSafe,
  dailyPuzzle,
  listOf,
  nextPuzzle,
  safeAt,
  solvedOf,
  TOPICS,
} from '../lib/puzzles.js';
import { dateText, dayOf } from '../lib/periods.js';
import drill from '../content/safe.json';
import { positionRoute } from '../lib/route.js';
import { useSay } from '../lib/say.js';
import { playMove } from '../lib/sound.js';
import { useTitle } from '../lib/title.js';
import { solution, today } from '../lib/train.js';

// `topic`: '' for the list, 'safe' for the drill, 'daily' for the puzzle of the day, else a key of TOPICS.
export default function Puzzles({ topic }) {
  if (topic === 'safe') return <Safe />;
  if (topic === 'daily') return <Daily />;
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
// A puzzle from the list, as `Puzzle` takes it.
function taskOf([, , fen, line]) {
  const p = { fen, line };
  return { ...p, text: reasons(p) };
}

const OnLichess = ({ id }) => (
  <a className="button" href={`https://lichess.org/training/${id}`} target="_blank" rel="noreferrer">
    See it on Lichess
  </a>
);

// How the player is doing on this visit: the right answers and the tries.
const Tally = ({ of: [right, tried] }) =>
  tried > 0 && (
    <small>
      {right} of {tried} right
    </small>
  );

function Trainer({ topic }) {
  useTitle(TOPICS[topic].name);
  const list = listOf(all, topic);
  const [now, setNow] = useState(() => nextPuzzle(list));
  const [tally, setTally] = useState([0, 0]); // right, tried
  const puzzle = useMemo(() => now && taskOf(now), [now]);
  function onAnswer(right) {
    answerPuzzle(now[0], right);
    setTally(([a, b]) => [a + right, b + 1]);
  }
  return (
    <main className="review lesson">
      <LessonHead to="#/train/puzzles" back="Puzzles">
        {TOPICS[topic].name} <Tally of={tally} />
      </LessonHead>
      {puzzle ? (
        <Puzzle key={now[0]} puzzle={puzzle} title={`Level ${now[1]}`} onAnswer={onAnswer}>
          <PlanNext
            kind="puzzles"
            next={{ label: 'Next puzzle', onClick: () => setNow(nextPuzzle(list)) }}
            more="More puzzles"
          >
            <OnLichess id={now[0]} />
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

function Daily() {
  useTitle('Puzzle of the day');
  const [day] = useState(today); // stays when midnight passes, and so does the date
  const [date] = useState(() => dateText(dayOf(new Date())));
  const now = dailyPuzzle(all, day);
  const puzzle = useMemo(() => taskOf(now), [now]);
  return (
    <main className="review lesson">
      <LessonHead>
        Puzzle of the day <small>{date}</small>
      </LessonHead>
      <Puzzle puzzle={puzzle} title={`Level ${now[1]}`} onAnswer={(right) => answerDaily(now[0], day, right)}>
        <p>A new one comes tomorrow.</p>
        <PlanNext kind="puzzles" next={{ label: 'More puzzles', href: '#/train/puzzles-mix' }} more="More puzzles">
          <OnLichess id={now[0]} />
        </PlanNext>
      </Puzzle>
    </main>
  );
}

// ---------- Is this move safe? ----------

function Safe() {
  useTitle('Is this move safe?');
  const { say, Say } = useSay();
  const [at, setAt] = useState(safeAt);
  const [said, setSaid] = useState(null); // the player's answer: true for safe
  const [tally, setTally] = useState([0, 0]);
  const [flash, setFlash] = useState(null);
  const [fen, uci, line, isSafe] = drill[at % drill.length];
  const { move, replies } = useMemo(() => {
    const chess = new Chess(fen);
    return { move: chess.move(toMove(uci)), replies: line.split(' ').map((u) => chess.move(toMove(u))) };
  }, [at]);
  const [answer, ...rest] = replies.map((m) => say(m.san));
  const right = said === !!isSafe;
  const [me, foe] = move.color === 'w' ? ['White', 'Black'] : ['Black', 'White'];
  function judge(safe) {
    setSaid(safe);
    setTally(([a, b]) => [a + (safe === !!isSafe), b + 1]);
    playMove(move.san);
    answerSafe(safe === !!isSafe);
    setFlash({ to: move.to, good: safe === !!isSafe });
  }
  return (
    <main className="review lesson">
      <LessonHead>
        Is this move safe? <Tally of={tally} />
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
                {me} wants to play {say(move.san)}
              </h2>
              <p>Would it lose a piece? Look at every check and every capture {foe} would have next.</p>
              <div className="actions">
                <button className="primary" onClick={() => judge(true)}>
                  It is safe
                </button>
                <button className="primary" onClick={() => judge(false)}>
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
                  ? `${Say(move.san)} is a good move here. A likely answer is ${answer}, and nothing is lost.`
                  : `${foe} answers ${answer}${rest.length ? `, and after ${rest.join(', ')} ${me} is short of material` : ' and wins material'}.`}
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
                <a className="button" href={positionRoute(fen)}>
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
