import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from 'lucide-react';
import Back from './Back.jsx';
import Board from './Board.jsx';
import { Mini } from './Cards.jsx';
import { ALL, LESSONS, lessonSteps } from './lessons.js';
import { MoveInput } from './Retry.jsx';
import { START } from './position.js';
import { playMove } from './sound.js';
import { storage } from './storage.js';
import { save } from './store.js';
import { useMoveKeys } from './keys.js';
import { useTitle } from './title.js';

const PACE = 4500; // ms per move when playing through by itself

// Best "Now you try" result per lesson: how many moves were right first time.
const progress = () => {
  try {
    return JSON.parse(storage.getItem('lessons')) ?? {};
  } catch {
    return {};
  }
};
const own = (lesson) => lesson.moves.filter((_, i) => (i % 2 === 0) === (lesson.side === 'white')).length;

export default function Openings({ id }) {
  const lesson = ALL.find((l) => l.id === id);
  return lesson ? <Lesson key={id} lesson={lesson} /> : <Index />;
}

const LEVELS = ['Easy to start', 'Medium', 'Harder'];
const numbered = (line) =>
  line
    .split(' ')
    .map((san, i) => (i % 2 ? san : `${i / 2 + 1}. ${san}`))
    .join(' ');
const reached = (line) => {
  const chess = new Chess();
  line.split(' ').forEach((san) => chess.move(san));
  return chess.fen();
};
const plain = (text) => text.toLowerCase().replace(/[’']/g, '').normalize('NFD').replace(/\p{M}/gu, '');
// By name or trap anywhere in the text, or by moves from the first one on.
const fits = (l, asked) =>
  plain(`${l.name} ${l.traps.map((t) => t.name ?? '').join(' ')}`).includes(asked) ||
  plain(l.moves.map(([san]) => san).join(' ')).startsWith(asked);

// Kept while the page is open, so coming back from a lesson finds the list as it was.
const kept = { q: '', side: '', level: '', scroll: 0 };

function Index() {
  useTitle('Openings');
  const [{ q, side, level }, setFind] = useState(kept);
  const set = (change) => {
    Object.assign(kept, change);
    setFind({ ...kept });
  };
  useLayoutEffect(() => {
    if (kept.scroll) window.scrollTo(0, kept.scroll);
    kept.scroll = 0;
  }, []);
  const done = progress();
  const learned = ALL.filter((l) => done[l.id] === own(l)).length;
  const asked = plain(q)
    .replace(/\d+\.+\s*/g, '')
    .trim()
    .replace(/\s+/g, ' ');
  // Without a search: one card per opening. With one: every lesson that fits, variations too.
  const narrow = asked || level;
  const list = (narrow ? ALL : LESSONS).filter(
    (l) => (!side || l.side === side) && (!level || l.level === level) && (!asked || fits(l, asked)),
  );
  const groups = Object.entries(Object.groupBy(list, (l) => l.group));
  return (
    <main
      className="home openings"
      onClick={(e) => {
        if (e.target.closest('a')) kept.scroll = window.scrollY;
      }}
    >
      <div className="start">
        <h1>Learn an opening</h1>
        <p className="lead">
          {LESSONS.length} openings and {ALL.length - LESSONS.length} variations. See the moves and the idea behind each
          one, the traps to use and to avoid, then play them from memory.
        </p>
        {learned > 0 && (
          <label className="learned">
            <progress max={ALL.length} value={learned} /> {learned} of {ALL.length} learned
          </label>
        )}
        <div className="find">
          <input
            type="search"
            aria-label="Search openings"
            placeholder="Search a name, a trap or moves, like e4 c5"
            value={q}
            onChange={(e) => set({ q: e.target.value })}
          />
          <select aria-label="Side" value={side} onChange={(e) => set({ side: e.target.value })}>
            <option value="">Both sides</option>
            <option value="white">You play White</option>
            <option value="black">You play Black</option>
          </select>
          <select aria-label="Level" value={level} onChange={(e) => set({ level: e.target.value })}>
            <option value="">Any level</option>
            {LEVELS.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <p className="unseen" role="status">
          {narrow ? `${list.length} lessons found` : ''}
        </p>
      </div>
      {!list.length && (
        <p>
          No opening fits. Try fewer words, or{' '}
          <button onClick={() => set({ q: '', side: '', level: '' })}>show all openings</button>
        </p>
      )}
      {groups.map(([group, some]) => (
        <section key={group}>
          <h2>
            {group} <small>{some.length}</small>
          </h2>
          <ul className="lessons">
            {some.map((l) => (
              <li key={l.id}>
                <Row lesson={l} name={l.name} done={done} moves={!narrow} />
                {!narrow && <Variations list={ALL.filter((v) => v.family === l.id && v.id !== l.id)} done={done} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

function Row({ lesson, name, done, moves }) {
  return (
    <a href={`#/openings/${lesson.id}`} className={moves ? 'pictured' : undefined}>
      {moves && (
        <span className="art">
          <Mini fen={reached(lesson.starts[0])} from="b6" to="g3" flip={lesson.side === 'black'} />
        </span>
      )}
      <span className="foe">
        <strong>{name}</strong>
        {moves && <span>{numbered(lesson.starts[0])}</span>}
        <span>{lesson.suits}</span>
      </span>
      <span className="meta">
        <span>{lesson.level}</span>
        <Result lesson={lesson} done={done} />
      </span>
    </a>
  );
}

function Result({ lesson, done }) {
  const best = done[lesson.id];
  return best !== undefined && <b>{best === own(lesson) ? 'Learned' : `Best try: ${best} of ${own(lesson)}`}</b>;
}

function Variations({ list, done }) {
  const learned = list.filter((l) => done[l.id] === own(l)).length;
  return (
    <details>
      <summary>
        {list.length} variations{learned > 0 && `, ${learned} learned`}
      </summary>
      <ul>
        {list.map((l) => (
          <li key={l.id}>
            <Row lesson={l} name={l.label} done={done} />
          </li>
        ))}
      </ul>
    </details>
  );
}

function Lesson({ lesson }) {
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
        <select
          aria-label="Variation"
          value={lesson.id}
          onChange={(e) => {
            window.location.hash = `#/openings/${e.target.value}`;
          }}
        >
          {family.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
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
        <nav className="controls" aria-label="Move navigation">
          <button onClick={() => jump(0)} aria-label="First position">
            <ChevronFirst />
          </button>
          <button onClick={() => jump(at - 1)} aria-label="Previous move">
            <ChevronLeft />
          </button>
          <button
            onClick={() => {
              if (end) setAt(0);
              setPlaying(!playing);
            }}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button onClick={() => jump(at + 1)} aria-label="Next move">
            <ChevronRight />
          </button>
          <button onClick={() => jump(steps.length)} aria-label="Last position">
            <ChevronLast />
          </button>
        </nav>
      </section>
      <section className="panel">
        <div className="card coach" aria-live="polite">
          {/* Every text sits in the same grid cell, only one visible: the longest sets the height, so the button never moves. */}
          <div className="stack">
            <div className={at ? 'off' : undefined}>
              <h2>{trap ? trap.name : `You play ${lesson.side === 'white' ? 'White' : 'Black'}`}</h2>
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
                    {s.color === 'w' ? 'White' : 'Black'}, move {i + 1} of {steps.length}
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
  const total = own(lesson);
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
    const all = progress();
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
                <p>
                  {said ||
                    `You play ${lesson.side === 'white' ? 'White' : 'Black'}. Drag a piece, or tap it and then its square.`}
                </p>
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
