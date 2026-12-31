import { useLayoutEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { Mini } from '../components/Cards.jsx';
import { ALL, LESSONS } from '../content/lessons.js';
import Select from '../components/Select.jsx';
import { useTitle } from '../lib/title.js';
import OpeningLesson, { bestTries, ownMoves } from './OpeningLesson.jsx';

export default function Openings({ id }) {
  const lesson = ALL.find((l) => l.id === id);
  return lesson ? <OpeningLesson key={id} lesson={lesson} /> : <Index />;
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
  const done = bestTries();
  const learned = ALL.filter((l) => done[l.id] === ownMoves(l)).length;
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
          <Select
            label="Side"
            options={{ '': 'Both sides', white: 'You play White', black: 'You play Black' }}
            value={side}
            onChange={(v) => set({ side: v })}
          />
          <Select
            label="Level"
            options={{ '': 'Any level', ...Object.fromEntries(LEVELS.map((x) => [x, x])) }}
            value={level}
            onChange={(v) => set({ level: v })}
          />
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
  return (
    best !== undefined && <b>{best === ownMoves(lesson) ? 'Learned' : `Best try: ${best} of ${ownMoves(lesson)}`}</b>
  );
}

function Variations({ list, done }) {
  const learned = list.filter((l) => done[l.id] === ownMoves(l)).length;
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
