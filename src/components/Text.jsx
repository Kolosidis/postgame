import { useId } from 'react';
import { useSettings } from '../lib/settings.js';
import { findTerm, inWords } from '../lib/words.js';

// An explanation. In beginner mode moves are written as words and a chess term can be tapped.
export default function Text({ children }) {
  const { simple } = useSettings();
  const id = useId();
  if (!simple) return <p>{children}</p>;
  const text = inWords(children);
  const found = findTerm(text);
  if (!found) return <p>{text}</p>;
  const [before, term, after, meaning] = found;
  return (
    <p>
      {before}
      <button type="button" className="term" popoverTarget={id}>
        {term}
      </button>
      <span id={id} popover="auto" className="meaning">
        <strong>{term}</strong> {meaning}
      </span>
      {after}
    </p>
  );
}
