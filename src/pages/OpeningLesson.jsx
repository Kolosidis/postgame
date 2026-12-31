import { useEffect, useMemo, useState } from 'react';
import { SIDE } from '../chess/analysis.js';
import { START } from '../chess/position.js';
import Back from '../components/Back.jsx';
import Board from '../components/Board.jsx';
import MoveControls from '../components/MoveControls.jsx';
import MoveInput from '../components/MoveInput.jsx';
import Select from '../components/Select.jsx';
import { ALL, lessonSteps } from '../content/lessons.js';
import { useMoveKeys } from '../lib/keys.js';
import { playMove } from '../lib/sound.js';
import { readObject, save } from '../lib/store.js';
import { useTitle } from '../lib/title.js';
import { capital } from '../lib/words.js';

const PACE = 4500; // ms per move when playing through by itself

// Best "Now you try" result per lesson: how many of the player's own moves were right first time.
export const bestTries = () => readObject('lessons');
export const ownMoves = (lesson) => lesson.moves.filter((_, i) => (i % 2 === 0) === (lesson.side === 'white')).length;

// One opening: its moves with the reasons, its traps, and playing it from memory.
export default function OpeningLesson({ lesson }) {
  useTitle(lesson.name);
  const [tab, setTab] = useState('learn'); // 'learn', 'try' or a trap's number
  const trap = lesson.traps[tab];
  const family = ALL.filter((l) => l.family === lesson.family);
  const next = family[family.indexOf(lesson) + 1];
  return (
    <main className="review lesson">
      <div className="lessonhead">
        <p className="back">
          <Back to="#/openings">All openings</Back>
        </p>
        <Select
          label="Variation"
          options={Object.fromEntries(family.map((l) => [l.id, l.label]))}
          value={lesson.id}
          onChange={(id) => {
            window.location.hash = `#/openings/${id}`;
          }}
        />
        <h1>{lesson.name}</h1>
        <div className="tabs" role="group" aria-label="Parts of the lesson">
          <button aria-pressed={tab === 'learn'} onClick={() => setTab('learn')}>
            Learn
          </button>
          <button aria-pressed={tab === 'try'} onClick={() => setTab('try')}>
            Now you try
          </button>
          {lesson.traps.map((t, i) => (
            <button key={t.name} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {t.kind === 'Use it' ? 'Trap to use' : 'Trap to avoid'}
            </button>
          ))}
        </div>
      </div>
      {tab === 'try' ? (
        <Try lesson={lesson} next={next} onLearn={() => setTab('learn')} />
      ) : (
        <Walk
          key={tab}
          lesson={lesson}
          moves={trap ? trap.moves : lesson.moves}
          trap={trap}
          onTry={() => setTab('try')}
        />
      )}
    </main>
  );
}

