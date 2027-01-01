import { useEffect, useEffectEvent, useState } from 'react';
import { X } from 'lucide-react';

const FADE = 300; // ms, as in _components.scss

export const Close = ({ onClick }) => (
  <button type="button" className="close" aria-label="Close this message" onClick={onClick}>
    <X />
  </button>
);

// A problem, shown at the top right for five seconds, then faded out. It stays while the pointer or the keyboard is on it.
export default function Flash({ children, onDone }) {
  const [held, setHeld] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const done = useEffectEvent(onDone);
  useEffect(() => setLeaving(false), [children]); // another message
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => setLeaving(true), 5000);
    return () => clearTimeout(timer);
  }, [held, children]);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(done, FADE);
    return () => clearTimeout(timer);
  }, [leaving]);
  const hold = () => {
    setHeld(true);
    setLeaving(false);
  };
  const release = () => setHeld(false);
  return (
    <div
      className={leaving ? 'error flash leaving' : 'error flash'}
      role="alert"
      onPointerEnter={hold}
      onPointerLeave={release}
      onFocus={hold}
      onBlur={release}
    >
      <span>{children}</span>
      <Close onClick={() => setLeaving(true)} />
    </div>
  );
}
