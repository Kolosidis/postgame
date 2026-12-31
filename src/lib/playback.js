import { useEffect, useEffectEvent, useState } from 'react';

// Plays the moves by itself. `at` is the number of moves shown, `show` shows another number of them, and `pace` is
// how long this one stays, in ms. It ends at the last move, when `busy`, or by `stop`: call that when the player steps.
export function usePlayback({ at, count, show, pace, busy = false }) {
  const [on, setOn] = useState(false);
  const playing = on && !busy;
  const advance = useEffectEvent(() => show(at + 1));
  useEffect(() => {
    if (!on) return;
    if (!playing || at === count) {
      setOn(false);
      return;
    }
    const timer = setTimeout(advance, pace);
    return () => clearTimeout(timer);
  }, [on, playing, at, count, pace]);

  const stop = () => setOn(false);
  // From the last move it starts over.
  function toggle() {
    if (playing) return stop();
    show(at === count ? 0 : at);
    setOn(true);
  }
  return { playing, toggle, stop };
}
