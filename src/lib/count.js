const HOME = 'kolosidis.github.io';
const COUNTER = 'https://postgame.goatcounter.com/count';

// Counts a visit to a page, by its name only: addresses can hold usernames and games, and those are never sent.
// Only the live site counts, not tests or other copies.
export function countVisit(name) {
  if (location.hostname !== HOME) return;
  const from = document.referrer.split('/', 3).join('/'); // the site only, not which page of it
  const visit = new URLSearchParams({ p: `/${name}`, r: from, s: screen.width });
  navigator.sendBeacon(`${COUNTER}?${visit}`);
}
