import Back from '../components/Back.jsx';
import { Cards } from '../components/Cards.jsx';
import { usePieces } from '../components/pieces.jsx';
import { Ring } from '../components/Ring.jsx';
import { useTitle } from '../lib/title.js';
import { todaysPlan, WALK } from '../lib/train.js';
import { plural } from '../lib/words.js';
import { PLAY, RUSH, SQUARES } from './links.jsx';
import Plan, { STEP } from './Plan.jsx';

// The end of the plan: the streak, what was done today, and what else there is to do.
export default function Done() {
  useTitle('Today’s results');
  const { next, steps, streak, queens } = todaysPlan();
  return (
    <main className="home openings">
      <div className={next ? 'start' : undefined}>
        <p className="back">
          <Back />
        </p>
        {next && <h1>Today’s plan is not finished yet</h1>}
      </div>
      {next ? (
        <Plan />
      ) : (
        <>
          <div className="finish">
            <Streak streak={streak} queens={queens} />
            <ul className="card results">
              {steps.map((step) => (
                <Result key={step.kind} {...step} />
              ))}
            </ul>
            <p className="odds">A new plan is ready tomorrow. What you missed today comes back too.</p>
          </div>
          <section>
            <h2>Still in the mood?</h2>
            <Cards slim items={[PLAY, RUSH, SQUARES]} />
          </section>
        </>
      )}
    </main>
  );
}

// Each day in a row moves a pawn one square. On the last one it becomes a queen, and the next day a new pawn starts.
function Streak({ streak, queens }) {
  const { wP: Pawn, wQ: Queen } = usePieces();
  const at = (streak - 1) % WALK;
  const left = WALK - 1 - at;
  return (
    <div className="card">
      <div className="head">
        <div>
          <h1>{streak > 1 ? `${streak} days in a row.` : 'Done for today.'} Well played!</h1>
          <p className="lead">
            {left
              ? `Every day you finish moves your pawn one square. ${left === 1 ? 'One more day' : `${left} more days`} and it becomes a queen.`
              : 'Your pawn has become a queen! Tomorrow a new one starts on the first square.'}
          </p>
        </div>
        {queens > 0 && (
          <p className="queens">
            <Queen /> {plural(queens, 'queen')} so far
          </p>
        )}
      </div>
      <div className="walk" aria-hidden="true">
        {[...Array(WALK).keys()].map((i) => (
          <span key={i} className={i < at ? 'past' : i === at ? 'now' : undefined}>
            <small>
              {i === at && 'Day '}
              {streak - at + i}
            </small>
            {i === WALK - 1 ? <Queen /> : i === at && <Pawn />}
          </span>
        ))}
      </div>
    </div>
  );
}

function Result({ kind, count, right }) {
  const [name, , Icon] = STEP[kind];
  const counted = right !== undefined;
  return (
    <li>
      <Ring share={counted ? right / count : 1}>
        <Icon />
      </Ring>
      <span>
        <strong>{counted ? `${right} of ${count} right` : 'Done'}</strong>
        <small>{name}</small>
      </span>
    </li>
  );
}
