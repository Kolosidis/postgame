import { todaysPlan } from './train.js';

const STEP = {
  mistakes: ['Your own mistakes', '#/train/practice'],
  puzzles: ['Puzzles', '#/train/puzzles-mix'],
  safe: ['Is this move safe?', '#/train/safe'],
  endgame: ['An endgame against the engine', null],
};
const link = (plan) => STEP[plan.next.kind][1] ?? `#/train/${plan.endgame}`;
const days = (n) => (n === 1 ? 'Your first day in a row.' : `${n} days in a row.`);

// The daily plan at the top of the training page.
export default function Plan() {
  const plan = todaysPlan();
  return (
    <div className="card daily">
      <p>{plan.next ? 'About ten minutes, a bit of everything.' : <><strong>Done for today. Well played!</strong> A new plan is ready tomorrow.</>} {plan.streak > 0 && days(plan.streak)}</p>
      <ul className="plan">
        {plan.steps.map((s) => <li key={s.kind} className={s.done === s.goal ? 'done' : undefined}><span aria-hidden="true">{s.done === s.goal ? '✓' : ''}</span> {STEP[s.kind][0]} <small>{s.done} of {s.goal}</small></li>)}
      </ul>
      {plan.next && <a className="button primary" href={link(plan)}>{plan.steps.some((s) => s.done) ? 'Continue' : 'Start'} today’s plan</a>}
    </div>
  );
}

// Below an exercise: how far this part of the plan is, and the way to the next part.
export function PlanNext({ kind }) {
  const plan = todaysPlan();
  const step = plan.steps.find((s) => s.kind === kind);
  if (!step?.done) return null;
  if (step.done < step.goal) return <p className="odds">Today’s plan: {step.done} of {step.goal}</p>;
  return plan.next
    ? <p className="learn">This part of today’s plan is done. <a href={link(plan)}>Next: {STEP[plan.next.kind][0].toLowerCase()}</a></p>
    : <p className="learn"><strong>Today’s plan is done.</strong> {days(plan.streak)} <a href="#/train">Back to Train</a></p>;
}
