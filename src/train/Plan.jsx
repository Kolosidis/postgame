import { ArrowRight, Check, Flag, RotateCcw, ShieldCheck, Target } from 'lucide-react';
import { Ring } from '../components/Ring.jsx';
import { TOPICS, weakSpot } from '../lib/puzzles.js';
import { dueCards, todaysPlan } from '../lib/train.js';

export const STEP = {
  mistakes: ['Your own mistakes', '#/train/practice', RotateCcw],
  puzzles: ['Puzzles', '#/train/puzzles-mix', Target],
  safe: ['Is this move safe?', '#/train/safe', ShieldCheck],
  endgame: ['An endgame against the engine', null, Flag],
};
// Puzzles are about the player's weak spot, when there is one.
const spot = (kind) => kind === 'puzzles' && weakSpot();
const nameOf = (kind) => STEP[kind][0] + (spot(kind) ? `: ${TOPICS[weakSpot()].name.toLowerCase()}` : '');
const link = (plan, kind = plan.next.kind) =>
  (spot(kind) ? `#/train/puzzles-${weakSpot()}` : STEP[kind][1]) ?? `#/train/${plan.endgame}`;
const days = (n) => (n === 1 ? 'Your first day in a row.' : `${n} days in a row.`);

// The daily plan at the top of the training page: its parts on a line, each with a ring that fills up.
export default function Plan() {
  const plan = todaysPlan();
  const { next, steps, streak } = plan;
  return (
    <div className="plan">
      <div className="card">
        <div>
          <h2>Today’s plan</h2>
          <p>
            {next ? (
              'About ten minutes, a bit of everything.'
            ) : (
              <>
                <strong>Done for today. Well played!</strong> A new plan is ready tomorrow.
              </>
            )}{' '}
            {streak > 0 && days(streak)}
          </p>
        </div>
        <ol>
          {steps.map((step) => (
            <li key={step.kind} className={step === next ? 'next' : undefined}>
              <Step {...step} href={step.kind !== 'mistakes' || dueCards().length > 0 ? link(plan, step.kind) : null} />
            </li>
          ))}
        </ol>
        {next ? (
          <a className="button primary" href={link(plan)}>
            {steps.some((s) => s.done) ? 'Continue' : 'Start'}
            <span className="unseen"> today’s plan</span> <ArrowRight size="1.1em" />
          </a>
        ) : (
          <a className="button" href="#/train/done">
            See today’s results
          </a>
        )}
      </div>
      {weakSpot() && next && <p className="odds">The puzzles are about what goes wrong most often in your games.</p>}
    </div>
  );
}

// One part of the plan. Without `href` there is nothing more to do in it today.
function Step({ kind, done, goal, href }) {
  const over = done === goal;
  const Icon = over ? Check : STEP[kind][2];
  const inside = (
    <>
      <Ring share={done / goal}>
        <Icon />
      </Ring>
      <span>
        <strong>{nameOf(kind)}</strong>
        <small>
          {done} of {goal}
          {over && href && ', do more'}
        </small>
      </span>
    </>
  );
  if (!href) return <div>{inside}</div>;
  return (
    <a
      href={href}
      aria-label={`${nameOf(kind)}: ${over ? 'do more' : done ? 'continue' : 'start'}, ${done} of ${goal}`}
    >
      {inside}
    </a>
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