// Steps through a line with the reason for each move.
function Walk({ lesson, moves, trap, onTry }) {
  const steps = useMemo(() => lessonSteps(moves), [moves]);
  const [at, setAt] = useState(0); // number of moves shown
  const [playing, setPlaying] = useState(false);
  const step = steps[at - 1];
  const end = at === steps.length;
  const go = (n) => {
    const next = Math.max(0, Math.min(steps.length, n));
    if (next !== at && next > 0) playMove(steps[next - 1].san);
    setAt(next);
  };
  // Opening moves without a comment (the known start of a trap) go by quickly.
  useEffect(() => {
    if (!playing) return;
    if (end) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => go(at + 1), at === 0 || !step.text ? 900 : PACE);
    return () => clearTimeout(t);
  }, [playing, at]);
  const jump = (n) => {
    setPlaying(false);
    go(n);
  };
  useMoveKeys(at, steps.length, jump);

  return (
    <>
      <section className="boardcol">
        <Board id="lesson" fen={step?.fen ?? START} orientation={lesson.side} last={step} arrows={step?.arrows} />
        <MoveControls
          at={at}
          count={steps.length}
          go={jump}
          middle={
            <button
              onClick={() => {
                if (end) setAt(0);
                setPlaying(!playing);
              }}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
          }
        />
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          {/* Every text sits in the same grid cell, only one visible: the longest sets the height, so the button never moves. */}
          <div className="stack">
            <div className={at ? 'off' : undefined}>
              <h2>{trap ? trap.name : `You play ${capital(lesson.side)}`}</h2>
              <p>
                {trap
                  ? trap.kind === 'Use it'
                    ? 'A trap your opponents can fall into.'
                    : 'A trap set for you. Learn it so you never fall into it.'
                  : lesson.suits}
              </p>
              {trap?.from && <p>It comes from a related line: {trap.from}.</p>}
              <p className="odds">Press Play, or use the arrow buttons to go at your own speed.</p>
            </div>
            {steps.map((s, i) => (
              <div key={i} className={i === at - 1 ? undefined : 'off'}>
                <h2>
                  {s.label}{' '}
                  <small>
                    {SIDE[s.color]}, move {i + 1} of {steps.length}
                  </small>
                </h2>
                <p>{s.text || 'The usual first moves.'}</p>
              </div>
            ))}
          </div>
          <div className="actions">
            <button className="primary" disabled={end} onClick={() => jump(at + 1)}>
              {step ? 'Next move' : 'Start'}
            </button>
            {end && <button onClick={onTry}>Now you try</button>}
          </div>
        </div>
        {!trap && end && (
          <div className="card">
            <h2>What to do next</h2>
            <p>
              <strong>White:</strong> {lesson.plans.white}
            </p>
            <p>
              <strong>Black:</strong> {lesson.plans.black}
            </p>
          </div>
        )}
        <div className="card">
          <div className="line">
            {steps.map((s, i) => (
              <button key={i} aria-pressed={i === at - 1} onClick={() => jump(i + 1)}>
                {i % 2 ? s.san : s.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

// The player repeats their own moves from memory; the app plays the other side.
function Try({ lesson, next, onLearn }) {
  const steps = useMemo(() => lessonSteps(lesson.moves), [lesson]);
  const color = lesson.side[0];
  const [at, setAt] = useState(0);
  const [misses, setMisses] = useState(0); // wrong tries at this move
  const [right, setRight] = useState(0); // moves found first time
  const [wrong, setWrong] = useState(''); // the last wrong move
  const [said, setSaid] = useState('');
  const step = steps[at];
  const total = ownMoves(lesson);
  const turn = step?.color === color;
  const finished = !step;

  useEffect(() => {
    if (finished || turn) return;
    const t = setTimeout(() => {
      playMove(step.san);
      setAt(at + 1);
    }, 700);
    return () => clearTimeout(t);
  }, [at]);
  useEffect(() => {
    if (!finished) return;
    const all = bestTries();
    if (right > (all[lesson.id] ?? -1)) save('lessons', JSON.stringify({ ...all, [lesson.id]: right }));
  }, [finished]);

  function onMove(uci) {
    if (!turn) return false;
    if (uci !== step.lan) {
      setMisses(misses + 1);
      setWrong(uci.slice(2, 4));
      return false;
    }
    playMove(step.san);
    if (!misses) setRight(right + 1);
    setSaid(`${step.san} is right. ${step.text}`);
    setMisses(0);
    setAt(at + 1);
    return true;
  }
  const restart = () => {
    setAt(0);
    setMisses(0);
    setRight(0);
    setSaid('');
  };

  return (
    <>
      <section className="boardcol">
        <Board
          id="try"
          fen={step?.before ?? steps.at(-1).fen}
          orientation={lesson.side}
          playable={turn ? step.before : null}
          onMove={onMove}
          last={steps[at - 1]}
          arrows={turn && misses > 1 ? [step.lan] : []}
        />
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          {finished ? (
            <>
              <h2>{right === total ? 'You know this opening' : 'You reached the end'}</h2>
              <p>
                You found {right} of {total} moves at the first try.
              </p>
              <p>
                <strong>Your plan from here:</strong> {lesson.plans[lesson.side]}
              </p>
              <div className="actions">
                <button className="primary" onClick={restart}>
                  Play it again
                </button>
                <button onClick={onLearn}>Back to the lesson</button>
                {next ? (
                  <a className="button" href={`#/openings/${next.id}`}>
                    Next: {next.label}
                  </a>
                ) : (
                  <a className="button" href="#/openings">
                    Pick another opening
                  </a>
                )}
              </div>
            </>
          ) : (
            <>
              <h2>{turn ? 'Your move' : 'Your opponent is moving…'}</h2>
              {misses > 0 ? (
                <p>
                  Not the move from this lesson{wrong && ` (you went to ${wrong})`}.{' '}
                  {misses === 1 ? `Hint: move the piece on ${step.from}.` : `Play ${step.san}, shown by the arrow.`}{' '}
                  Other moves can be good too, but this one fits the plan.
                </p>
              ) : (
                <p>{said || `You play ${capital(lesson.side)}. Drag a piece, or tap it and then its square.`}</p>
              )}
              <progress max={steps.length} value={at} aria-label="Progress through the opening" />
              {turn && <MoveInput fen={step.before} label="Type a move" onMove={onMove} />}
              <div className="actions">
                <button onClick={onLearn}>Back to the lesson</button>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
