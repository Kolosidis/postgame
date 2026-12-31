import { typedMove } from '../chess/position.js';

// For keyboard users, and for anyone who thinks in notation.
export default function MoveInput({ fen, label, onMove }) {
  function submit(e) {
    e.preventDefault();
    const input = e.target.elements.move;
    const m = typedMove(fen, input.value);
    if (m) {
      input.value = '';
      onMove(m.lan);
    } else {
      input.setCustomValidity('That is not a legal move here. Try something like Nf3 or e4.');
      input.reportValidity();
    }
  }
  return (
    <form className="type" onSubmit={submit}>
      <input
        name="move"
        aria-label={label}
        placeholder="Or type it, e.g. Nf3"
        autoComplete="off"
        required
        onInput={(e) => e.target.setCustomValidity('')}
      />
      <button>Try</button>
    </form>
  );
}
