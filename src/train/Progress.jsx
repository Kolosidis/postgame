import { Target, TrendingDown, TrendingUp } from 'lucide-react';
import { Mini } from '../components/Cards.jsx';
import { Ring } from '../components/Ring.jsx';
import { Tile } from '../components/Tile.jsx';
import { usualLevel } from '../chess/level.js';
import { BASICS } from '../content/basics.js';
import { levels, TOPICS, weakSpot } from '../lib/puzzles.js';
import { averages, gameLog, weeks } from '../lib/train.js';
import { plural } from '../lib/words.js';
import { pictureOf } from './picture.js';

const ENOUGH = 3; // games before there is a chart

// How the player is doing: a card for each number, one thing to work on, and the reviewed games.
export default function Progress() {
  const games = gameLog().slice(-30);
  const [now, before] = weeks();
  const shown = now ?? before ?? averages(games);
  return (
    <div className="progress">
      {shown && (
        <p className="odds">
          {now
            ? `Your last seven days: ${plural(now.games, 'game')} reviewed`
            : before
              ? 'No games from this week reviewed yet. These are the numbers of the week before.'
              : `No games from the last two weeks reviewed yet. These are the numbers of ${plural(games.length, 'older game')}.`}
        </p>
      )}
      <div className="tiles">
        {shown && <Accuracy games={games} shown={shown} before={now && before} />}
        {shown && <Mistakes games={games} shown={shown} before={now && before} />}
        <PuzzleLevel />
      </div>
      {shown && <WorkOn />}
      <Games games={games} />
    </div>
  );
}

// How a number changed: an arrow up or down, and the words.
const Trend = ({ change, children }) => {
  const Icon = change > 0 ? TrendingUp : TrendingDown;
  return (
    <>
      <Icon size="1.15em" aria-hidden="true" /> {children}
    </>
  );
};

const date = (g) => g.date.split(' ')[0].replaceAll('.', '-');
const tipOf = (g) =>
  `${g.result} against ${g.foe}, ${date(g)}: accuracy ${g.accuracy.toFixed(1)}, ${plural(g.serious, 'serious mistake')}`;

function Accuracy({ games, shown, before }) {
  const change = before && shown.accuracy - before.accuracy;
  return (
    <Tile
      name="Accuracy"
      value={shown.accuracy.toFixed(1)}
      chart={
        games.length >= ENOUGH && (
          <LineChart
            low={Math.min(80, Math.floor(Math.min(...games.map((g) => g.accuracy)) / 10) * 10)}
            high={100}
            points={games.map((g) => ({ key: g.route, href: g.route, tip: tipOf(g), value: g.accuracy }))}
          />
        )
      }
    >
      {!before ? (
        `average of ${plural(shown.games, 'game')}`
      ) : Math.abs(change) < 1 ? (
        'about the same as the week before'
      ) : (
        <Trend change={change}>
          {Math.abs(change).toFixed(1)} {change > 0 ? 'better' : 'lower'} than the week before
        </Trend>
      )}
    </Tile>
  );
}

function Mistakes({ games, shown, before }) {
  const [value, old] = [shown, before].map((x) => x?.serious.toFixed(1));
  const most = Math.max(1, ...games.map((g) => g.serious));
  return (
    <Tile
      name="Serious mistakes a game"
      value={value}
      chart={
        games.length >= ENOUGH && (
          <div className="chart bars" aria-hidden="true">
            <span className="top-label">{most}</span>
            <span className="low-label">0</span>
            {games.map((g, i) => (
              <a key={g.route} href={g.route} tabIndex={-1} className={side(i, games.length)} data-tip={tipOf(g)}>
                <i style={{ height: `${(g.serious / most) * 100}%` }} />
              </a>
            ))}
          </div>
        )
      }
    >
      {!before ? (
        `in ${plural(shown.games, 'game')}`
      ) : value === old ? (
        'the same as the week before'
      ) : (
        <Trend change={value - old}>
          {value - old > 0 ? 'up' : 'down'} from {old} the week before
        </Trend>
      )}
    </Tile>
  );
}

// The level of the puzzle trainer, day by day.
function PuzzleLevel() {
  const days = levels().slice(-30);
  if (!days.length) return null;
  const all = days.map(([, level]) => level);
  const best = Math.max(...all);
  const dayName = (day) =>
    new Date(day * 86400000).toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return (
    <Tile
      name="Puzzle level"
      value={all.at(-1)}
      chart={
        days.length > 1 && (
          <LineChart
            low={Math.floor(Math.min(...all) / 100) * 100}
            high={Math.ceil((best + 1) / 100) * 100}
            points={days.map(([day, level]) => ({
              key: day,
              href: '#/train/puzzles',
              tip: `${dayName(day)}: level ${level}`,
              value: level,
            }))}
          />
        )
      }
    >
      {days.length > 1 ? `The highest was ${best}.` : 'The chart starts on your second day of puzzles.'}
    </Tile>
  );
}

