import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Slide } from './slides.jsx';

const TAP = 250; // ms; holding longer pauses
const SWIPE = 80; // pixels down to close

// The recap as a story: it goes on by itself, a tap on the right or left moves, holding pauses, and a swipe down closes.
// `slides` is empty while the recap is made.
export default function Story({ label, slides, children, onSeen, onClose }) {
  const dialog = useRef(null);
  const press = useRef(null); // where and when a finger went down
  const [id, setId] = useState('cover');
  const [held, setHeld] = useState(false);
  const at = Math.max(
    0,
    slides.findIndex((s) => s.id === id),
  ); // by name: the number of screens can change

  useEffect(() => {
    dialog.current.showModal();
  }, []);
  const ready = slides.length > 0;
  const seen = useEffectEvent(onSeen);
  useEffect(() => {
    if (ready) seen();
  }, [ready]);

  const go = (step) => {
    if (!ready) return;
    if (at + step >= slides.length) onClose();
    else setId(slides[Math.max(0, at + step)].id);
  };
  const release = (e) => {
    setHeld(false);
    if (press.current && e.clientY - press.current.y > SWIPE) onClose();
  };
  const tap = (step) => (e) => {
    const long = e.detail && press.current && e.timeStamp - press.current.time > TAP; // detail is 0 from the keyboard
    if (!long) go(step);
  };
  return (
    <dialog
      ref={dialog}
      className={held ? 'storybox held' : 'storybox'}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      onKeyDown={(e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (step) go(step);
      }}
      onPointerDown={(e) => {
        press.current = { y: e.clientY, time: e.timeStamp };
        setHeld(true);
      }}
      onPointerUp={release}
      onPointerCancel={() => setHeld(false)}
    >
      <div className="screen">
        {slides.length ? (
          <>
            <button className="prev" aria-label="Previous" onClick={tap(-1)} />
            <button className="next" aria-label="Next" onClick={tap(1)} autoFocus />
            <Slide key={slides[at].id} slide={slides[at]} />
            <div className={`steps ${slides[at].colour}`} aria-hidden="true">
              {slides.map((s, i) => (
                <i key={s.id} className={i < at ? 'done' : undefined}>
                  {i === at && <b onAnimationEnd={() => i < slides.length - 1 && go(1)} />}
                </i>
              ))}
            </div>
          </>
        ) : (
          children
        )}
        <button className="leave" aria-label="Close" onClick={onClose}>
          <X />
        </button>
      </div>
    </dialog>
  );
}
