import { RotateCcw } from 'lucide-react';
import { lazy, Suspense } from 'react';
import PageGhost from '../components/PageGhost.jsx';
import { Ring } from '../components/Ring.jsx';
import { ENDGAMES } from '../content/basics.js';
import Basic, { COURSE } from './Basic.jsx';
import { BotsArt, Cards, Mini, RushArt, SquaresArt } from '../components/Cards.jsx';
import Courses from './Courses.jsx';
import Endgame from './Endgame.jsx';
import Plan, { Done } from './Plan.jsx';
import Practice, { DAILY } from './Practice.jsx';
import Progress from './Progress.jsx';
import { usePlace } from '../lib/place.js';
import { saveSettings, useSettings } from '../lib/settings.js';
import { cardStats, dueCards } from '../lib/train.js';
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
  const place = usePlace('train');
  return (
    <main className="home openings" {...place}>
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
        <OwnMistakes />
      </section>
      <section>
        <h2>Lessons</h2>
        <Courses />
      </section>
      <section>
        <h2>Your progress</h2>
        <Progress />
      </section>
    </main>
  );
}

// The positions saved from the player's own games: what waits today, and how many are learned.
function OwnMistakes() {
  const due = dueCards().length;
  const { total, learned, next } = cardStats();
  const [title, text, href, action] = due
    ? [
        `${plural(due, 'position')} ready.`,
        'Find the move you missed in the game.',
        '#/train/practice',
        `Practise ${Math.min(DAILY, due)} now`,
      ]
    : total
      ? [
          'Nothing left for today.',
          next === null
            ? 'You have learned every position. Review more games to add new ones.'
            : `The next one comes back ${next === 1 ? 'tomorrow' : `in ${next} days`}. Reviewing more games adds new ones.`,
          '#/',
          'Review a game',
        ]
      : [
          'Nothing saved yet.',
          'Review one of your games, and the positions where you went wrong will wait for you here.',
          '#/',
          'Pick a game',
        ];
  return (
    <div className="card wide">
      <Ring share={total && learned / total}>
        <RotateCcw />
      </Ring>
      <div>
        <p>
          <strong>{title}</strong> {text}
        </p>
        {total > 0 && (
          <p className="odds">
            {plural(total, 'position')} saved, {learned} learned. Solve one six times in a row and it counts as learned.
          </p>
        )}
      </div>
      <a className={due || !total ? 'button primary' : 'button'} href={href}>
        {action}
      </a>
    </div>
  );
}