// What goes wrong most often, with puzzles about it.
function WorkOn() {
  const spot = weakSpot();
  const lesson = BASICS.find((x) => x.id === spot);
  return (
    <div className="card wide">
      {lesson ? (
        <span className="flat">
          <Mini {...pictureOf(lesson)} />
        </span>
      ) : (
        <Ring share={0}>
          <Target />
        </Ring>
      )}
      <div>
        <p className="odds">One thing to work on</p>
        <strong>{spot ? TOPICS[spot].name : 'Nothing stands out yet'}</strong>
      </div>
      <div className="actions">
        {spot && (
          <a className="button primary" href={`#/train/puzzles-${spot}`}>
            Practise {TOPICS[spot].name.toLowerCase()}
          </a>
        )}
        <a className={spot ? 'button' : 'button primary'} href="#/">
          Review a game
        </a>
      </div>
    </div>
  );
}

// The reviewed games in words and as a table, or how many are missing for a chart.
function Games({ games }) {
  if (games.length < ENOUGH)
    return (
      <div className="card wide">
        <Ring share={games.length / ENOUGH}>
          <small>
            {games.length} of {ENOUGH}
          </small>
        </Ring>
        <div>
          <p>
            <strong>
              Review {games.length ? `${ENOUGH - games.length} more of your games` : 'three of your games'}
            </strong>{' '}
            to see a chart of your accuracy and mistakes.
          </p>
          <p className="odds">
            <strong>Patterns</strong>, next to your game list, reviews 10 or 20 at once.
          </p>
        </div>
      </div>
    );
  const half = Math.min(10, Math.floor(games.length / 2));
  const before = averages(games.slice(-2 * half, -half)).accuracy;
  const recent = averages(games.slice(-half)).accuracy;
  const change = recent - before;
  const usual = usualLevel(gameLog());
  return (
    <div className="card games-table">
      {usual && (
        <p>
          In your last {usual.games} rated games you played like{' '}
          <b className="stat">
            <small>about</small> {usual.rating}
          </b>
        </p>
      )}
      {half >= 3 && (
        <p>
          <strong>
            {Math.abs(change) < 1
              ? 'About the same as before.'
              : change > 0
                ? 'You are improving.'
                : 'A little lower than before.'}
          </strong>{' '}
          Your last {half} games averaged {recent.toFixed(1)} accuracy, the {half} before them {before.toFixed(1)}.
        </p>
      )}
      <p className="odds">Oldest on the left, newest on the right. Pick a game to open its review.</p>
      <details>
        <summary>Show as a table</summary>
        <table className="stats">
          <thead>
            <tr>
              <th scope="col">Game</th>
              <th scope="col">Accuracy</th>
              <th scope="col">Serious mistakes</th>
            </tr>
          </thead>
          <tbody>
            {games.toReversed().map((g) => (
              <tr key={g.route}>
                <th scope="row">
                  <a href={g.route}>
                    {g.result} vs {g.foe}
                  </a>{' '}
                  <small>{date(g)}</small>
                </th>
                <td>{g.accuracy.toFixed(1)}</td>
                <td>{g.serious}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

const middle = (i, count) => ((i + 0.5) / count) * 100;
// Which way a point's label opens, so that it stays inside the chart.
const side = (i, count) => (i < count / 3 ? 'left' : i > (count * 2) / 3 ? 'right' : 'mid');

// `points`: [{ key, href, tip, value }], oldest first.
function LineChart({ points, low, high }) {
  const y = (value) => 100 - ((value - low) / (high - low)) * 100;
  return (
    <div className={points.length > 15 ? 'chart dense' : 'chart'}>
      <span className="top-label">{high}</span>
      <span className="low-label">{low}</span>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={points.map((p, i) => `${middle(i, points.length)},${y(p.value)}`).join(' ')} />
      </svg>
      {points.map((p, i) => (
        <a key={p.key} href={p.href} className={side(i, points.length)} aria-label={p.tip} data-tip={p.tip}>
          <i style={{ top: `${y(p.value)}%` }} />
        </a>
      ))}
    </div>
  );
}
