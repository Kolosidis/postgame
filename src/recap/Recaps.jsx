import { useState } from 'react';
import { Play } from 'lucide-react';
import { RecapGhost } from '../components/PageGhost.jsx';
import { LEGENDS } from './legends.js';
import { yearsOf } from '../lib/periods.js';
import { creditOf, Slide, slidesOf } from './slides.jsx';
import Story from './Story.jsx';
import { useRecap } from './useRecap.js';

// A player's years: all screens of one year on a page, and the same screens as a story on top of it.
// `story` is the year whose story is open, or null. `hidden` leaves only the story.
export default function Recaps({ player, hidden, story, onStory, onSeen }) {
  const years = yearsOf(player.months);
  const [chosen, setChosen] = useState(years[0]);
  const year = story ?? chosen ?? years[0]; // a first year can open while the page is open
  const { recap, progress = 0, error } = useRecap(player, year);
  const slides = recap ? slidesOf(recap) : [];
  const problem = !year
    ? 'Your first recap opens on 1 December.'
    : (error ?? (recap === null ? `No games that count in ${year}.` : ''));
  return (
    <>
      <section className="recaps" hidden={hidden}>
        {year && (
          <div className="actions">
            <div className="years" role="group" aria-label="Year">
              {years.map((y) => (
                <button key={y} aria-pressed={y === year} onClick={() => setChosen(y)}>
                  {y}
                </button>
              ))}
            </div>
            <button className="primary" disabled={!slides.length} onClick={() => onStory(year)}>
              <Play size="1.1em" /> Watch as a story
            </button>
          </div>
        )}
        {problem && <p role="status">{problem}</p>}
        {!problem && !slides.length && <RecapGhost progress={progress} />}
        {slides.length > 0 && (
          <>
            <div className="slides">
              {slides.map((s) => (
                <Slide key={s.id} slide={s} />
              ))}
            </div>
            <details className="credits">
              <summary>Photos of the legends</summary>
              <p>From Wikimedia Commons, cropped and made black and white.</p>
              <ul>
                {LEGENDS.map((l) => (
                  <li key={l.id}>
                    {l.name}. {creditOf(l)}
                  </li>
                ))}
              </ul>
            </details>
          </>
        )}
      </section>
      {story && (
        <Story
          label={`${player.user}’s ${year}`}
          slides={slides}
          onSeen={() => onSeen(year)}
          onClose={() => onStory(null)}
        >
          <div className="slidebox">
            <div className="slide green making" role="status">
              <h3>{problem || `Collecting your ${year}…`}</h3>
              {!problem && <progress value={progress} max="1" aria-label="Games read" />}
            </div>
          </div>
        </Story>
      )}
    </>
  );
}
