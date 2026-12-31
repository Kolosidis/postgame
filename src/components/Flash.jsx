import { useEffect, useEffectEvent, useState } from 'react';
import { X } from 'lucide-react';

// A problem, shown over the page for ten seconds. It stays while the pointer or the keyboard is on it.
export default function Flash({ children, onDone }) {
  const [held, setHeld] = useState(false);
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(done, 10000);
    return () => clearTimeout(timer);
  }, [held, children]);
  const hold = () => setHeld(true);
  const release = () => setHeld(false);
  return (
    <div
      className="error flash"
      role="alert"
      onPointerEnter={hold}
      onPointerLeave={release}
      onFocus={hold}
      onBlur={release}
    >
      <span>{children}</span>
      <button type="button" aria-label="Close this message" onClick={onDone}>
        <X />
      </button>
    </div>
  );
}
