import { BookOpen, Check, ChessPawn, ChevronRight, Flag, Swords, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Mini } from '../components/Cards.jsx';
import { Ring } from '../components/Ring.jsx';
import { ATTACKS, BASICS, ENDGAMES, HABITS, MOVES } from '../content/basics.js';
import { useSettings } from '../lib/settings.js';
import { finished } from '../lib/train.js';
import { pictureOf } from './picture.js';

const COURSES = [
  { name: 'How the pieces move', about: 'The rules, one piece at a time.', items: MOVES, Icon: ChessPawn },
  { name: 'The basics', about: 'The ideas behind most mistakes.', items: BASICS, Icon: BookOpen },
  {
    name: 'Beginner mistakes to avoid',
    about: 'Habits that lose games early, and what to do instead.',
    items: HABITS,
    Icon: TriangleAlert,
    more: (
      <>
        More mistakes to avoid: <a href="#/train/hanging">leaving pieces free to take</a>,{' '}
        <a href="#/train/safe">missing what your opponent can take</a>, <a href="#/train/trade">bad trades</a> and{' '}
        <a href="#/train/m-check">stalemate when you are winning</a>.
      </>
    ),
  },
  {
    name: 'Attacks to aim for and watch out for',
    about: 'Famous ones like the Fried Liver: how to play them, and how to stop them.',
    items: ATTACKS,
    Icon: Swords,
    more: (
      <>
        See also <a href="#/train/h-scholar">Scholar’s Mate</a> and <a href="#/train/back-rank">back-rank checkmate</a>.
        Every <a href="#/openings">opening lesson</a> has traps to use and to avoid too.
      </>
    ),
  },
  {
    name: 'Endgames against the engine',
    about: 'Finish the games you are winning.',
    items: ENDGAMES,
    Icon: Flag,
  },
];
const countOf = ({ items }, done) => items.filter((x) => done[x.id]).length;

let picked = null; // stays chosen while the player is in a lesson

// The course under way, else the first unfinished one. Only beginners start with the rules.
function firstCourse(done, simple) {
  const left = COURSES.filter((c) => countOf(c, done) < c.items.length);
  return left.find((c) => countOf(c, done)) ?? left.find((c) => simple || c.items !== MOVES) ?? COURSES[0];
}

// The courses in a list, with the lessons of the chosen one beside it, or below its name on a phone.
export default function Courses() {
  const done = finished();
  const { simple } = useSettings();
  const [open, setOpen] = useState(() => picked ?? firstCourse(done, simple));
  const choose = (course, button) => {
    picked = course;
    flushSync(() => setOpen(course));
    // On a phone the lessons that close above would carry the pressed name out of sight.
    button.scrollIntoView({ block: 'nearest' });
  };
  return (
    <div className="courses">
      {COURSES.map((course) => {
        const { name, items, Icon } = course;
        const n = countOf(course, done);
        const all = n === items.length;
        const chosen = course === open;
        return [
          <button key={name} aria-expanded={chosen} onClick={(e) => choose(course, e.currentTarget)}>
            <Ring share={n / items.length}>{all ? <Check /> : <Icon />}</Ring>
            <span>
              <strong>{name}</strong>
              <small>{all ? 'All done' : `${n} of ${items.length} done`}</small>
            </span>
            <ChevronRight aria-hidden="true" />
          </button>,
          chosen && <Lessons key="lessons" {...course} done={done} />,
        ];
      })}
    </div>
  );
}

const Lessons = ({ name, about, items, more, done }) => (
  <div className="course-lessons">
    <h3>{name}</h3>
    <p>{about}</p>
    <ul>
      {items.map((x) => (
        <li key={x.id}>
          <a href={`#/train/${x.id}`}>
            <span className="flat">
              <Mini {...pictureOf(x)} />
            </span>
            <span>
              <strong>{x.name}</strong>
              <span>{x.about}</span>
            </span>
            {done[x.id] ? <b>Done</b> : <ChevronRight aria-hidden="true" />}
          </a>
        </li>
      ))}
    </ul>
    {more && <p className="odds">{more}</p>}
  </div>
);
