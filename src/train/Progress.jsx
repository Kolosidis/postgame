import { levels, TOPICS, weakSpot } from '../lib/puzzles.js';
import { gameLog, weeks } from '../lib/train.js';
import { plural } from '../lib/words.js';

// How the player is doing: the last week, the reviewed games and the puzzle level.
export default function Progress() {
  return (
    <>
      <Week />
      <Games />
      <PuzzleLevel />
    </>
  );
}

// The last seven days next to the seven before, and one thing to work on.
function Week() {
  const [now, before] = weeks();
  const spot = weakSpot();
  if (!now && !before) return null;
  const change = now && before && now.accuracy - before.accuracy;
  return (
    <div className="card progress">
      <h3>Your last seven days</h3>
      {now ? (
        <p>
          <strong>
            {plural(now.games, 'game')} reviewed, {now.accuracy.toFixed(1)} average accuracy.
          </strong>{' '}
          {before &&
            (Math.abs(change) < 1
              ? 'About the same as the week before. '
              : `That is ${Math.abs(change).toFixed(1)} ${change > 0 ? 'better' : 'lower'} than the week before. `)}
          You made {now.serious.toFixed(1)} serious mistakes a game{before && `, against ${before.serious.toFixed(1)}`}.
        </p>
      ) : (
        <p>No games from this week reviewed yet. The week before you averaged {before.accuracy.toFixed(1)} accuracy.</p>
      )}
      {spot && (
        <p>
          One thing to work on: <strong>{TOPICS[spot].name.toLowerCase()}</strong>.
        </p>
      )}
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

const middle = (i, count) => ((i + 0.5) / count) * 100;
// Which way a point's label opens, so that it stays inside the chart.
const side = (i, count) => (i < count / 3 ? 'left' : i > (count * 2) / 3 ? 'right' : 'mid');

// `points`: [{ key, href, tip, value }], oldest first.
function LineChart({ points, low, high }) {
  const y = (value) => 100 - ((value - low) / (high - low)) * 100;
  return (
    <div className="chart">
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

// The level of the puzzle trainer, day by day.
function PuzzleLevel() {
  const days = levels().slice(-30);
  if (!days.length) return null;
  const now = days.at(-1)[1];
  if (days.length < 2)
    return (
      <div className="card progress">
        <h3>Puzzle level</h3>
        <p>Your level is {now}. The chart starts on your second day of puzzles.</p>
      </div>
    );
  const all = days.map(([, level]) => level);
  const best = Math.max(...all);
  const date = (day) =>
    new Date(day * 86400000).toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return (
    <div className="card progress">
      <h3>Puzzle level</h3>
      <p>
        Now {now}. The highest was {best}.
      </p>
      <LineChart
        low={Math.floor(Math.min(...all) / 100) * 100}
        high={Math.ceil((best + 1) / 100) * 100}
        points={days.map(([day, level]) => ({
          key: day,
          href: '#/train/puzzles',
          tip: `${date(day)}: level ${level}`,
          value: level,
        }))}
      />
    </div>
  );
}

const mean = (list) => list.reduce((t, x) => t + x, 0) / list.length;
const accuracyOf = (games) => mean(games.map((g) => g.accuracy));

// Accuracy and serious mistakes in the last 30 reviewed games.
function Games() {
  const games = gameLog().slice(-30);
  if (games.length < 3)
    return (
      <p className="lead">
        Review {games.length ? `${3 - games.length} more of your games` : 'three of your games'} to see a chart of your
        accuracy and mistakes. <strong>Patterns</strong>, next to your game list, reviews 10 or 20 at once.
      </p>
    );
  const half = Math.min(10, Math.floor(games.length / 2));
  const before = accuracyOf(games.slice(-2 * half, -half));
  const recent = accuracyOf(games.slice(-half));
  const change = recent - before;
  const most = Math.max(1, ...games.map((g) => g.serious));
  const date = (g) => g.date.split(' ')[0].replaceAll('.', '-');
  const tip = (g) =>
    `${g.result} against ${g.foe}, ${date(g)}: accuracy ${g.accuracy.toFixed(1)}, ${plural(g.serious, 'serious mistake')}`;
  return (
    <div className="card progress">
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
      <h3>Accuracy per game</h3>
      <LineChart
        low={Math.min(80, Math.floor(Math.min(...games.map((g) => g.accuracy)) / 10) * 10)}
        high={100}
        points={games.map((g) => ({ key: g.route, href: g.route, tip: tip(g), value: g.accuracy }))}
      />
      <h3>Serious mistakes per game</h3>
      <div className="chart bars" aria-hidden="true">
        <span className="top-label">{most}</span>
        <span className="low-label">0</span>
        {games.map((g, i) => (
          <a key={g.route} href={g.route} tabIndex={-1} className={side(i, games.length)} data-tip={tip(g)}>
            <i style={{ height: `${(g.serious / most) * 100}%` }} />
          </a>
        ))}
      </div>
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
