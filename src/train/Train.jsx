import { lazy, Suspense } from 'react';
import PageGhost from '../components/PageGhost.jsx';
import { ATTACKS, BASICS, ENDGAMES, HABITS, MOVES } from '../content/basics.js';
import Basic, { COURSE } from './Basic.jsx';
import { BotsArt, Cards, Mini, RushArt, SquaresArt } from '../components/Cards.jsx';
import Endgame from './Endgame.jsx';
import Plan, { Done } from './Plan.jsx';
import Practice, { DAILY } from './Practice.jsx';
import Progress from './Progress.jsx';
import { saveSettings, useSettings } from '../lib/settings.js';
import { cardStats, dueCards, finished } from '../lib/train.js';
import { useTitle } from '../lib/title.js';
import { plural } from '../lib/words.js';

const Puzzles = lazy(() => import('./Puzzles.jsx')); // brings its positions along
const Timed = lazy(() => import('./Timed.jsx')); // and so does this

export default function Train({ id }) {
  const basic = COURSE.find((b) => b.id === id);
  const endgame = ENDGAMES.find((e) => e.id === id);
  if (id === 'practice') return <Practice />;
  if (id === 'done') return <Done />;
  if (id === 'rush' || id === 'squares')
    return (
      <Suspense fallback={<PageGhost page={{ name: 'train', id }} />}>
        <Timed key={id} id={id} />
      </Suspense>
    );
  if (id === 'safe' || /^puzzles(-|$)/.test(id))
    return (
      <Suspense fallback={<PageGhost page={{ name: 'train', id }} />}>
        <Puzzles topic={id.replace(/^puzzles-?/, '')} />
      </Suspense>
    );
  if (basic) return <Basic key={id} lesson={basic} />;
  if (endgame) return <Endgame key={id} game={endgame} />;
  return <Index />;
}

// The pictures on the cards: a back-rank checkmate, and a queen about to step where a knight can take it.
const MATE = { fen: '6k1/5ppp/8/3R4/8/8/8/6K1', from: 'c8', to: 'h5', hot: 'd5', arrows: ['d5d8'] };
const TAKEN = { fen: '8/5pk1/5n2/4p3/2Q5/8/8/8', from: 'b7', to: 'g4', hot: 'e4', arrows: ['c4e4'] };

function Index() {
  useTitle('Train');
  const settings = useSettings();
  const due = dueCards().length;
  const stats = cardStats();
  const done = finished();
  const list = (items) => (
    <ul className="lessons">
      {items.map((x) => (
        <li key={x.id}>
          <a href={`#/train/${x.id}`}>
            <span className="foe">
              <strong>{x.name}</strong>
              <span>{x.about}</span>
            </span>
            <span className="meta">{done[x.id] && <b>Done</b>}</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <main className="home openings">
      <div className="trainhead">
        <div className="start">
          <h1>Train</h1>
          <p className="lead">
            Practise your own mistakes, learn the ideas behind them, and finish the games you are winning.
          </p>
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.simple}
            onChange={(e) => saveSettings({ ...settings, simple: e.target.checked })}
          />{' '}
          <span>
            <strong>Beginner mode</strong> Moves in words, no engine numbers, and only the three moments that matter
            most in each game.
          </span>
        </label>
      </div>
      <section>
        <Plan />
      </section>
      <section>
        <h2>Practise and play</h2>
        <Cards
          items={[
            [
              '#/train/puzzles',
              <Mini {...MATE} />,
              'Puzzles',
              'Thousands of positions from real games, by topic or mixed.',
            ],
            [
              '#/train/safe',
              <Mini {...TAKEN} />,
              'Is this move safe?',
              'Spot the move that loses a piece, before you play it.',
            ],
            ['#/train/rush', <RushArt />, 'Puzzle rush', 'As many puzzles as you can in three minutes.'],
            ['#/train/squares', <SquaresArt />, 'Find the square', 'Learn names like e4 and f7, one minute at a time.'],
            [
              '#/play',
              <BotsArt />,
              'Play bots',
              'Twelve bots, rated from 400 to full strength. Review the game afterwards.',
            ],
          ]}
        />
      </section>
      <section>
        <h2>From your own games</h2>
        <div className="card">
          {due > 0 ? (
            <>
              <p>
                <strong>{plural(due, 'position')} ready.</strong> Find the move you missed in the game.
              </p>
              <a className="button primary" href="#/train/practice">
                Practise {Math.min(DAILY, due)} now
              </a>
            </>
          ) : stats.total ? (
            <>
              <p>
                <strong>Nothing left for today.</strong>{' '}
                {stats.next === null
                  ? 'You have learned every position. Review more games to add new ones.'
                  : `The next one comes back ${stats.next === 1 ? 'tomorrow' : `in ${stats.next} days`}. Reviewing more games adds new ones.`}
              </p>
              <a className="button" href="#/">
                Review a game
              </a>
            </>
          ) : (
            <>
              <p>Review one of your games, and the positions where you went wrong will wait for you here.</p>
              <a className="button primary" href="#/">
                Pick a game
              </a>
            </>
          )}
          {stats.total > 0 && (
            <p className="odds">
              {plural(stats.total, 'position')} saved, {stats.learned} learned. Solve one six times in a row and it
              counts as learned.
            </p>
          )}
        </div>
      </section>
      <section>
        <h2>Lessons</h2>
        {[
          ['How the pieces move', 'The rules, one piece at a time.', MOVES],
          ['The basics', 'The ideas behind most mistakes.', BASICS],
          ['Beginner mistakes to avoid', 'Habits that lose games early, and what to do instead.', HABITS],
          [
            'Attacks to aim for and watch out for',
            'Famous ones like the Fried Liver: how to play them, and how to stop them.',
            ATTACKS,
          ],
          ['Endgames against the engine', 'Finish the games you are winning.', ENDGAMES],
        ].map(([name, about, items]) => {
          const n = items.filter((x) => done[x.id]).length;
          // Open while under way. A new player in beginner mode starts with the rules.
          const open = (n > 0 && n < items.length) || (items === MOVES && settings.simple && !n);
          return (
            <details key={name} className="course" open={open}>
              <summary>
                <strong>{name}</strong>{' '}
                <small>{n === items.length ? 'All done' : `${n} of ${items.length} done`}</small>
                <span>{about}</span>
              </summary>
              {list(items)}
              {items === ATTACKS && (
                <p className="odds">
                  See also <a href="#/train/h-scholar">Scholar’s Mate</a> and{' '}
                  <a href="#/train/back-rank">back-rank checkmate</a>. Every <a href="#/openings">opening lesson</a> has
                  traps to use and to avoid too.
                </p>
              )}
              {items === HABITS && (
                <p className="odds">
                  More mistakes to avoid: <a href="#/train/hanging">leaving pieces free to take</a>,{' '}
                  <a href="#/train/safe">missing what your opponent can take</a>, <a href="#/train/trade">bad trades</a>{' '}
                  and <a href="#/train/m-check">stalemate when you are winning</a>.
                </p>
              )}
            </details>
          );
        })}
      </section>
      <section>
        <h2>Your progress</h2>
        <Progress />
      </section>
    </main>
  );
}
