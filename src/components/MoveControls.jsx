import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

// The buttons under a board that step through the moves. `at` is the number of moves shown, and `go` gets the new one:
// it may be one too low or too high. `playback` comes from usePlayback, and `children` go at the end.
export default function MoveControls({ at, count, go, playback, children }) {
  return (
    <nav className="controls" aria-label="Move navigation">
      <button onClick={() => go(0)} aria-label="First position">
        <ChevronFirst />
      </button>
      <button onClick={() => go(at - 1)} aria-label="Previous move">
        <ChevronLeft />
      </button>
      <button onClick={playback.toggle} aria-label={playback.playing ? 'Pause' : 'Play the moves'}>
        {playback.playing ? <Pause /> : <Play />}
      </button>
      <button onClick={() => go(at + 1)} aria-label="Next move">
        <ChevronRight />
      </button>
      <button onClick={() => go(count)} aria-label="Last position">
        <ChevronLast />
      </button>
      {children}
    </nav>
  );
}
