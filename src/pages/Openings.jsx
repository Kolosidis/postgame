import { memo, useDeferredValue, useState } from 'react';
import { Mini } from '../components/Cards.jsx';
import { ALL, LESSONS, lessonSteps } from '../content/lessons.js';
import { EASY, HARD, MID } from '../content/more-openings.js';
import Select from '../components/Select.jsx';
import { usePlace } from '../lib/place.js';
import { useTitle } from '../lib/title.js';
import { plain, plural } from '../lib/words.js';
import OpeningLesson, { bestTries, ownMoves } from './OpeningLesson.jsx';

export default function Openings({ id }) {
  const lesson = ALL.find((l) => l.id === id);
  return lesson ? <OpeningLesson key={id} lesson={lesson} /> : <Index />;
}

const LEVELS = [EASY, MID, HARD];
const numbered = (line) =>
  line
    .split(' ')
    .map((san, i) => (i % 2 ? san : `${i / 2 + 1}. ${san}`))
    .join(' ');
// By name or trap anywhere in the text, or by moves from the first one on.
const fits = (l, asked) =>
  plain(`${l.name} ${l.traps.map((t) => t.name ?? '').join(' ')}`).includes(asked) ||
  plain(l.moves.map(([san]) => san).join(' ')).startsWith(asked);

// Kept while the page is open, so coming back from a lesson finds the list as it was.
const kept = { q: '', side: '', level: '' };

function Index() {
  useTitle('Openings');
  const [find, setFind] = useState(() => ({ ...kept })); // a copy, as `set` changes `kept` itself
  // The list follows a moment later: many boards take time to draw, and typing should not wait for them.
  const { q, side, level } = useDeferredValue(find);
  const set = (change) => {
    Object.assign(kept, change);
    setFind({ ...kept });
  };
  const place = usePlace('openings');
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
  const groups = Object.entries(Object.groupBy(list, (l) => l.group)).sort(
    ([, [a]], [, [b]]) => b.side.localeCompare(a.side), // White first
  );
  return (
    <main className="home openings" {...place}>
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
            value={find.q}
            onChange={(e) => set({ q: e.target.value })}
          />
          <Select
            label="Side"
            options={{ '': 'Both sides', white: 'You play White', black: 'You play Black' }}
            value={find.side}
            onChange={(v) => set({ side: v })}
          />
          <Select
            label="Level"
            options={{ '': 'Any level', ...Object.fromEntries(LEVELS.map((x) => [x, x])) }}
            value={find.level}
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
                <Row lesson={l} name={l.name} done={done} pictured />
                {!narrow && <Variations list={ALL.filter((v) => v.family === l.id && v.id !== l.id)} done={done} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

// Where the lesson ends, with its last move lit up.
const LastMove = memo(({ lesson }) => {
  const { fen, to } = lessonSteps(lesson.moves).at(-1);
  return <Mini fen={fen} from="a8" to="h1" hot={to} flip={lesson.side === 'black'} />;
});

function Row({ lesson, name, done, pictured }) {
  return (
    <a href={`#/openings/${lesson.id}`} className={pictured ? 'pictured' : undefined}>
      {pictured && (
        <span className="art whole">
          <LastMove lesson={lesson} />
        </span>
      )}
      <span className="foe">
        <strong>{name}</strong>
        {pictured && <span>{numbered(lesson.starts[0])}</span>}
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
        {plural(list.length, 'variation')}
        {learned > 0 && `, ${learned} learned`}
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
