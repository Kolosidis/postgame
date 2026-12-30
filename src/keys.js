import { useEffect } from 'react';

// Arrow keys, Home and End step through moves, unless the player is typing. `go` gets the new place and the key.
export function useMoveKeys(at, count, go) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      go(next, e.key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
}
