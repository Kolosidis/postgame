import { useEffect, useMemo, useState } from 'react';
import { LessonHead } from '../components/Back.jsx';
import Board from '../components/Board.jsx';
import { ATTACKS, BASICS, HABITS, MOVES } from '../content/basics.js';
import { TOPICS } from '../lib/puzzles.js';
import { useTitle } from '../lib/title.js';
import { finish, openPosition } from '../lib/train.js';
import Puzzle from './Puzzle.jsx';

// The lessons with pictures and puzzles, in the order they lead on to each other.
export const COURSE = [MOVES, BASICS, HABITS, ATTACKS].flat();

// One of them: a few pictures, then puzzles.
export default function Basic({ lesson }) {
  useTitle(lesson.name);
  const [at, setAt] = useState(0);
  const { steps, puzzles } = lesson;
  const total = steps.length + puzzles.length;
  const step = steps[at];
  const puzzle = puzzles[at - steps.length];
  const following = COURSE[COURSE.indexOf(lesson) + 1];
  useEffect(() => {
    if (at === total) finish(lesson.id);
  }, [at]);
  const fen = useMemo(() => step && openPosition(step.fen).fen(), [step]);
  return (
    <main className="review lesson">
      <LessonHead>{lesson.name}</LessonHead>
      {puzzle ? (
        <Puzzle key={at} puzzle={puzzle} title={`Puzzle ${at - steps.length + 1} of ${puzzles.length}`}>
          <div className="actions">
            <button className="primary" onClick={() => setAt(at + 1)}>
              {at + 1 < total ? 'Next puzzle' : 'Finish'}
            </button>
          </div>
        </Puzzle>
      ) : (
        <>
          <section className="boardcol">
            <Board id="basic" fen={fen ?? openPosition(steps[0].fen).fen()} arrows={step?.arrows} />
          </section>
          <section className="panel">
            <div className="card coach" aria-live="polite">
              {step ? (
                <>
                  <h2>
                    The idea{' '}
                    <small>
                      {at + 1} of {steps.length}
                    </small>
                  </h2>
                  <p>{step.text}</p>
                  <div className="actions">
                    <button className="primary" onClick={() => setAt(at + 1)}>
                      {at + 1 < steps.length ? 'Next' : 'Try it yourself'}
                    </button>
                    {at > 0 && <button onClick={() => setAt(at - 1)}>Back</button>}
                  </div>
                </>
              ) : (
                <>
                  <h2>Lesson finished</h2>
                  <p>
                    {MOVES.includes(lesson)
                      ? 'One more thing you know about the game.'
                      : HABITS.includes(lesson)
                        ? 'Think of it in your next game.'
                        : ATTACKS.includes(lesson)
                          ? 'Look for the chance in your next game, and check that your opponent does not have it.'
                          : `Now look for ${lesson.name.toLowerCase()} in your own games.`}
                  </p>
                  <div className="actions">
                    {following && (
                      <a className="button primary" href={`#/train/${following.id}`}>
                        Next: {following.name}
                      </a>
                    )}
                    {TOPICS[lesson.id] && (
                      <a className="button" href={`#/train/puzzles-${lesson.id}`}>
                        More puzzles like these
                      </a>
                    )}
                    <button onClick={() => setAt(0)}>Start again</button>
                  </div>
                </>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
