import { Check } from 'lucide-react';
import Back from '../components/Back.jsx';
import { TOPICS, weakSpot } from '../lib/puzzles.js';
import { useTitle } from '../lib/title.js';
import { dueCards, todaysPlan } from '../lib/train.js';

const STEP = {
  mistakes: ['Your own mistakes', '#/train/practice'],
  puzzles: ['Puzzles', '#/train/puzzles-mix'],
  safe: ['Is this move safe?', '#/train/safe'],
  endgame: ['An endgame against the engine', null],
};
// Puzzles are about the player's weak spot, when there is one.
const spot = (kind) => kind === 'puzzles' && weakSpot();
const nameOf = (kind) => STEP[kind][0] + (spot(kind) ? `: ${TOPICS[weakSpot()].name.toLowerCase()}` : '');
const link = (plan, kind = plan.next.kind) =>
  (spot(kind) ? `#/train/puzzles-${weakSpot()}` : STEP[kind][1]) ?? `#/train/${plan.endgame}`;
const days = (n) => (n === 1 ? 'Your first day in a row.' : `${n} days in a row.`);

// The daily plan at the top of the training page.
export default function Plan() {
  const plan = todaysPlan();
  return (
    <div className="card">
      <p>
        {plan.next ? (
          'About ten minutes, a bit of everything.'
        ) : (
          <>
            <strong>Done for today. Well played!</strong> A new plan is ready tomorrow.
          </>
        )}{' '}
        {plan.streak > 0 && days(plan.streak)}
      </p>
      <ul className="plan">
        {plan.steps.map(({ kind, done, goal }) => {
          const over = done === goal;
          return (
            <li key={kind} className={over ? 'done' : undefined}>
              <span aria-hidden="true">{over && <Check size="1em" strokeWidth={3} />}</span>
              <div>
                {nameOf(kind)}{' '}
                <small>
                  {done} of {goal}
                </small>
              </div>
              {(kind !== 'mistakes' || dueCards().length > 0) && (
                <a
                  className="button"
                  href={link(plan, kind)}
                  aria-label={`${nameOf(kind)}: ${over ? 'do more' : done ? 'continue' : 'start'}`}
                >
                  {over ? 'Do more' : done ? 'Continue' : 'Start'}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      {weakSpot() && plan.next && (
        <p className="odds">The puzzles are about what goes wrong most often in your games.</p>
      )}
      {!plan.next && (
        <a className="button" href="#/train/done">
          See today’s results
        </a>
      )}
      {plan.next && (
        <a className="button primary" href={link(plan)}>
          {plan.steps.some((s) => s.done) ? 'Continue' : 'Start'} today’s plan
        </a>
      )}
    </div>
  );
}

// The end of the plan: what was done today, and the streak.
export function Done() {
  useTitle('Today’s results');
  const plan = todaysPlan();
  return (
    <main className="home">
      <div className="start">
        <p className="back">
          <Back />
        </p>
        <h1>{plan.next ? 'Today’s plan is not finished yet' : 'Done for today. Well played!'}</h1>
        {plan.next ? (
          <Plan />
        ) : (
          <>
            <p className="streak">
              <b>{plan.streak}</b> {plan.streak === 1 ? 'day' : 'days'} in a row
            </p>
            <ul className="results">
              {plan.steps.map(({ kind, count, right }) => (
                <li key={kind}>
                  <span>{STEP[kind][0]}</span>{' '}
                  <strong>{right === undefined ? 'Done' : `${right} of ${count} right`}</strong>
                </li>
              ))}
            </ul>
            <p className="lead">A new plan is ready tomorrow. What you missed today comes back too.</p>
            <div className="actions">
              <a className="button primary" href="#/play">
                Play bots
              </a>
              <a className="button" href="#/train/rush">
                Puzzle rush
              </a>
              <a className="button" href="#/train">
                Back to Train
              </a>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

// A step is { label, href } or { label, onClick }.
const Go = ({ to: { label, href, onClick }, main }) => {
  const look = main ? 'button primary' : 'button';
  return href ? (
    <a className={look} href={href}>
      {label}
    </a>
  ) : (
    <button className={main ? 'primary' : undefined} onClick={onClick}>
      {label}
    </button>
  );
};

// The buttons below a finished exercise. `next` is one more of the same, if there is one, and `more` its name
// once this part of the plan is done: at that moment the main button leads to the next part instead.
export function PlanNext({ kind, next, more, children }) {
  const plan = todaysPlan();
  const step = plan.steps.find((s) => s.kind === kind);
  const over = !!step && step.done === step.goal;
  const onward =
    over &&
    (plan.next
      ? { label: `Next: ${nameOf(plan.next.kind)}`, href: link(plan) }
      : { label: 'Finish', href: '#/train/done' });
  const lead = over && (!step.extra || !next); // just reached the goal, or nothing else to do here
  return (
    <>
      {over && !step.extra && (
        <p className="learn">
          {plan.next ? (
            <>
              <strong>
                {step.done} of {step.goal} done.
              </strong>{' '}
              On to the next part of today’s plan?
            </>
          ) : (
            <>
              <strong>Today’s plan is done. Well played!</strong> {days(plan.streak)}
            </>
          )}
        </p>
      )}
      <div className="actions">
        {lead && <Go to={onward} main />}
        {next && <Go to={lead ? { ...next, label: more } : next} main={!lead} />}
        {over && !lead && plan.next && <Go to={onward} />}
        {children}
      </div>
      {step?.done > 0 && !over && (
        <p className="odds">
          Today’s plan: {step.done} of {step.goal}
        </p>
      )}
    </>
  );
}
