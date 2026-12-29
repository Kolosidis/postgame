// Finished reviews, kept in this browser so a game opens instantly the second time.
// Change the prefix when the engine, its depth or the stored shape changes.
const PREFIX = 'review1:';
const MAX = 100;

const saved = () =>
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .map((k) => ({ k, t: +localStorage.getItem(k).slice(0, 13) }))
    .sort((a, b) => a.t - b.t);

export const hasReview = (id) => localStorage.getItem(PREFIX + id) !== null;

// Returns the stored evaluations, or null if missing or damaged.
export function loadReview(id, positions) {
  try {
    const evals = JSON.parse(localStorage.getItem(PREFIX + id).slice(13));
    return evals.length === positions ? evals : null;
  } catch {
    return null;
  }
}

// Stored as a 13-digit timestamp followed by JSON. Oldest reviews go first when space runs out.
export function saveReview(id, evals) {
  const old = saved().filter((x) => x.k !== PREFIX + id);
  while (old.length >= MAX) localStorage.removeItem(old.shift().k);
  for (;;) {
    try {
      localStorage.setItem(PREFIX + id, Date.now() + JSON.stringify(evals));
      return;
    } catch {
      if (!old.length) return; // storage is full or blocked: the review just is not saved
      localStorage.removeItem(old.shift().k);
    }
  }
}
