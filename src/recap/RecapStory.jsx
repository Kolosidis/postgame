import { storyYear } from '../lib/periods.js';
import { save, storyKey } from '../lib/store.js';
import { slidesOf } from './slides.jsx';
import Story from './Story.jsx';
import { adviceFor, useRecap } from './useRecap.js';

// One year of a player as a story, with a screen of its own while the games are read.
export default function RecapStory({ player, year, onClose }) {
  const { recap, progress = 0, error, again } = useRecap(player, year);
  const problem = error ? 'Your games could not be read.' : recap === null && `No games that count in ${year}.`;
  return (
    <Story
      label={`${player.user}’s ${year}`}
      slides={recap ? slidesOf(recap) : []}
      onSeen={() => year === storyYear() && save('story', storyKey(player, year))}
      onClose={onClose}
    >
      <div className="slidebox">
        <div className="slide green making" role="status">
          <h3>{problem || `Collecting your ${year}…`}</h3>
          {error && (
            <>
              <p className="what">{adviceFor(player.site)}</p>
              <button className="go" onClick={again}>
                Try again
              </button>
            </>
          )}
          {!problem && <progress value={progress} max="1" aria-label="Games read" />}
        </div>
      </div>
    </Story>
  );
}
