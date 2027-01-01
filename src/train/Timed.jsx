import { useEffect, useMemo, useRef, useState } from 'react';
import Back, { LessonHead } from '../components/Back.jsx';
import Board from '../components/Board.jsx';
import { RushArt, SquaresArt } from '../components/Cards.jsx';
import { EMPTY } from '../chess/position.js';
import Puzzle from './Puzzle.jsx';
import all from '../content/puzzles.json';
import { bests, listOf, rushPuzzle, saveBest } from '../lib/puzzles.js';
import { useTitle } from '../lib/title.js';

const GAMES = {
  rush: {
    name: 'Puzzle sprint',
    seconds: 180,
    unit: 'solved',
    Round: Rush,
    Art: RushArt,
    about:
      'Solve as many puzzles as you can in three minutes. They start easy and get harder. After a wrong move the next one comes. It does not change your puzzle level or today’s plan.',
  },
  squares: {
    name: 'Find the square',
    seconds: 60,
    unit: 'found',
    Round: Squares,
    Art: SquaresArt,
    about:
      'You see the name of a square. Tap it on the board, as many as you can in one minute. The letter is the column, the number is the row.',
  },
};

// Games against the clock: a start page, one round, and the result.
export default function Timed({ id }) {
  const { name, seconds, unit, about, Round, Art } = GAMES[id];
  useTitle(name);
  const [end, setEnd] = useState(null); // when the round ends
  const [left, setLeft] = useState(seconds);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState(null); // { score, record }
  const start = () => {
    setScore(0);
    setResult(null);
    setLeft(seconds);
    setEnd(Date.now() + seconds * 1000);
  };
  useEffect(() => {
    if (!end) return;
    const t = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 200);
    return () => clearInterval(t);
  }, [end]);
  useEffect(() => {
    if (left || !end) return;
    setEnd(null);
    setResult({ score, record: saveBest(id, score) });
  }, [left]);
  const best = bests()[id];
  if (end) {
    return (
      <main className="review lesson">
        <LessonHead>
          {name}{' '}
          <small role="timer">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </small>{' '}
          <small>
            {score} {unit}
          </small>
        </LessonHead>
        <Round score={score} onPoint={() => setScore((s) => s + 1)} />
      </main>
    );
  }
  return (
    <main className="home timed">
      <div className="start">
        <p className="back">
          <Back />
        </p>
        <h1>{result ? `${result.score} ${unit}` : name}</h1>
        <p className="lead">
          {!result ? about : result.record ? 'A new best. Well done!' : `Your best is ${best ?? 0}.`}
        </p>
        {!result && best > 0 && (
          <p>
            Your best: <strong>{best}</strong>
          </p>
        )}
        <div className="actions">
          <button className="primary" onClick={start}>
            {result ? 'Play again' : 'Start'}
          </button>
          {result && (
            <a className="button" href="#/train">
              Back to Train
            </a>
          )}
        </div>
      </div>
      <div className="art">
        <Art />
      </div>
    </main>
  );
}

function Rush({ score, onPoint }) {
  const [list] = useState(() => listOf(all, 'mix'));
  const [now, setNow] = useState(() => rushPuzzle(list, 0, new Set()));
  const used = useRef(new Set());
  const wait = useRef(null);
  useEffect(() => () => clearTimeout(wait.current), []);
  function onAnswer(right) {
    used.current.add(now[0]);
    if (right) onPoint();
    // A moment to see the green or red square.
    wait.current = setTimeout(() => setNow(rushPuzzle(list, score + right, used.current)), 600);
  }
  const puzzle = useMemo(() => ({ fen: now[2], line: now[3] }), [now]);
  return <Puzzle key={now[0]} puzzle={puzzle} title={`Level ${now[1]}`} onAnswer={onAnswer} />;
}

const anySquare = () => 'abcdefgh'[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));

function Squares({ onPoint }) {
  const [want, setWant] = useState(anySquare);
  const [flash, setFlash] = useState(null);
  function tap(_, square) {
    const good = square === want;
    setFlash({ to: square, good });
    if (!good) return;
    onPoint();
    let next = want;
    while (next === want) next = anySquare();
    setWant(next);
  }
  return (
    <>
      <section className="boardcol">
        <Board id="squares" fen={EMPTY} onEdit={tap} flash={flash} />
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          <h2 className="target">Tap {want}</h2>
          <p>
            {flash && !flash.good
              ? `That was ${flash.to}. Column ${want[0]}, row ${want[1]}.`
              : 'White’s pieces start on rows 1 and 2, Black’s on rows 7 and 8.'}
          </p>
        </div>
      </section>
    </>
  );
}
