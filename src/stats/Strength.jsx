import { useState } from 'react';
import { Mini } from '../components/Cards.jsx';
import { dateText, noon } from '../lib/periods.js';
import { gameRoute } from '../lib/route.js';
import { halves, percent, plural } from '../lib/words.js';
import Plot, { Legend, PERCENTS, Spot } from './Plot.jsx';
import { limitOf, RESULTS, strengthOf } from './stats.js';

// How strong the player is: every game, the score against each level, and the openings.
export default function Strength({ views, user, speed }) {
  const s = strengthOf(views);
  if (!s) return <p role="status">These games have no ratings to compare.</p>;
  const { change } = s;
  return (
    <>
      <section>
        <div className="beside">
          <div>
            <h2 className="headline">
              {change ? `${plural(Math.abs(change), 'point')} ${change > 0 ? 'up' : 'down'}` : 'The same rating as'}{' '}
              since {dateText(s.games[0].day)}
            </h2>
            <p className="lead">Every mark is a game. The higher it is, the stronger your opponent was.</p>
          </div>
          <p className="nowrating">
            <span>{speed} rating</span>
            <b>{s.now}</b>
          </p>
        </div>
        <EveryGame key={views.length} games={s.games} best={s.best} user={user} />
      </section>
      {s.levels && <Levels {...s} />}
      {s.openings.length > 0 && <Openings openings={s.openings} />}
    </>
  );
}

const STEP = 100; // rating points between two lines
const DID = { Won: 'Won against', Drew: 'Drew with', Lost: 'Lost to' };

// A mark for each game at the rating of the opponent, and the player's own rating as a line.
function EveryGame({ games, best, user }) {
  const [chosen, setChosen] = useState(games.indexOf(best ?? games.at(-1)));
  const all = games.flatMap((g) => [g.me.rating, g.foe.rating]);
  const low = Math.floor(Math.min(...all) / STEP) * STEP;
  const high = Math.ceil((Math.max(...all) + 1) / STEP) * STEP;
  const x = (i) => (i + 0.5) / games.length;
  const y = (rating) => (rating - low) / (high - low);
  const every = Math.ceil((high - low) / STEP / 5) * STEP; // five lines at most
  const ticks = [];
  for (let rating = low; rating <= high; rating += every) ticks.push([y(rating), rating]);
  const { foe, result, day, game } = games[chosen];
  return (
    <>
      <div className="everygame">
        <Plot
          label={`${plural(games.length, 'game')} by date and rating of the opponent. Your own rating went from ${games[0].me.rating} to ${games.at(-1).me.rating}.`}
          ticks={ticks}
          dots={RESULTS.map((name) => ({
            name,
            points: games.flatMap((g, i) => (g.result === name ? [[x(i), y(g.foe.rating)]] : [])),
          }))}
          lines={[{ name: 'mine', points: games.map((g, i) => [x(i), y(g.me.rating)]) }]}
        >
          <Spot className="chosen" x={x(chosen)} y={y(foe.rating)} />
        </Plot>
        {/* Lies over the chart, so a game can be chosen by mouse, touch and arrow keys. */}
        <input
          type="range"
          aria-label="Choose a game"
          aria-valuetext={`${DID[result]} ${foe.username}, ${foe.rating}`}
          min={0}
          max={games.length - 1}
          value={chosen}
          onChange={(e) => setChosen(+e.target.value)}
        />
      </div>
      <p className="months" aria-hidden="true">
        {monthsIn(games).map(([i, name]) => (
          <span key={i} style={{ left: `${(i / games.length) * 100}%` }}>
            {name}
          </span>
        ))}
      </p>
      <Legend
        items={[
          ['Won', 'Won'],
          ['Drew', 'Drawn'],
          ['Lost', 'Lost'],
          ['mine', 'Your rating'],
        ]}
      />
      <p className="chosengame">
        <span>
          {games[chosen] === best && <b>Your best win. </b>}
          {DID[result]} <b>{foe.username}</b> ({foe.rating}) on {dateText(day)}
        </span>
        <a className="button" href={gameRoute(user, game)}>
          Review this game
        </a>
      </p>
    </>
  );
}

// The games a month starts with: [place in the list, name]. A name too close to the one before is left out.
function monthsIn(games) {
  const starts = [];
  for (const [i, { day }] of games.entries()) {
    if (i && day.slice(0, 7) === games[i - 1].day.slice(0, 7)) continue;
    if (starts.length && (i - starts.at(-1)[0]) / games.length < 0.15) continue;
    if (i / games.length > 0.92) break; // no room for its name
    starts.push([i, noon(day).toLocaleDateString('en', { month: 'short' })]);
  }
  return starts;
}

// The score against weaker and stronger opponents, beside what the ratings predict.
function Levels({ games, points, expected, levels }) {
  const more = points - expected;
  const near = Math.abs(more) < 1;
  const limit = limitOf(levels);
  const x = (i) => (i + 0.5) / levels.length;
  const line = (key) => levels.map((l, i) => [x(i), l[key]]);
  return (
    <section>
      <h2>
        {near
          ? 'You score what your rating predicts'
          : `You score ${more > 0 ? 'more' : 'less'} than your rating predicts`}
      </h2>
      <p className="lead">Your score against your opponents, from the weakest to the strongest. A draw counts half.</p>
      <div className="beside">
        <div>
          <Plot
            label={levels
              .map((l) => `Against ${l.rating}: ${percent(l.score)}, expected ${percent(l.expected)}`)
              .join('. ')}
            ticks={PERCENTS}
            lines={[
              { name: 'theirs', points: line('expected') },
              { name: 'mine', points: line('score') },
            ]}
          >
            {levels.map((l, i) => (
              <Spot key={i} className="point" x={x(i)} y={l.score}>
                {percent(l.score)}
              </Spot>
            ))}
          </Plot>
          <p className="partnames" aria-hidden="true">
            {levels.map((l, i) => (
              <span key={i}>{l.rating}</span>
            ))}
          </p>
          <Legend
            items={[
              ['mine', 'Your score'],
              ['theirs', 'Expected from the ratings'],
            ]}
          />
        </div>
        <dl className="keyfacts">
          <div>
            <dt>{near ? 'As expected' : `${Math.abs(more).toFixed(1)} points ${more > 0 ? 'more' : 'less'}`}</dt>
            <dd>
              {halves(points)} from {plural(games.length, 'game')}. Your ratings predict {expected.toFixed(1)}.
            </dd>
          </div>
          <div>
            <dt>{limit ? `About ${Math.round(limit / 10) * 10}` : 'No limit yet'}</dt>
            <dd>
              {limit
                ? 'From this level on you score less than half.'
                : 'You score half or more against your strongest opponents.'}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

const Openings = ({ openings }) => (
  <section>
    <h2>Your openings</h2>
    <p className="lead">
      Your score in the ones you play most. The small number is how far that is above or below what the ratings predict,
      in percentage points.
    </p>
    <ul className="boards flat">
      {openings.map((o) => {
        const gain = Math.round(o.gain * 100);
        return (
          <li key={o.side + o.name}>
            <Mini {...o.board} from="a8" to="h1" />
            <p>
              <b>{percent(o.score)}</b>
              <span>{gain > 0 ? `+${gain}` : String(gain).replace('-', '−')}</span>
            </p>
            <strong>{o.name}</strong>
            <small>
              {plural(o.games, 'game')} as {o.side === 'white' ? 'White' : 'Black'}
            </small>
          </li>
        );
      })}
    </ul>
  </section>
);
