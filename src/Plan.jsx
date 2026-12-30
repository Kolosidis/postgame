import { dueCards, todaysPlan } from './train.js';

const STEP = {
  mistakes: ['Your own mistakes', '#/train/practice'],
  puzzles: ['Puzzles', '#/train/puzzles-mix'],
  safe: ['Is this move safe?', '#/train/safe'],
  endgame: ['An endgame against the engine', null],
};
const link = (plan, kind = plan.next.kind) => STEP[kind][1] ?? `#/train/${plan.endgame}`;
const days = (n) => (n === 1 ? 'Your first day in a row.' : `${n} days in a row.`);

// The daily plan at the top of the training page.
export default function Plan() {
  const plan = todaysPlan();
  return (
    <div className="card daily">
      <p>{plan.next ? 'About ten minutes, a bit of everything.' : <><strong>Done for today. Well played!</strong> A new plan is ready tomorrow.</>} {plan.streak > 0 && days(plan.streak)}</p>
      <ul className="plan">
        {plan.steps.map(({ kind, done, goal }) => {
          const over = done === goal;
          return (
            <li key={kind} className={over ? 'done' : undefined}>
              <span aria-hidden="true">{over ? '✓' : ''}</span>
              <div>{STEP[kind][0]} <small>{done} of {goal}</small></div>
              {(kind !== 'mistakes' || dueCards().length > 0) && <a className="button" href={link(plan, kind)} aria-label={`${STEP[kind][0]}: ${over ? 'do more' : done ? 'continue' : 'start'}`}>{over ? 'Do more' : done ? 'Continue' : 'Start'}</a>}
            </li>
          );
        })}
      </ul>
      {plan.next && <a className="button primary" href={link(plan)}>{plan.steps.some((s) => s.done) ? 'Continue' : 'Start'} today’s plan</a>}
    </div>
  );
}

// A step is { label, href } or { label, onClick }.
const Go = ({ to: { label, href, onClick }, main }) => {
  const look = main ? 'button primary' : 'button';
  return href ? <a className={look} href={href}>{label}</a> : <button className={main ? 'primary' : undefined} onClick={onClick}>{label}</button>;
};

// The buttons below a finished exercise. `next` is one more of the same, if there is one, and `more` its name
// once this part of the plan is done: at that moment the main button leads to the next part instead.
export function PlanNext({ kind, next, more, children }) {
  const plan = todaysPlan();
  const step = plan.steps.find((s) => s.kind === kind);
  const over = !!step && step.done === step.goal;
  const onward = over && (plan.next ? { label: `Next: ${STEP[plan.next.kind][0]}`, href: link(plan) } : { label: 'Finish', href: '#/train' });
  const lead = over && (!step.extra || !next); // just reached the goal, or nothing else to do here
  return (
    <>
      {over && !step.extra && <p className="learn">{plan.next ? <><strong>{step.done} of {step.goal} done.</strong> On to the next part of today’s plan?</> : <><strong>Today’s plan is done. Well played!</strong> {days(plan.streak)}</>}</p>}
      <div className="actions">
        {lead && <Go to={onward} main />}
        {next && <Go to={lead ? { ...next, label: more } : next} main={!lead} />}
        {over && !lead && plan.next && <Go to={onward} />}
        {children}
      </div>
      {step?.done > 0 && !over && <p className="odds">Today’s plan: {step.done} of {step.goal}</p>}
    </>
  );
}
