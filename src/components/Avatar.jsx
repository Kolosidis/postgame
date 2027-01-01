import { useEffect, useState } from 'react';
import { SITES } from '../lib/sites.js';

// A player's picture from their site, or the first letter of the name. With a `story` (a year) it gets a coloured
// ring, grey once `seen`, and opens the story.
export default function Avatar({ site, user, story, seen, onStory }) {
  const [picture, setPicture] = useState({});
  const key = `${site}/${user}`;
  useEffect(() => {
    const ctl = new AbortController();
    SITES[site].fetchPicture(user, ctl.signal).then(
      (url) => !ctl.signal.aborted && setPicture({ key, url }),
      () => {}, // the letter stays
    );
    return () => ctl.abort();
  }, [key, site, user]);
  const face =
    picture.key === key && picture.url ? (
      <img src={picture.url} alt="" referrerPolicy="no-referrer" onError={() => setPicture({})} />
    ) : (
      <span aria-hidden="true">{user[0].toUpperCase()}</span>
    );
  if (!story) return <span className="avatar">{face}</span>;
  return (
    <button
      className={seen ? 'avatar story seen' : 'avatar story'}
      onClick={onStory}
      aria-label={`Watch ${user}’s ${story}`}
    >
      {face}
      <b aria-hidden="true">{story}</b>
    </button>
  );
}
