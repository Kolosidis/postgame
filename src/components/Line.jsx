import San from './San.jsx';

// A line of the engine as buttons. `onPick` gets the step to show, and `active` is the one on the board.
export default function Line({ title, steps, active, onPick }) {
  return (
    <div className="line">
      <small>{title} (select a move to see it)</small>
      {steps.map((s) => (
        <button key={s.fen} aria-pressed={active?.fen === s.fen} onClick={() => onPick(s)}>
          <San>{s.label}</San>
        </button>
      ))}
    </div>
  );
}
