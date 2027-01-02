import { useMemo } from 'react';
import { percent, plural } from '../lib/words.js';
import Flow from './Flow.jsx';
import Plot, { Legend, PERCENTS } from './Plot.jsx';
import { hardestOf, PARTS, partsOf, turningOf } from './stats.js';
import { useReviewed } from './useStats.js';

// Where games are won and lost: the way to the result, an average game move by move, and how leads end.
export default function Turning({ views }) {
  const { flow, won, saved, time, clock } = useMemo(() => turningOf(views), [views]);
  const [ahead, level, behind] = flow.map((results) => results[2]);
  const lost = ahead + level + behind;
  return (
    <>
      <section>
        <h2 className="headline">{lost ? 'Where your losses begin' : 'You lost none of these games'}</h2>
        <p className="lead">
          {lost > 0 &&
            `In your ${lost === 1 ? 'loss' : `${lost} losses`} you were behind ${times(behind)}, level ${times(level)} and ahead ${times(ahead)} at move 15. `}
          What counts are the pieces and pawns on the board.
        </p>
        <Flow flow={flow} />
      </section>
      <MoveByMove views={views} clock={clock} />
      <section>
        <h2>Do you finish the job?</h2>
        <p className="lead">
          Games in which one side was a rook or more ahead for at least three moves, and the clock.
        </p>
        <div className="endings">
          <Count {...won} good name="winning games won">
            {plural(won.total, 'game')} in which you were a rook or more ahead.
          </Count>
          <Count {...saved} good name="lost games saved">
            {plural(saved.total, 'game')} in which you were a rook or more behind.
          </Count>
          <Count {...time} name="losses on time">
            {time.total === 1 ? '1 loss' : `${time.total} losses`}.{' '}
            {time.of > 0 && `You had more pieces in ${time.up} of them.`}
          </Count>
        </div>
      </section>
    </>
  );
}
const times = (n) => (n === 1 ? 'once' : `${n} times`);

// An average game from the first move to the last. Everything stands above the same moves.
function MoveByMove({ views, clock }) {
  const reviewed = useReviewed(views);
  const parts = useMemo(() => partsOf(reviewed?.moves ?? []), [reviewed]);
  const known = parts.filter(Boolean);
  const hardest = hardestOf(parts);
  if (!clock.length && !known.length) return reviewed && <ReviewMore />;
  const last = clock.at(-1);
  const end = (i) => (i + 1) / PARTS.length;
  const left = (who) => [[0, 1], ...clock.map((c, i) => [end(i), c[who]])];
  const low = Math.min(50, ...known.flatMap((p) => [p.me, p.foe]).map((a) => Math.floor(a / 10) * 10));
  const accuracy = (who) =>
    parts.flatMap((p, i) => (p ? [[(i + 0.5) / PARTS.length, (p[who] - low) / (100 - low)]] : []));
  const worst = Math.max(...known.map((p) => p.serious), 0.01);
  return (
    <section>
      <h2>
        {hardest === null
          ? 'Your average game'
          : `Moves ${PARTS[hardest].split('–')[0]} to ${PARTS[hardest + 1].split('–')[1] ?? 'the end'} are your hardest`}
      </h2>
      <p className="lead">An average game of yours from the first move to the last, five moves at a time.</p>
      <div className="movebymove">
        {hardest !== null && (
          <i className="hardest" style={{ '--from': hardest / PARTS.length, '--share': 2 / PARTS.length }} />
        )}
        {clock.length > 0 && (
          <div>
            <h3>Time left</h3>
            <Plot
              label={`Time left after move ${clock.length * 5}: you ${percent(last.me)}, your opponents ${percent(last.foe)}`}
              ticks={PERCENTS}
              lines={[
                { name: 'theirs', points: left('foe') },
                { name: 'mine', points: left('me') },
              ]}
            />
          </div>
        )}
        {known.length > 0 && (
          <>
            <div>
              <h3>Accuracy</h3>
              <Plot
                label={parts
                  .flatMap((p, i) =>
                    p ? [`Moves ${PARTS[i]}: you ${p.me.toFixed(0)}, your opponents ${p.foe.toFixed(0)}`] : [],
                  )
                  .join('. ')}
                ticks={[
                  [0, low],
                  [1, 100],
                ]}
                lines={[
                  { name: 'theirs', points: accuracy('foe') },
                  { name: 'mine', points: accuracy('me') },
                ]}
              />
            </div>
            <div>
              <h3>Serious mistakes in every 100 moves</h3>
              <div className="columns">
                {parts.map((p, i) => (
                  <span key={PARTS[i]}>
                    {p && (
                      <>
                        {Math.round(p.serious * 100)}
                        <i style={{ height: `${(p.serious / worst) * 90}px` }} />
                      </>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
        <p className="partnames">
          {PARTS.map((name) => (
            <span key={name}>{name.split('–')[0]}</span>
          ))}
        </p>
      </div>
      <Legend
        items={[
          ['mine', 'You'],
          ['theirs', 'Your opponents'],
        ]}
      />
      {known.length > 0 ? (
        <p className="odds">
          Accuracy and mistakes come from {plural(reviewed.games, 'reviewed game')} of this period, the clock from all
          games with clock times.
        </p>
      ) : (
        reviewed && <ReviewMore />
      )}
    </section>
  );
}

const ReviewMore = () => (
  <p className="odds">
    Review a few games of this period to see your accuracy and mistakes here too. <strong>Patterns</strong>, next to
    your <a href="#/">game list</a>, reviews 10 or 20 at once.
  </p>
);

const MOST = 120; // squares

// A share of the games as squares. With many games a square stands for several.
function Count({ of, total, name, good, children }) {
  const each = Math.ceil(total / MOST);
  const squares = Math.round(total / each) || 0;
  const full = Math.round(of / each) || 0;
  return (
    <div>
      <p>
        <b>{total ? percent(of / total) : '–'}</b> {name}
      </p>
      {total > 0 && (
        <div className={good ? 'squares good' : 'squares'} role="img" aria-label={`${of} of ${total}`}>
          {[...Array(squares).keys()].map((i) => (
            <i key={i} className={i < full ? 'full' : undefined} />
          ))}
        </div>
      )}
      <small>
        {of} of {children} {each > 1 && `A square is ${each} games.`}
      </small>
    </div>
  );
}
