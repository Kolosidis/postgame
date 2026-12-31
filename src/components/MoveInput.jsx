import { Chess } from 'chess.js';

// For keyboard users, and for anyone who thinks in notation.
export default function MoveInput({ fen, label, onMove }) {
  function submit(e) {
    e.preventDefault();
    const input = e.target.elements.move;
    try {
      const m = new Chess(fen).move(input.value.trim());
      input.value = '';
      onMove(m.lan);
    } catch {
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
