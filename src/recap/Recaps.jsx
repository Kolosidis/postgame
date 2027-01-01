import { useState } from 'react';
import { Play } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import { RecapGhost } from '../components/PageGhost.jsx';
import { yearsOf } from '../lib/periods.js';
import { savedPlayer } from '../lib/store.js';
import { useTitle } from '../lib/title.js';
import { LEGENDS } from './legends.js';
import RecapStory from './RecapStory.jsx';
import { creditOf, Slide, slidesOf } from './slides.jsx';
import { adviceFor, useMonths, useRecap } from './useRecap.js';

// The page with the years of the remembered player.
export default function Recaps() {
  useTitle('Recap');
  const [{ user, site }] = useState(savedPlayer);
  return (
    <main className="home listed">
      <div className="start">
        {user ? (
          <div className="who">
            <Avatar site={site} user={user} />
            <h1>{user}’s years in chess</h1>
          </div>
        ) : (
          <>
            <h1>Your years in chess</h1>
            <p className="lead">See your games, favourite openings and best moments of every year you played.</p>
            <a className="button primary" href="#/">
              Find your games first
            </a>
          </>
        )}
      </div>
      {user && <Years user={user} site={site} />}
    </main>
  );
}

// All screens of one year on a page, and the same screens as a story on top of it.
function Years({ user, site }) {
  const lookup = useMonths(site, user);
  const years = yearsOf(lookup.months ?? []);
  const [chosen, setChosen] = useState(null);
  const [watching, setWatching] = useState(null); // the year that plays as a story
  const year = chosen ?? years[0];
  // A recap of a finished year is kept for good, so none is made from a list that may miss its last months.
  const player = { site, user, months: lookup.checked ? lookup.months : undefined };
  const { recap, progress, error, again } = useRecap(player, year);
  const slides = recap ? slidesOf(recap) : [];
  const failed = recap === undefined && (lookup.error || error);
  const problem = failed
    ? `Your games could not be read. ${adviceFor(site)}`
    : lookup.months && !year
      ? 'Your first recap opens on 1 December.'
      : recap === null && `No games that count in ${year}.`;
  return (
    <section className="recaps">
      {year && (
        <div className="actions">
          <div className="years" role="group" aria-label="Year">
            {years.map((y) => (
              <button key={y} aria-pressed={y === year} onClick={() => setChosen(y)}>
                {y}
              </button>
            ))}
          </div>
          <button className="primary" disabled={!slides.length} onClick={() => setWatching(year)}>
            <Play size="1.1em" /> Watch as a story
          </button>
        </div>
      )}
      {problem && <p role="status">{problem}</p>}
      {failed && (
        <button className="again" onClick={lookup.error ? lookup.again : again}>
          Try again
        </button>
      )}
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
      {watching && <RecapStory player={player} year={watching} onClose={() => setWatching(null)} />}
    </section>
  );
}
